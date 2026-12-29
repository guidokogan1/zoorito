import * as THREE from "three";
import { NOISE, patch, spot } from "./ground.js";
import { windTime } from "./nature.js";

export const snowDepth = { value: 0 };
export const snowLine = { value: -99 };

export const snowy = (material, reach = 0.8) =>
  patch(material, "snowy" + reach, (shader) => {
    shader.uniforms.snowDepth = snowDepth;
    shader.uniforms.snowLine = snowLine;
    spot(shader, "vSnowAt");
    shader.vertexShader = "varying float vSkyward;\n" + shader.vertexShader.replace(
      "#include <project_vertex>",
      `vec3 facing=objectNormal;
      #ifdef USE_INSTANCING
      facing=mat3(instanceMatrix)*facing;
      #endif
      vSkyward=normalize(mat3(modelMatrix)*facing).y;
      #include <project_vertex>`,
    );
    shader.fragmentShader = "varying vec3 vSnowAt;varying float vSkyward;uniform float snowDepth,snowLine;\n" + NOISE.replace(/(cell|soft|ground)Noise/g, "$1Snow") +
      shader.fragmentShader.replace(
        "#include <alphamap_fragment>",
        `if(snowDepth>0.){
        float drift=groundSnow(vSnowAt.xz*.55)*.6+groundSnow(vSnowAt.xz*2.3+3.)*.4;
        float bare=mix(.95,-.2,snowDepth*${reach.toFixed(3)});
        float lie=smoothstep(.3,.62,vSkyward)*smoothstep(bare,bare+.16,drift)*smoothstep(snowLine-3.,snowLine+2.6,vSnowAt.y+(groundSnow(vSnowAt.xz*.13+7.)-.5)*4.);
        vec3 snow=mix(vec3(.6,.71,.85),vec3(.86,.91,.97),smoothstep(.25,.7,drift));
        snow*=.96+.08*cellSnow(floor(vSnowAt.xz*18.));
        diffuseColor.rgb=mix(diffuseColor.rgb,snow,lie*.94);}
        #include <alphamap_fragment>`,
      );
  });

const SPREAD = 46;
const CEILING = 26;

export function createSnowfall(count) {
  const at = new Float32Array(count * 3);
  const pace = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    at.set([Math.random() * SPREAD, Math.random() * CEILING, Math.random() * SPREAD], i * 3);
    pace[i] = 0.7 + Math.random() * 0.6;
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(at, 3));
  geometry.setAttribute("pace", new THREE.BufferAttribute(pace, 1));
  const middle = { value: new THREE.Vector2() };
  const scale = { value: 1 };
  const flakes = new THREE.Points(geometry, new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { windTime, middle, scale },
    vertexShader: `attribute float pace;uniform float windTime,scale;uniform vec2 middle;varying float vSoft;
    void main(){vec3 p=position;
    p.y=mod(p.y-windTime*2.1*pace,${CEILING.toFixed(1)});
    p.x+=windTime*.8+sin(windTime*.9*pace+position.z)*.7;p.z+=cos(windTime*.7*pace+position.x)*.6;
    p.xz=middle+mod(p.xz-middle,${SPREAD.toFixed(1)})-${(SPREAD / 2).toFixed(1)};
    vSoft=smoothstep(0.,1.2,p.y);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);gl_PointSize=scale*(.55+.6*fract(pace*7.));}`,
    fragmentShader: `varying float vSoft;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.),smoothstep(.5,.12,d)*.85*vSoft);}`,
  }));
  flakes.frustumCulled = false;
  flakes.visible = false;
  return {
    flakes,
    follow(x, z, pixelsPerUnit) {
      middle.value.set(x, z);
      scale.value = Math.max(2, pixelsPerUnit * 0.24);
    },
  };
}
