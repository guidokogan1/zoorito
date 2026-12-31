import * as THREE from "three";
import { sheet } from "./flood-scene.js";
import { NOISE, patch, spot } from "./ground.js";

const ICE_Y = 0.45;
const MELT_S = 1.6;

const iceMaterial = (texture) =>
  patch(new THREE.MeshPhongMaterial({ color: "#ffffff", specular: "#5a7484", shininess: 90, transparent: true }), "sea-ice", (shader) => {
    shader.uniforms.floe = { value: texture };
    spot(shader, "vFloe");
    shader.vertexShader = "varying vec2 vMask;\n" + shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvMask=uv;");
    shader.fragmentShader = "varying vec3 vFloe;varying vec2 vMask;uniform sampler2D floe;\n" + NOISE + shader.fragmentShader.replace(
      "#include <color_fragment>",
      `float body=texture2D(floe,vMask).r+(groundNoise(vFloe.xz*1.1)-.5)*.12;
      vec2 seam=vFloe.xz*.34+vec2(groundNoise(vFloe.xz*.8),groundNoise(vFloe.zx*.8+5.))*.9;
      vec2 cut=abs(fract(seam)-.5);
      float crack=smoothstep(.482,.497,max(cut.x,cut.y));
      vec3 ice=mix(vec3(.2,.5,.68),vec3(.44,.74,.86),groundNoise(vFloe.xz*.6));
      ice=mix(ice,vec3(.85,.96,1.),crack*.85);
      ice=mix(vec3(1.),ice,smoothstep(.5,.62,body));
      diffuseColor.rgb=ice;
      diffuseColor.a*=smoothstep(.46,.5,body);`,
    );
  });

export function createIce(scene) {
  let floe = null;
  let firm = new Map();
  let solid = new Set();
  let far = new Map();
  let clock = 0;
  let moving = false;
  const draw = () => floe.paint((c, r) => firm.get(c + "," + r) || 0);

  return {
    build(on, size, world) {
      if (floe) {
        scene.remove(floe.mesh);
        floe.mesh.geometry.dispose();
        floe.mesh.material.dispose();
        floe.texture.dispose();
      }
      floe = null;
      firm = new Map();
      solid = new Set();
      if (!on) return;
      floe = sheet({ c0: -1, r0: -1, c1: size[0] + 1, r1: size[1] + 1 }, world);
      floe.mesh.material = iceMaterial(floe.texture);
      floe.mesh.position.y = ICE_Y;
      floe.mesh.receiveShadow = true;
      floe.mesh.renderOrder = 1;
      scene.add(floe.mesh);
    },
    sync(cells, melted, { still = false } = {}) {
      if (!floe) return;
      const same = cells.size === solid.size && [...cells].every((k) => solid.has(k));
      if (same) return;
      solid = cells;
      far = melted;
      clock = 0;
      moving = true;
      if (still) firm = new Map([...cells].map((k) => [k, 1]));
    },
    tick(dt) {
      if (!floe || !moving) return;
      clock += dt;
      moving = false;
      for (const k of new Set([...solid, ...firm.keys()])) {
        const now = firm.get(k) || 0;
        const goal = +solid.has(k);
        if (now === goal) continue;
        moving = true;
        if (clock < Math.min(2, (far.get(k) || 0) * 0.22)) continue;
        const next = goal ? Math.min(1, now + dt / MELT_S) : Math.max(0, now - dt / MELT_S);
        if (next) firm.set(k, next);
        else firm.delete(k);
      }
      draw();
    },
  };
}
