import * as THREE from "three";
import { mottled, NOISE, patch, spot } from "./ground.js";
import { breeze, rounded, windTime } from "./nature.js";
import { snowy } from "./snow.js";

const step = THREE.MathUtils.smoothstep;
const ripple = (x, z) => Math.sin(x * 0.11) * Math.cos(z * 0.13) + Math.sin(x * 0.05 + z * 0.07) * 1.4 + Math.sin(x * 0.23 - z * 0.19) * 0.35;
const pools = (x, z) => Math.sin(x * 0.17 + 1.3) * Math.sin(z * 0.19 + 0.4) + Math.sin(x * 0.07 - z * 0.09) * 0.45;

const ROCK = { gris: "#8b8a7c", rojo: "#b8683f", arena: "#c79a63", oscura: "#6f7464" };
const LANDS = {
  pradera: { tall: 9, rock: ROCK.gris, snow: 13, wild: { leaf: 5, pine: 5 }, low: { mata: 60, roca: 26, flores: 150 } },
  desierto: { tall: 9, mesas: true, rock: ROCK.rojo, wild: { cardon: 6 }, spread: 0.4, low: { roca: 90, paja: 90 } },
  sabana: { tall: 4, rock: ROCK.arena, wild: { acacia: 6 }, spread: 0.42, low: { paja: 260, roca: 40, mata: 24 } },
  rio: { tall: 9, river: true, rock: ROCK.gris, snow: 13, wild: { leaf: 7, pine: 3 }, low: { mata: 60, roca: 50, flores: 110, juncos: 40 } },
  selva: { tall: 7, rock: ROCK.oscura, wild: { leaf: 5, gigante: 4 }, spread: 1.15, low: { mata: 130, roca: 20, flores: 60 } },
  pantano: { tall: 3.5, pools: true, rock: ROCK.oscura, wild: { cipres: 5, leaf: 3 }, spread: 0.8, low: { juncos: 150, mata: 70, roca: 16 } },
  polo: { tall: 12, pools: true, ice: true, rock: ROCK.gris, snow: 8, wild: { pine: 9 }, spread: 0.8, low: { roca: 60 } },
  jungla: { tall: 9, rock: ROCK.oscura, wild: { gigante: 8, leaf: 2, palmera: 1 }, spread: 1.25, low: { mata: 180, flores: 70, roca: 20 } },
  islas: { tall: 5, sea: true, rock: ROCK.arena, wild: { palmera: 9 }, spread: 0.7, low: { mata: 50, roca: 60, paja: 40 } },
  montana: { tall: 19, rock: ROCK.gris, snow: 8, wild: { pine: 11 }, spread: 0.9, low: { roca: 110, mata: 50, flores: 110 } },
  refugio: { tall: 8, rock: ROCK.oscura, wild: { leaf: 7, gigante: 2 }, spread: 1.1, low: { mata: 150, roca: 24, flores: 80 } },
  huerta: { tall: 6, rock: ROCK.gris, wild: { leaf: 6 }, spread: 0.7, low: { mata: 90, flores: 170, paja: 60, roca: 14 } },
  noche: { tall: 10, rock: ROCK.oscura, wild: { pine: 6, leaf: 4 }, low: { mata: 90, roca: 24, flores: 90 } },
};
LANDS.zoo = LANDS.granzoo = LANDS.pradera;
const CLEAR_VIEW = { from: 6, slope: 0.6 };
const SHALLOW = { pantano: "#7f9f6c", polo: "#cfe6f2", islas: "#62d3cf" };
const DEEP = { pantano: "#3f6650", polo: "#9cc4dc", islas: "#1787a8" };
export const WATER_LEVEL = -0.42;
const TINTED = { leaf: [0.24, 0.32, 0.45, 0.6, 0.3, 0.42], pine: [0.3, 0.38, 0.35, 0.5, 0.22, 0.3] };

export const landOf = (biome) => LANDS[biome] || LANDS.pradera;

export function heightField(biome, box) {
  const land = landOf(biome);
  const [halfX, halfZ] = [(box.xMax - box.xMin) / 2 + 5, (box.zMax - box.zMin) / 2 + 5];
  const [midX, midZ] = [(box.xMin + box.xMax) / 2, (box.zMin + box.zMax) / 2];
  const riverAt = (x) => midZ - halfZ - 13 + Math.sin(x * 0.075) * 4.5 + Math.sin(x * 0.031 + 1) * 3;
  const away = (x, z) => Math.hypot(Math.max(0, Math.abs(x - midX) - halfX), Math.max(0, Math.abs(z - midZ) - halfZ));
  const at = (x, z) => {
    const d = away(x, z);
    if (d <= 0) return 0;
    const road = z > midZ ? step(Math.abs(x), 5, 14) : 1;
    const n = ripple(x, z);
    if (land.sea) {
      const isle = step(ripple(x * 1.35 + 40, z * 1.35), 0.75, 2.75) * step(d, 30, 44) * 8.5;
      return road * (-2.6 * step(d + n * 1.6, 8, 17) + isle);
    }
    let h = step(d, 14, 46) * (land.tall + n * land.tall * 0.62);
    if (land.mesas) h = step(d, 9, 32) * (1.1 + n * 0.5 + 8 * step(n, 0.7, 1.0) + 4.5 * step(n, 1.5, 1.7));
    if (land.river) {
      const gap = Math.abs(z - riverAt(x));
      h = h * step(gap, 6, 26) - 1.9 * (1 - step(gap, 2.6, 6));
    }
    if (land.pools) h = h * step(d, 20, 48) - 1.7 * step(pools(x, z), 0.42, 0.85) * step(d, 5, 9) * (1 - step(d, 30, 44));
    return road * Math.min(h, Math.max(0, d - CLEAR_VIEW.from) * CLEAR_VIEW.slope);
  };
  return { at, away };
}

export function createTerrain({ biome, box, size, tones, map }) {
  const field = heightField(biome, box);
  const land = landOf(biome);
  const cells = Math.min(190, Math.round(size / 1.15));
  const geometry = new THREE.PlaneGeometry(size, size, cells, cells).rotateX(-Math.PI / 2);
  const { position } = geometry.attributes;
  const [low, high, rock, snow, shore] = [...tones, land.rock, "#f1f3f2", land.sea ? "#f2dfae" : "#a68d62"].map((tone) => new THREE.Color(tone));
  const jungle = new THREE.Color("#6f9e46");
  const strata = new THREE.Color("#e0a066");
  const color = new THREE.Color();
  const colors = new Float32Array(position.count * 3);
  const depth = new Float32Array(position.count);
  for (let i = 0; i < position.count; i++) {
    const [x, z] = [position.getX(i), position.getZ(i)];
    const h = field.at(x, z);
    position.setY(i, h);
    depth[i] = WATER_LEVEL - h;
    color.copy(low).lerp(high, (ripple(x * 1.7, z * 1.7) + 2) / 4);
    if (h > land.tall * 0.55) color.lerp(rock, step(h, land.tall * 0.55, land.tall * 1.1));
    if (land.mesas && h > 2) color.lerp(strata, (0.5 + 0.5 * Math.sin(h * 2.7)) * 0.65);
    if (land.snow && h > land.snow) color.lerp(snow, step(h, land.snow, land.snow + 3));
    if (land.sea && h > 0.7) color.lerp(jungle, step(h, 0.7, 2.2) * 0.9);
    if (h < 0) color.lerp(shore, step(-h, 0.02, 0.4));
    color.toArray(colors, i * 3);
  }
  geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  map.repeat.set(size / 8.3, size / 8.3);
  const group = new THREE.Group();
  const ground = new THREE.Mesh(geometry, snowy(mottled(new THREE.MeshLambertMaterial({ vertexColors: true, map })), 1));
  ground.receiveShadow = true;
  group.add(ground);
  if (land.sea || land.river || land.pools) group.add(waterSheet({ biome, land, size, cells, depth }));
  return { group, field };
}

function waterSheet({ biome, land, size, cells, depth }) {
  const geometry = new THREE.PlaneGeometry(size, size, cells, cells).rotateX(-Math.PI / 2);
  geometry.setAttribute("depth", new THREE.BufferAttribute(depth, 1));
  const wet = new Set(Array.from(depth.keys()).filter((i) => depth[i] > -0.6));
  const { index } = geometry;
  const kept = [];
  for (let i = 0; i < index.count; i += 3) {
    const face = [index.getX(i), index.getX(i + 1), index.getX(i + 2)];
    if (face.some((v) => wet.has(v))) kept.push(...face);
  }
  geometry.setIndex(kept);
  const material = new THREE.MeshPhongMaterial({ color: "#ffffff", specular: "#fff3d0", shininess: land.ice ? 40 : 90 });
  const tone = (name, value) => ({ [name]: { value: new THREE.Color(value) } });
  patch(material, "wild-water", (shader) => {
    Object.assign(shader.uniforms, { windTime, ice: { value: land.ice ? 1 : 0 }, surf: { value: land.sea ? 1 : land.river ? 0.6 : 0.16 } }, tone("shallow", SHALLOW[biome] || "#5fb9c4"), tone("deep", DEEP[biome] || "#1f7396"));
    spot(shader, "vWet");
    shader.vertexShader = "attribute float depth;varying float vDepth;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvDepth=depth;");
    shader.fragmentShader = "varying vec3 vWet;varying float vDepth;uniform float windTime,ice,surf;uniform vec3 shallow,deep;\n" + NOISE + shader.fragmentShader
      .replace("#include <color_fragment>", `
        float flow=windTime*.35*(1.-ice);
        float swell=groundNoise(vWet.xz*.55+vec2(flow*.5,flow*.3)),chop=groundNoise(vWet.xz*1.9-vec2(flow*.7,-flow*.4));
        vec3 tone=mix(shallow,deep,smoothstep(.05,1.7,vDepth+swell*.5-.25));
        tone*=.9+.2*swell;
        float band=vDepth+(chop-.5)*.22+sin(windTime*.9+vWet.x*.3+vWet.z*.2)*.05*(1.-ice);
        float foam=(1.-smoothstep(.05,.2,abs(band-.12)))*.85+(1.-smoothstep(.02,.07,abs(band-.52)))*.38*step(.42,chop);
        float glint=smoothstep(.8,.86,chop)*smoothstep(.55,.8,swell)*.32*(1.-ice);
        float crack=(1.-smoothstep(.0,.02,abs(swell-.5)))*.5*ice;
        diffuseColor.rgb=mix(tone,vec3(.96,.99,1.),clamp(foam*surf+glint+crack,0.,1.));`)
      .replace("#include <normal_fragment_begin>", `#include <normal_fragment_begin>
        {float t=windTime*.35*(1.-ice);float e=.18;float a=groundNoise(vWet.xz*1.4+t),b=groundNoise(vWet.xz*1.4+t+vec2(e,0.)),c=groundNoise(vWet.xz*1.4+t+vec2(0.,e));
        normal=normalize(normal+(viewMatrix*vec4((a-b)*1.1,0.,(a-c)*1.1,0.)).xyz*(1.-ice*.8));}`);
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = WATER_LEVEL;
  mesh.receiveShadow = true;
  return mesh;
}

export const feathered = (material, halfX, halfZ, soft) => {
  material.transparent = true;
  material.depthWrite = false;
  return patch(material, "feathered", (shader) => {
    shader.uniforms.reach = { value: new THREE.Vector3(halfX, halfZ, soft) };
    spot(shader, "vRim");
    shader.vertexShader = "varying vec2 vFlat;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvFlat=position.xy;");
    shader.fragmentShader = "varying vec3 vRim;varying vec2 vFlat;uniform vec3 reach;\n" + NOISE.replace(/(cell|soft|ground)Noise/g, "$1Rim") + shader.fragmentShader.replace(
      "#include <alphamap_fragment>",
      `#include <alphamap_fragment>
      {vec2 q=abs(vFlat)-reach.xy+reach.z*1.5;float d=length(max(q,0.));
      d+=(groundRim(vRim.xz*.45)-.5)*reach.z*1.1+(groundRim(vRim.xz*2.6)-.5)*reach.z*.45;
      diffuseColor.a*=1.-smoothstep(reach.z*.35,reach.z,d);}`,
    );
  });
};

const between = (random, a, b) => a + random() * (b - a);

export function lean(source, cell) {
  const geometry = source.index ? source.toNonIndexed() : source;
  const { position, color, normal } = geometry.attributes;
  const clusters = new Map();
  const owner = [];
  const facing = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    const at = [position.getX(i), position.getY(i), position.getZ(i)];
    const slim = Math.hypot(at[0], at[2]) < cell ? cell / 3 : cell;
    const key = [at[0] / slim, at[1] / cell, at[2] / slim].map(Math.round).join();
    if (!clusters.has(key)) clusters.set(key, { key, sum: [0, 0, 0], tone: [0, 0, 0], facing: new THREE.Vector3(), count: 0 });
    const cluster = clusters.get(key);
    at.forEach((v, axis) => (cluster.sum[axis] += v));
    if (color) [color.getX(i), color.getY(i), color.getZ(i)].forEach((v, axis) => (cluster.tone[axis] += v));
    if (normal) cluster.facing.add(facing.fromBufferAttribute(normal, i));
    cluster.count++;
    owner.push(cluster);
  }
  const seen = new Set();
  const [points, tones, normals] = [[], [], []];
  for (let i = 0; i < owner.length; i += 3) {
    const corners = [owner[i], owner[i + 1], owner[i + 2]];
    const id = corners.map((c) => c.key).sort().join("|");
    if (new Set(corners).size < 3 || seen.has(id)) continue;
    seen.add(id);
    corners.forEach((c) => {
      points.push(...c.sum.map((v) => v / c.count));
      tones.push(...c.tone.map((v) => v / c.count));
      normals.push(...facing.copy(c.facing).normalize());
    });
  }
  const light = new THREE.BufferGeometry();
  light.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  if (color) light.setAttribute("color", new THREE.Float32BufferAttribute(tones, 3));
  if (!normal) return rounded(light);
  light.setAttribute("normal", new THREE.Float32BufferAttribute(normals, 3));
  return light;
}

export function plantSurroundings({ biome, field, box, spread, random, wildProp, forestGeometry, lawn }) {
  const land = landOf(biome);
  const group = new THREE.Group();
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const mid = (box.zMin + box.zMax) / 2;
  const onLawn = (x, z) => !!lawn && z > mid && z < box.zMax + lawn.z && Math.abs(x) < lawn.x;
  const isOpen = (x, z, margin) => !onLawn(x, z) && field.away(x, z) > margin && !(z > mid && Math.abs(x) < (z < box.zMax + 24 ? 11 : 6.5));
  const area = Math.min(2, (spread / 78) ** 2);
  const wanted = 300 * area * (land.spread || 1);
  const names = Object.keys(land.wild);
  const total = names.reduce((sum, name) => sum + land.wild[name], 0);
  const spots = Object.fromEntries(names.map((name) => [name, []]));
  const taken = [];
  for (let tries = 0, placed = 0; tries < wanted * 6 && placed < wanted; tries++) {
    const [x, z] = [between(random, -spread, spread), between(random, -spread, spread)];
    if (!isOpen(x, z, 1.4) || Math.hypot(x, z) > spread + 2) continue;
    const h = field.at(x, z);
    if (h < -0.12 || (land.mesas && h > 3)) continue;
    const grove = Math.sin(x * 0.21 + 2) * Math.sin(z * 0.24) + Math.sin(x * 0.09 - z * 0.07);
    if (random() > 0.35 + 0.5 * step(grove, -0.4, 0.9)) continue;
    if (taken.some(([a, b]) => Math.hypot(a - x, b - z) < 1.7)) continue;
    let roll = random() * total;
    const high = h > land.tall * 0.5;
    const name = high && land.wild.pine ? "pine" : names.find((n) => (roll -= land.wild[n]) <= 0) || names[0];
    taken.push([x, z]);
    spots[name].push([x, h, z, between(random, 0.8, 1.5)]);
    placed++;
  }
  const plant = (geometry, material, list, lift, tint, shaded) => {
    const mesh = new THREE.InstancedMesh(geometry, material, list.length);
    list.forEach(([x, y, z, s], i) => {
      dummy.position.set(x, y + lift * s, z);
      dummy.rotation.set(0, between(random, 0, 6.28), 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (tint) mesh.setColorAt(i, color.setHSL(between(random, tint[0], tint[1]), between(random, tint[2], tint[3]), between(random, tint[4], tint[5])));
      else mesh.setColorAt(i, color.setScalar(between(random, 0.86, 1.08)));
    });
    mesh.castShadow = shaded;
    mesh.receiveShadow = true;
    group.add(mesh);
  };
  const scatter = (geometry, material, list, lift, tint, { close, cell }) => {
    const plots = new Map();
    for (const spot of list) {
      const near = field.away(spot[0], spot[2]) < close;
      const key = [near, spot[0] > 0, spot[2] > mid].join();
      if (!plots.has(key)) plots.set(key, { near, spots: [] });
      plots.get(key).spots.push(spot);
    }
    const light = cell && [...plots.values()].some((plot) => !plot.near) ? lean(geometry, cell) : geometry;
    for (const plot of plots.values()) plant(plot.near ? geometry : light, material, plot.spots, lift, tint, plot.near);
  };
  const paint = (reach) => snowy(breeze(new THREE.MeshLambertMaterial({ vertexColors: true, shadowSide: THREE.DoubleSide })), reach);
  for (const [name, list] of Object.entries(spots)) {
    if (!TINTED[name]) {
      scatter(wildProp(name).geometry.clone(), paint(0.7), list, 0, null, { close: 11, cell: name === "cardon" ? 0 : 0.42 });
      continue;
    }
    const pine = name === "pine";
    scatter(new THREE.CylinderGeometry(0.18, 0.28, 2, 6), new THREE.MeshLambertMaterial({ color: "#6b4a2e" }), list, 1, null, { close: 16 });
    scatter(forestGeometry(pine), snowy(new THREE.MeshLambertMaterial({ vertexColors: true, shadowSide: THREE.DoubleSide }), pine ? 0.8 : 0.75), list, pine ? 3.4 : 2.6, TINTED[name], { close: 16, cell: pine ? 0 : 0.5 });
  }
  for (const [name, count] of Object.entries(land.low)) {
    const list = [];
    for (let tries = 0; tries < count * 8 && list.length < count; tries++) {
      const reach = 4 + 34 * random() ** 1.6;
      const [x, z] = [between(random, box.xMin - reach - 5, box.xMax + reach + 5), between(random, box.zMin - reach - 5, box.zMax + reach + 5)];
      if (!isOpen(x, z, 0.9)) continue;
      const h = field.at(x, z);
      const wet = h < -0.05;
      if (name === "juncos" ? h > -0.12 || h < -0.75 : wet) continue;
      list.push([x, name === "juncos" ? WATER_LEVEL - 0.05 : h, z, between(random, 0.7, name === "roca" ? 1.7 : 1.25)]);
    }
    const tint = name === "mata" ? [0.24, 0.33, 0.45, 0.6, 0.42, 0.55] : null;
    scatter(wildProp(name).geometry.clone(), paint(0.8), list, 0, tint, { close: 7, cell: 0.14 });
  }
  return group;
}
