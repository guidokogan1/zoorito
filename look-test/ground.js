import * as THREE from "three";

export const NOISE = `
float cellNoise(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float softNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cellNoise(i),cellNoise(i+vec2(1.,0.)),f.x),mix(cellNoise(i+vec2(0.,1.)),cellNoise(i+vec2(1.,1.)),f.x),f.y);}
float groundNoise(vec2 p){return softNoise(p)*.62+softNoise(p*2.7+7.3)*.38;}
`;

export function patch(material, key, edit) {
  const before = material.onBeforeCompile;
  const earlier = material.customProgramCacheKey.call(material);
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    edit(shader);
  };
  material.customProgramCacheKey = () => earlier + key;
  return material;
}
export const spot = (shader, name) => {
  shader.vertexShader = `varying vec3 ${name};\n` + shader.vertexShader.replace(
    "#include <project_vertex>",
    `vec4 at${name}=vec4(transformed,1.);
    #ifdef USE_INSTANCING
    at${name}=instanceMatrix*at${name};
    #endif
    ${name}=(modelMatrix*at${name}).xyz;
    #include <project_vertex>`,
  );
};

export const mottled = (material, strength = 1) =>
  patch(material, "mottled" + strength, (shader) => {
    spot(shader, "vSpot");
    shader.fragmentShader = "varying vec3 vSpot;\n" + NOISE + shader.fragmentShader.replace(
      "#include <color_fragment>",
      `#include <color_fragment>
      {float broad=groundNoise(vSpot.xz*.13),fine=groundNoise(vSpot.xz*.9+11.);
      vec3 warm=vec3(1.05,1.02,.9),cool=vec3(.93,.98,.93);
      #ifdef USE_MAP
      vec3 again=texture2D(map,mat2(.8,-.6,.6,.8)*vMapUv*.73+.37).rgb;
      diffuseColor.rgb*=mix(vec3(1.),again/max(sampledDiffuseColor.rgb,vec3(.2)),smoothstep(.4,.6,groundNoise(vSpot.xz*.31+4.)));
      #endif
      diffuseColor.rgb*=mix(vec3(1.),mix(cool,warm,smoothstep(.2,.8,broad))*(.95+.1*fine),${strength.toFixed(2)});}`,
    );
  });

export const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];

export function blendable(mesh, capacity) {
  const attributes = SIDES.map((_, i) => {
    const attribute = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
    mesh.geometry.setAttribute("beside" + i, attribute);
    return attribute;
  });
  const half = mesh.geometry.parameters.width / 2;
  patch(mesh.material, "blend", (shader) => {
    spot(shader, "vGround");
    shader.vertexShader = SIDES.map((_, i) => `attribute vec4 beside${i};varying vec4 vBeside${i};\n`).join("") + "varying vec3 vInside;\n" +
      shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\nvInside=vec3(position.xz/${half.toFixed(3)},normal.y);\n${SIDES.map((_, i) => `vBeside${i}=beside${i};`).join("")}`);
    shader.fragmentShader = SIDES.map((_, i) => `varying vec4 vBeside${i};\n`).join("") + "varying vec3 vInside,vGround;\n" + NOISE +
      shader.fragmentShader.replace(
        "#include <color_fragment>",
        `
        {vec3 own=vColor;vec3 mixed=own;
        float torn=groundNoise(vGround.xz*1.9)*.62+cellNoise(floor(vGround.xz*22.))*.1-.36;
        vec4 toward=vec4(vInside.x,-vInside.x,vInside.y,-vInside.y);
        vec4 pull=smoothstep(vec4(.42),vec4(1.58),toward+torn)*step(.5,vInside.z);
        vec4 weight=vec4(vBeside0.a,vBeside1.a,vBeside2.a,vBeside3.a);
        vec4 rim=toward*step(weight,vec4(-.5));
        if(length(max(vec2(max(rim.x,rim.y),max(rim.z,rim.w))-.56,0.))>.44)discard;
        pull*=max(weight,0.);
        mixed*=mix(1.18,1.,step(.5,vInside.z));
        mixed=mix(mixed,vBeside0.rgb,pull.x);mixed=mix(mixed,vBeside1.rgb,pull.y);mixed=mix(mixed,vBeside2.rgb,pull.z);mixed=mix(mixed,vBeside3.rgb,pull.w);
        float broad=groundNoise(vGround.xz*.33),fine=groundNoise(vGround.xz*1.7+5.);
        mixed*=(.88+.2*broad)*(.94+.12*fine);
        diffuseColor.rgb*=mixed;}`,
      );
  });
  const color = new THREE.Color();
  return {
    set(index, side, tone, weight) {
      if (tone) color.set(tone);
      attributes[side].setXYZW(index, color.r, color.g, color.b, tone ? weight : Math.min(weight, 0));
    },
    flush() {
      for (const attribute of attributes) attribute.needsUpdate = true;
    },
  };
}

export function edged(mesh, capacity, ragged) {
  const open = new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4);
  mesh.geometry.setAttribute("open", open);
  if (!mesh.material.userData.edged) {
    mesh.material.userData.edged = true;
    const half = mesh.geometry.parameters.width / 2;
    patch(mesh.material, "edged" + ragged, (shader) => {
      spot(shader, "vWalk");
      shader.vertexShader = "attribute vec4 open;varying vec4 vOpen;varying vec3 vTile;\n" +
        shader.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\nvTile=vec3(position.xz/${half.toFixed(3)},normal.y);vOpen=open;`);
      shader.fragmentShader = "varying vec4 vOpen;varying vec3 vTile,vWalk;\n" + NOISE + shader.fragmentShader.replace(
        "#include <color_fragment>",
        `#include <color_fragment>
        {vec4 gap=mix(vec4(9.),1.-vec4(vTile.x,-vTile.x,vTile.y,-vTile.y),vOpen);
        float rim=min(min(gap.x,gap.y),min(gap.z,gap.w));
        float torn=groundNoise(vWalk.xz*2.3)*.34;
        ${ragged ? "if(rim<torn*.9)discard;\ndiffuseColor.rgb*=mix(.74,1.,smoothstep(0.,.2,rim-torn*.9));" : "diffuseColor.rgb*=mix(1.,.72,(1.-smoothstep(.1,.13,rim))*step(.5,vTile.z));diffuseColor.rgb*=mix(1.,.6,(1.-smoothstep(.0,.03,abs(rim-.13)))*step(.5,vTile.z));"}
        diffuseColor.rgb*=.9+.18*groundNoise(vWalk.xz*.5);}`,
      );
    });
  }
  return open;
}

export const WHITE = new THREE.Color("#ffffff");
export const WET_BANK = "#8d7448";
export const LAWN = {desierto:{tint:"#e2c98c",per:.35,bloom:0},sabana:{tint:"#efdc8a",per:1.6,bloom:0},polo:{tint:"#dfeef0",per:.5,bloom:0},pantano:{tint:"#c9d693",per:3,bloom:.05},selva:{tint:"#cfe6a4",per:3,bloom:.12},jungla:{tint:"#cfe6a4",per:3,bloom:.12},comun:{tint:"#e3efb4",per:2.6,bloom:.16}};
export const BLOOMS = ["#ffffff", "#ffe0ec", "#fff0b8", "#e6dcff"];
