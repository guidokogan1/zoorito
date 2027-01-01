import * as THREE from "three";
import { bridgeAt, fixedAt, fixedCells, isWater } from "./fixed-cells.js";
import { mottled, NOISE, patch, spot } from "./ground.js";
import { drift, mesaAt } from "./mound-shape.js";
import { boulder, breeze, windTime } from "./nature.js";
import { rng } from "./rng.js";
import { snowy } from "./snow.js";

const GRAIN = 8;
const GROUND_Y = 0.075;
const MESA = ["#a4552f", "#c4794a", "#e2a566"];
const GRANITE = ["#6f6d62", "#8b897c", "#aaa798"];
const STRATA = { desierto: MESA, sabana: MESA };
const TREES = { desierto: "palmera", sabana: "acacia", pantano: "cipres" };
const BRUSH = { desierto: "paja", sabana: "paja" };
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export const clearOf = (level, tileOf) => (x, z) => {
  if (!level?.fixed) return false;
  const [c, r] = tileOf(x, z);
  return SIDES.concat([[0, 0]]).some(([a, b]) => fixedAt(level, c + a, r + b));
};

const mask = (cells, shape = cells) => {
  const [cs, rs] = [cells.map(([c]) => c), cells.map(([, r]) => r)];
  const box = { c0: Math.min(...cs) - 1, r0: Math.min(...rs) - 1, c1: Math.max(...cs) + 2, r1: Math.max(...rs) + 2 };
  const [w, h] = [(box.c1 - box.c0) * GRAIN, (box.r1 - box.r0) * GRAIN];
  const wet = new Set(shape.map(([c, r]) => c + "," + r));
  let grid = Float32Array.from({ length: w * h }, (_, i) => +wet.has(Math.floor((i % w) / GRAIN) + box.c0 + "," + (Math.floor(i / w / GRAIN) + box.r0)));
  for (const across of [true, false])
    grid = grid.map((_, i) => {
      const [x, y] = [i % w, Math.floor(i / w)];
      let sum = 0;
      for (let k = -4; k <= 4; k++) sum += grid[across ? y * w + Math.min(w - 1, Math.max(0, x + k)) : Math.min(h - 1, Math.max(0, y + k)) * w + x];
      return sum / 9;
    });
  const texture = new THREE.DataTexture(Uint8Array.from(grid, (v) => v * 255), w, h, THREE.RedFormat);
  texture.magFilter = texture.minFilter = THREE.LinearFilter;
  texture.unpackAlignment = 1;
  texture.needsUpdate = true;
  return { texture, box };
};

const LOW = 0.3;
const fullness = { value: 1 };
let filling = false;
export const refillLakes = () => (filling = true);
export const lakeTick = (dt) => {
  if (filling) fullness.value = Math.min(1, fullness.value + dt / 3);
};

export const waterMaterial = (texture, sand, middle, flood = false) => {
  const material = new THREE.MeshPhongMaterial({ color: "#ffffff", specular: "#24343a", shininess: 60, transparent: true, alphaTest: 0.02 });
  return patch(material, flood ? "flood-water" : "fixed-water", (shader) => {
    Object.assign(shader.uniforms, { windTime, fullness, wetness: { value: texture }, middle: { value: middle || texture }, sand: { value: new THREE.Color(sand) }, shallow: { value: new THREE.Color("#6cc7cb") }, deep: { value: new THREE.Color("#2a86ab") } });
    spot(shader, "vWet");
    shader.vertexShader = "varying vec2 vMask;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvMask=uv;");
    shader.fragmentShader = "varying vec3 vWet;varying vec2 vMask;uniform float windTime;uniform float fullness;uniform sampler2D wetness,middle;uniform vec3 sand,shallow,deep;\n" + NOISE + shader.fragmentShader.replace(
      "#include <color_fragment>",
      `float t=windTime*.35;
      float chop=groundNoise(vWet.xz*1.9-vec2(t*.7,-t*.4)),swell=groundNoise(vWet.xz*.55+vec2(t*.5,t*.3));
      float wet=texture2D(wetness,vMask).r+(groundNoise(vWet.xz*1.3)-.5)*.16;
      float bed=wet,low=1.-fullness;
      wet=mix(texture2D(middle,vMask).r+(groundNoise(vWet.xz*1.3)-.5)*.16,wet,fullness);
      float inside=smoothstep(.47,.51,wet);
      vec2 grid=vWet.xz*.8+vec2(groundNoise(vWet.xz*1.7),groundNoise(vWet.zx*1.7+9.))*1.6;
      vec2 split=abs(fract(grid)-.5);
      float crack=smoothstep(.4,.47,max(split.x,split.y));
      vec3 mud=mix(vec3(.36,.2,.1),vec3(.1,.05,.025),crack*.85)*(.9+.2*swell);
      vec3 shore=mix(sand*(.92+.16*groundNoise(vWet.xz*3.)),mud,smoothstep(.47,.56,bed)*step(.01,low));
      vec3 tone=mix(shallow,deep,smoothstep(.55,1.,wet+swell*.2-.1))*(.92+.16*swell);
      float foam=(1.-smoothstep(.02,.05,abs(wet-.56-(chop-.5)*.05)))*.8+smoothstep(.8,.86,chop)*.22;
      diffuseColor.rgb=mix(shore,mix(tone,vec3(.96,.99,1.),clamp(foam,0.,1.)),inside);
      diffuseColor.a*=${flood ? "smoothstep(.45,.5,wet)*.94" : "smoothstep(.2,.27,bed)"};`,
    ).replace("#include <specularmap_fragment>", "float specularStrength=inside;");
  });
};

const blanket = (cells, { at, tile }) => {
  const { texture, box } = mask(cells);
  const [x0, z0] = at(box.c0 - 0.5, box.r0 - 0.5);
  const [w, h] = [(box.c1 - box.c0) * tile, (box.r1 - box.r0) * tile];
  const geometry = new THREE.PlaneGeometry(w, h).rotateX(-Math.PI / 2);
  const { uv } = geometry.attributes;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  geometry.addEventListener("dispose", () => texture.dispose());
  const mesh = new THREE.Mesh(geometry);
  mesh.position.set(x0 + w / 2, GROUND_Y, z0 + h / 2);
  mesh.receiveShadow = true;
  mesh.renderOrder = 1;
  return { texture, mesh };
};

const shrunk = (cells) => {
  const held = new Set(cells.map(([c, r]) => c + "," + r));
  return cells.filter(([c, r]) => SIDES.every(([a, b]) => held.has(c + a + "," + (r + b))));
};

const waterBody = (cells, world, parched) => {
  const { texture, mesh } = blanket(cells, world);
  const middle = parched ? mask(cells, shrunk(cells)).texture : null;
  if (middle) mesh.geometry.addEventListener("dispose", () => middle.dispose());
  filling = false;
  fullness.value = parched ? LOW : 1;
  mesh.material = waterMaterial(texture, STRATA[world.biome] ? "#e8cd92" : "#c9ae7c", middle);
  return mesh;
};

const dummy = new THREE.Object3D();
const tint = new THREE.Color();

const stamp = (geometry, material, list) => {
  const mesh = new THREE.InstancedMesh(geometry, material, list.length);
  list.forEach(({ x, y = 0, z, size, turn = 0, color }, i) => {
    dummy.position.set(x, y, z);
    dummy.rotation.set(0, turn, 0);
    dummy.scale.set(...(Array.isArray(size) ? size : [size, size, size]));
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    mesh.setColorAt(i, tint.set(color || "#ffffff"));
  });
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return mesh;
};

const CARVED = 12;
const BAND = 0.62;

const cliffs = (cells, inside, { at, tile, biome }) => {
  const tones = (STRATA[biome] || GRANITE).map((tone) => new THREE.Color(tone));
  const paint = () => snowy(mottled(new THREE.MeshLambertMaterial({ color: "#ffffff", vertexColors: true }), 0.8), 0.7);
  const index = new Map();
  const [position, color, faces] = [[], [], []];
  const [x0, z0] = at(0, 0);
  const corner = (i, j) => {
    const id = i + "," + j;
    if (index.has(id)) return index.get(id);
    const [px, pz] = [i / CARVED - 0.5, j / CARVED - 0.5];
    const y = mesaAt(px, pz, inside);
    position.push(x0 + px * tile, y + GROUND_Y - 0.3 * (1 - THREE.MathUtils.smoothstep(y, 0, 0.45)), z0 + pz * tile);
    const layer = Math.max(0, y / BAND + drift(px, pz, 24, 1.4) * 0.7);
    const next = THREE.MathUtils.smoothstep(layer % 1, 0.62, 0.95);
    const [from, to] = [Math.floor(layer), Math.floor(layer) + 1].map((n) => tones[n % 2 ? 1 : n % 4 ? 2 : 0]);
    tint.copy(from).lerp(to, next).lerp(tones[2], THREE.MathUtils.smoothstep(y, 1.1, 2.9) * 0.55).multiplyScalar(1 + drift(px, pz, 25) * 0.12);
    color.push(tint.r, tint.g, tint.b);
    index.set(id, position.length / 3 - 1);
    return position.length / 3 - 1;
  };
  const rubble = [];
  for (const [c, r] of cells) {
    for (let i = 0; i < CARVED; i++)
      for (let j = 0; j < CARVED; j++) {
        const [a, b, d, e] = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([u, v]) => corner(c * CARVED + i + u, r * CARVED + j + v));
        faces.push(a, d, e, a, e, b);
      }
    const random = rng((c + 91) * 7919 + (r + 57) * 104729);
    const open = SIDES.find(([a, b]) => !inside(c + a, r + b));
    if (!open || random() < 0.5) continue;
    const [x, z] = at(c + open[0] * 0.4 + open[1] * (random() - 0.5) * 0.7, r + open[1] * 0.4 + open[0] * (random() - 0.5) * 0.7);
    rubble.push({ x, y: 0.12, z, size: 0.4 + random() * 0.35, turn: random() * 6.28, color: tones[1] });
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setIndex(faces);
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(color, 3));
  geometry.computeVertexNormals();
  const mesa = new THREE.Mesh(geometry, paint());
  mesa.castShadow = mesa.receiveShadow = true;
  const group = new THREE.Group();
  group.add(mesa);
  if (rubble.length) group.add(stamp(boulder(2, 19).scale(0.6, 0.6, 0.6), snowy(mottled(new THREE.MeshLambertMaterial({ color: "#ffffff" }), 0.8), 0.7), rubble));
  return group;
};

const undergrowth = (cells, world, color = "#5f7f35") => {
  const { texture, mesh } = blanket(cells, world);
  mesh.material = patch(mottled(new THREE.MeshLambertMaterial({ color, transparent: true, alphaTest: 0.02 }), 1), "undergrowth", (shader) => {
    shader.uniforms.shape = { value: texture };
    spot(shader, "vLeaf");
    shader.vertexShader = "varying vec2 vShape;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvShape=uv;");
    shader.fragmentShader = "varying vec3 vLeaf;varying vec2 vShape;uniform sampler2D shape;\n" + shader.fragmentShader.replace("#include <alphamap_fragment>", "diffuseColor.a*=smoothstep(.3,.62,texture2D(shape,vShape).r+(softNoise(vLeaf.xz*1.4)-.5)*.3);");
  });
  return mesh;
};

const grove = (cells, level, { at, tile, biome, wildProp }) => {
  const paint = () => snowy(breeze(new THREE.MeshLambertMaterial({ vertexColors: true, shadowSide: THREE.DoubleSide })), 0.7);
  const trees = [];
  const brush = [];
  for (const [c, r] of cells) {
    const random = rng((c + 31) * 6151 + (r + 17) * 3571);
    const [x, z] = at(c, r);
    const place = () => ({ x: x + (random() - 0.5) * tile * 0.5, z: z + (random() - 0.5) * tile * 0.5, turn: random() * 6.28 });
    trees.push({ ...place(), size: 0.7 + random() * 0.4 });
    for (let i = 0; i < 2; i++) brush.push({ ...place(), size: 0.7 + random() * 0.5 });
  }
  const group = new THREE.Group();
  group.add(undergrowth(cells, { at, tile }));
  group.add(stamp(wildProp(level.tree || TREES[biome] || "gigante").geometry.clone(), paint(), trees));
  group.add(stamp(wildProp(BRUSH[biome] || "mata").geometry.clone(), paint(), brush));
  return group;
};

const SOIL_COLOR = { arena: "#e6c98b", roca: "#a5a08f", pasto: "#6fae3c" };
const soilPatch = ({ t, at }, world) => {
  const cells = at.flatMap(([c0, r0, w, h]) => Array.from({ length: w * h }, (_, i) => [c0 + (i % w), r0 + Math.floor(i / w)]));
  const group = new THREE.Group();
  const patchMesh = undergrowth(cells, world, SOIL_COLOR[t]);
  patchMesh.position.y += 0.01;
  group.add(patchMesh);
  if (t !== "roca") return group;
  const stones = cells.map(([c, r]) => {
    const random = rng((c + 9) * 3571 + (r + 5) * 911);
    const [x, z] = world.at(c, r);
    return { x: x + (random() - 0.5) * world.tile * 0.7, z: z + (random() - 0.5) * world.tile * 0.7, turn: random() * 6.28, size: 0.26 + random() * 0.2 };
  });
  group.add(stamp(world.wildProp("roca").geometry.clone(), new THREE.MeshLambertMaterial({ vertexColors: true }), stones));
  return group;
};

const shoreline = (cells, inside, { at, tile, wildProp }) => {
  const paint = () => snowy(breeze(new THREE.MeshLambertMaterial({ vertexColors: true })), 0.7);
  const reeds = [];
  const stones = [];
  for (const [c, r] of cells) {
    const random = rng((c + 77) * 4099 + (r + 41) * 811);
    const [x, z] = at(c, r);
    for (const [a, b] of SIDES) {
      if (inside(c + a, r + b) || random() > 0.55) continue;
      const along = (random() - 0.5) * tile * 0.6;
      const spot = { x: x + a * tile * 0.36 + (a ? 0 : along), z: z + b * tile * 0.36 + (b ? 0 : along), turn: random() * 6.28 };
      if (random() > 0.45) reeds.push({ ...spot, size: 0.62 + random() * 0.3 });
      else stones.push({ ...spot, size: 0.34 + random() * 0.24 });
    }
  }
  const group = new THREE.Group();
  if (reeds.length) group.add(stamp(wildProp("juncos").geometry.clone(), paint(), reeds));
  if (stones.length) group.add(stamp(wildProp("roca").geometry.clone(), paint(), stones));
  return group;
};

const reedBed = (cells, { at, tile, wildProp }) => {
  const spots = cells.flatMap(([c, r]) => {
    const random = rng((c + 31) * 2029 + (r + 17) * 577);
    const [x, z] = at(c, r);
    return Array.from({ length: 6 }, () => ({ x: x + (random() - 0.5) * tile * 0.8, z: z + (random() - 0.5) * tile * 0.8, turn: random() * 6.28, size: 0.7 + random() * 0.5 }));
  });
  return stamp(wildProp("juncos").geometry.clone(), breeze(new THREE.MeshLambertMaterial({ vertexColors: true })), spots);
};

export const DECK_Y = 0.46;
const STEP = 0.14;
export const bridgeLift = (level, c, r, u, v) => {
  if (!level?.fixed || !bridgeAt(level, c, r)) return 0;
  const ends = SIDES.filter(([a, b]) => !bridgeAt(level, c + a, r + b) && !isWater(fixedAt(level, c + a, r + b)));
  const near = Math.min(1, ...ends.map(([a, b]) => (a ? (a > 0 ? 1 - u : u) : b > 0 ? 1 - v : v)));
  return DECK_Y * Math.min(1, near / (STEP * 2));
};
const bridge = (level, { at, tile }) => {
  const parts = [];
  for (const [c, r] of fixedCells(level).filter(([c, r]) => bridgeAt(level, c, r))) {
    const [x, z] = at(c, r);
    const ends = SIDES.filter(([a, b]) => !bridgeAt(level, c + a, r + b) && !isWater(fixedAt(level, c + a, r + b)));
    const cut = ends.length * STEP * 2 * tile;
    const [ox, oz] = ends.reduce(([sx, sz], [a, b]) => [sx - a * STEP * tile, sz - b * STEP * tile], [0, 0]);
    const along = ends.some(([a]) => a);
    parts.push({ x: x + ox, y: DECK_Y, z: z + oz, size: [along ? tile - cut : tile, 0.12, along ? tile : tile - cut], color: "#8a5f3a" });
    for (const [a, b] of ends)
      for (const n of [0, 1]) {
        const far = (0.5 - STEP * (n + 0.5)) * tile;
        const high = (DECK_Y + 0.06) * ((n + 1) / 3);
        parts.push({ x: x + a * far, y: high / 2, z: z + b * far, size: [a ? STEP * tile : tile, high, b ? STEP * tile : tile], color: n ? "#94683f" : "#9e7348" });
      }
    for (const [a, b] of SIDES) {
      if (bridgeAt(level, c + a, r + b) || !isWater(fixedAt(level, c + a, r + b))) continue;
      const [px, pz] = [x + a * tile * 0.47, z + b * tile * 0.47];
      for (const y of [DECK_Y + 0.36, DECK_Y + 0.66]) parts.push({ x: px, y, z: pz, size: [a ? 0.09 : tile, 0.09, b ? 0.09 : tile], color: "#b98754" });
      for (const s of [-1, 1]) parts.push({ x: px + (a ? 0 : s * tile * 0.46), y: (DECK_Y + 0.8) / 2, z: pz + (b ? 0 : s * tile * 0.46), size: [0.15, DECK_Y + 0.8, 0.15], color: "#7a5232" });
    }
  }
  return parts.length ? stamp(new THREE.BoxGeometry(1, 1, 1), snowy(new THREE.MeshLambertMaterial({ color: "#ffffff" }), 0.6), parts) : null;
};

export function fixedScene(level, world) {
  const group = new THREE.Group();
  const cells = fixedCells(level);
  const of = (test) => cells.filter(([, , kind]) => test(kind));
  const inside = (test) => (c, r) => test(fixedAt(level, c, r));
  const cliff = (kind) => kind === "risco";
  const wood = (kind) => kind === "bosque";
  if (of(isWater).length) group.add(waterBody(of(isWater), world, level.parched), shoreline(of(isWater), inside((kind) => !!kind), world));
  if (of(cliff).length) group.add(cliffs(of(cliff), inside(cliff), world));
  if (of(wood).length) group.add(grove(of(wood), level, world));
  for (const patchOf of level.soil || []) group.add(soilPatch(patchOf, world));
  const reeds = of((kind) => kind === "juncal");
  if (reeds.length) group.add(reedBed(reeds, world));
  const deck = bridge(level, world);
  if (deck) group.add(deck);
  return group;
}
