import * as THREE from "three";

const MOST = 120;
const BLINK = 0.97;
const LOOKS = {
  eyes: "float far=length(gl_PointCoord-.5);float core=smoothstep(.3,.2,far);gl_FragColor=vec4(mix(vec3(1.,.78,.25),vec3(1.,.97,.7),core),max(core,smoothstep(.5,.1,far)*.45));",
  lanterns: "float far=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(1.,.55,.15),vec3(1.,.95,.7),smoothstep(.16,.06,far)),max(smoothstep(.14,.08,far),pow(smoothstep(.5,.05,far),2.)*.55));",
};

export function createGlints(scene, look, size) {
  const geometry = new THREE.BufferGeometry();
  const spots = new Float32Array(MOST * 3);
  geometry.setAttribute("position", new THREE.BufferAttribute(spots, 3));
  const material = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { size: { value: size } },
    vertexShader: "uniform float size;void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_PointSize=size;}",
    fragmentShader: "void main(){" + LOOKS[look] + "}",
  });
  const glints = new THREE.Points(geometry, material);
  glints.frustumCulled = false;
  glints.visible = false;
  glints.renderOrder = 4;
  scene.add(glints);
  return (points, scale) => {
    glints.visible = points.length > 0;
    if (!glints.visible) return;
    points.slice(0, MOST).forEach((point, i) => spots.set(point, i * 3));
    geometry.setDrawRange(0, Math.min(MOST, points.length));
    geometry.attributes.position.needsUpdate = true;
    material.uniforms.size.value = size * scale;
  };
}

export const eyesOf = (beasts, clock) =>
  beasts.flatMap(({ at: [x, y, z], turn, wide }, i) => (Math.sin(clock * 0.9 + i * 2.1) > BLINK ? [] : [-1, 1].map((side) => [x + Math.cos(turn) * wide * side, y, z - Math.sin(turn) * wide * side])));
