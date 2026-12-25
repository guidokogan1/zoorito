import * as THREE from "three";
import { LIFE, planShow, RISE, SHELLS, SHOW_SECONDS } from "./fireworks-plan.js";

const SPARKS = 96;
const ECHOES = 7;
const TAIL = 22;
const TRAILED = SPARKS * ECHOES;
const PER_SHELL = TRAILED + TAIL;

const VERTEX = `attribute vec3 launch,heading;attribute vec4 traits;attribute float echo;attribute vec3 tone;uniform float now,pixels;varying vec3 vTone;varying float vFade;
void main(){
 float t=now-traits.x,grow=traits.y,seed=traits.z,tail=traits.w;vec3 at=launch;float fade=0.,wide=1.;
 if(tail>0.){float s=t-tail*.02;float k=clamp(s/${RISE.toFixed(2)},0.,1.);at+=vec3(sin(s*30.+tail)*.004*grow,-(1.-k*(2.-k))*grow*3.2,0.);fade=step(0.,s)*step(s,${RISE.toFixed(2)})*(1.-tail/${(TAIL + 1).toFixed(1)});wide=.7;}
 else{float s=t-${RISE.toFixed(2)}-echo*.03;float k=clamp(s/${LIFE.toFixed(2)},0.,1.);float reach=1.-exp(-3.4*max(s,0.));at+=heading*grow*reach+vec3(0.,-.34*grow*k*k,0.);fade=step(0.,s)*(1.-k)*(1.-k);fade*=k>.45?.55+.45*sin(now*34.+seed*60.):1.;fade*=1.-echo*.13;wide=(1.25-.5*k)*(1.-echo*.09);}
 vTone=tone*(1.+2.2*smoothstep(.35,0.,abs(t-${RISE.toFixed(2)}-.05)));vFade=fade;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(at,1.);gl_PointSize=fade>.004?pixels*wide:0.;}`;
const FRAGMENT = `varying vec3 vTone;varying float vFade;void main(){float d=length(gl_PointCoord-.5)*2.;float core=smoothstep(1.,.0,d);gl_FragColor=vec4(vTone*core*core*vFade*2.6,1.);}`;

export function createFireworks({ random = Math.random } = {}) {
  const count = SHELLS * PER_SHELL;
  const geometry = new THREE.BufferGeometry();
  const buffers = { launch: 3, heading: 3, traits: 4, tone: 3, echo: 1 };
  for (const [name, size] of Object.entries(buffers)) geometry.setAttribute(name, new THREE.BufferAttribute(new Float32Array(count * size), size));
  geometry.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 3), 3));
  const uniforms = { now: { value: 0 }, pixels: { value: 8 } };
  const material = new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: FRAGMENT, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending });
  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.visible = false;
  points.renderOrder = 60;
  const color = new THREE.Color();
  const heading = new THREE.Vector3();
  let shells = [];
  let clock = -1;

  function fill(halfWidth, halfHeight) {
    const { launch, heading: way, traits, tone, echo } = geometry.attributes;
    const reach = Math.min(halfWidth * 1.5, halfHeight);
    shells.forEach((shell, s) => {
      color.set(shell.color);
      for (let i = 0; i < PER_SHELL; i++) {
        const at = s * PER_SHELL + i;
        const tail = i >= TRAILED ? i - TRAILED + 1 : 0;
        const spark = i % SPARKS;
        const up = 1 - (2 * (spark + 0.5)) / SPARKS;
        const turn = spark * 2.39996;
        const flat = Math.sqrt(Math.max(0, 1 - up * up));
        if (shell.ring && spark % 2) heading.set(Math.cos(turn), Math.sin(turn) * 0.42, Math.sin(turn) * 0.9);
        else heading.set(Math.cos(turn) * flat, up, Math.sin(turn) * flat).multiplyScalar(0.74 + ((spark * 0.7548) % 1) * 0.26);
        launch.setXYZ(at, shell.x * halfWidth * 0.62, shell.y * halfHeight, 0);
        way.setXYZ(at, heading.x, heading.y, heading.z);
        traits.setXYZW(at, shell.at, shell.size * reach, (spark * 0.6181) % 1, tail);
        echo.setX(at, tail ? 0 : Math.floor(i / SPARKS));
        tone.setXYZ(at, color.r, color.g, color.b);
      }
    });
    for (const name of Object.keys(buffers)) geometry.attributes[name].needsUpdate = true;
  }

  return {
    points,
    get active() {
      return clock >= 0;
    },
    get dusk() {
      if (clock < 0) return 0;
      return Math.min(1, clock / 0.5, Math.max(0, SHOW_SECONDS - clock) / 0.7);
    },
    start(halfWidth, halfHeight) {
      shells = planShow(random);
      clock = 0;
      fill(halfWidth, halfHeight);
      points.visible = true;
    },
    frame(dt, camera, pixelRatio, onBurst) {
      if (clock < 0) return false;
      const before = clock;
      clock += Math.min(dt, 0.1);
      for (const shell of shells) if (before < shell.at + RISE && clock >= shell.at + RISE) onBurst?.(shell);
      points.quaternion.copy(camera.quaternion);
      uniforms.now.value = clock;
      uniforms.pixels.value = 7 * pixelRatio;
      if (clock >= SHOW_SECONDS) this.stop();
      return true;
    },
    stop() {
      clock = -1;
      points.visible = false;
    },
  };
}
