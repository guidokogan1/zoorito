import * as THREE from "three";
import { rng } from "./coats.js";

// Local coordinates keep the grain attached to the coat when a joint moves.
// Mipmaps fade out individual strands in the park camera.
let grain;
function coatGrain() {
  if (grain) return grain;
  const rand = rng(29),
    canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#888";
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 26000; i++) {
    const x = rand() * 256,
      y = rand() * 256;
    ctx.strokeStyle = rand() < 0.5 ? "#fff5" : "#0004";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + rand() * 4, y + rand() * 1.5 - 0.75);
    ctx.stroke();
  }
  grain = new THREE.CanvasTexture(canvas);
  grain.wrapS = grain.wrapT = THREE.RepeatWrapping;
  return grain;
}
export function finish(material) {
  material.onBeforeCompile = (shader) => {
    shader.uniforms.strands = { value: coatGrain() };
    shader.vertexShader =
      "varying vec3 vCoat;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvCoat = position;");
    shader.fragmentShader =
      "varying vec3 vCoat; uniform sampler2D strands;\n" +
      shader.fragmentShader
        .replace(
          "#include <color_fragment>",
          `
 #include <color_fragment>
 vec2 coatUv = vCoat.xy + vCoat.z*vec2(.49,.68);
 float f = texture2D(strands,coatUv*1.1).r-.51;
 float mottling = texture2D(strands,coatUv*.092).r-.51;
 diffuseColor.rgb *= 1. + f*.39 + mottling*.14;
 `,
        )
        .replace(
          "#include <opaque_fragment>",
          `
 float edge = pow(1.0-saturate(dot(normal,normalize(vViewPosition))),3.0);
 outgoingLight += edge * (diffuseColor.rgb*.23 + vec3(.076,.049,.027)) * (.54+.46*normal.y);
 #include <opaque_fragment>
 `,
        );
  };
  return material;
}

// Blend the normals at coincident corners of an imported mesh without
// disturbing the rig, hard creases, material boundaries or vertex colors.
export function groom(root) {
  const v = new THREE.Vector3(),
    sum = new THREE.Vector3();
  root.traverse((m) => {
    if (!m.isMesh) return;
    const g = m.geometry,
      p = g.attributes.position,
      n = g.attributes.normal;
    if (!n || g.userData.groomed) return;
    const groups = new Map();
    for (let i = 0; i < p.count; i++) {
      const key = [p.getX(i), p.getY(i), p.getZ(i)].join(",");
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(i);
    }
    const src = n.clone();
    for (const group of groups.values())
      for (const i of group) {
        const original = new THREE.Vector3().fromBufferAttribute(src, i).normalize();
        sum.copy(original);
        for (const j of group) {
          v.fromBufferAttribute(src, j).normalize();
          if (v.dot(original) > 0.34) sum.add(v);
        }
        original.lerp(sum.normalize(), 0.83).normalize();
        n.setXYZ(i, original.x, original.y, original.z);
      }
    n.needsUpdate = true;
    g.userData.groomed = true;
    m.material.roughness = 0.79;
    finish(m.material);
    m.castShadow = true;
    m.receiveShadow = true;
  });
}
