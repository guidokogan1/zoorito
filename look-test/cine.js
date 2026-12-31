import * as THREE from "three";

const SKY_VERTEX = "varying vec3 vDir;void main(){vDir=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}";
const SKY_FRAGMENT = `varying vec3 vDir;uniform vec3 high,low,haze,sunColor,sunDir,moonDir;uniform float time,cover,night;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*noise(p);p=p*2.03+17.;a*=.5;}return s;}
float starry(vec3 d){vec2 at=vec2(atan(d.x,d.z)*46.,d.y*52.),cell=floor(at);float seed=hash(cell);vec2 spot=vec2(hash(cell+3.),hash(cell+9.))*.7+.15;return step(.82,seed)*smoothstep(.13,.02,length(fract(at)-spot))*(.35+.65*hash(cell+5.))*smoothstep(.02,.16,d.y);}
void main(){
 vec3 d=normalize(vDir);float h=max(d.y,0.);
 vec3 c=mix(low,high,smoothstep(.02,.5,h));c=mix(haze,c,smoothstep(0.,.16,h));
 vec2 at=d.xz/(h+.22)*1.5+time*.004;
 float puff=fbm(at),lit=fbm(at+sunDir.xz*.16);
 float body=smoothstep(1.-cover,1.-cover+.24,puff)*smoothstep(.03,.2,h);
 c=mix(c,vec3(1.,.97,.86),night*starry(d));
 vec3 cloud=mix(vec3(1.02,1.,.97),mix(low,haze,.4)*.86,clamp((lit-puff)*2.4+.42,0.,1.))*mix(1.,.34,night);
 c=mix(c,cloud,body*.92);
 float s=max(dot(d,sunDir),0.);
 c+=sunColor*(pow(s,6.)*.16+pow(s,60.)*.35);
 float moon=dot(d,moonDir);
 c=mix(c,vec3(1.,.95,.8)*(.86+.14*noise(d.xy*46.)),night*smoothstep(.99925,.99935,moon));
 c+=night*vec3(.5,.55,.75)*(pow(max(moon,0.),260.)*.45+pow(max(moon,0.),40.)*.14);
 gl_FragColor=vec4(c*c*.92,1.);
 #include <colorspace_fragment>
}`;

const MOON_SPOT = new THREE.Vector3(50, 17, 25).normalize();

const MOODS = {
  dia: { high: "#3f97dc", low: "#93cdf0", haze: "#c4e2ee", cover: 0.52 },
  tarde: { high: "#6f8fc4", low: "#f6c79a", haze: "#ffd79a", cover: 0.5 },
  noche: { high: "#131c3d", low: "#2c3f6e", haze: "#4a5d8c", cover: 0.4 },
  lluvia: { high: "#71828e", low: "#a3b1ba", haze: "#b7c3ca", cover: 0.86 },
  nieve: { high: "#7fb4d8", low: "#cfe6f2", haze: "#eef5f8", cover: 0.62 },
};

export function createCine(scene) {
  const camera = new THREE.PerspectiveCamera(30, 1, 0.6, 420);
  const tones = Object.fromEntries(["high", "low", "haze", "sunColor"].map((name) => [name, { value: new THREE.Color() }]));
  const uniforms = { ...tones, sunDir: { value: new THREE.Vector3() }, time: { value: 0 }, night: { value: 0 }, moonDir: { value: MOON_SPOT.clone() }, cover: { value: 0.5 } };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(200, 48, 24),
    new THREE.ShaderMaterial({ vertexShader: SKY_VERTEX, fragmentShader: SKY_FRAGMENT, uniforms, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false }),
  );
  dome.frustumCulled = false;
  dome.renderOrder = -10;
  dome.visible = false;
  scene.add(dome);
  const target = new THREE.Vector3();
  let shot = null;
  let clear = null;

  return {
    camera,
    get shot() {
      return shot;
    },
    open({ eye, at, fov = 30, focus = null, blur = 1, mood = "dia", haze = [38, 210], cover, near = 0.6, moonAhead = false }) {
      const look = MOODS[mood] || MOODS.dia;
      for (const name of ["high", "low", "haze"]) uniforms[name].value.set(look[name]);
      uniforms.cover.value = cover ?? look.cover;
      uniforms.night.value = mood === "noche" ? 1 : 0;
      const toward = Math.atan2(at[0] - eye[0], at[2] - eye[2]) + 0.17;
      if (moonAhead) uniforms.moonDir.value.set(Math.sin(toward), 0.21, Math.cos(toward)).normalize();
      else uniforms.moonDir.value.copy(MOON_SPOT);
      target.set(...at);
      camera.position.set(...eye);
      camera.fov = fov;
      camera.near = near;
      camera.lookAt(target);
      shot = { focus: focus ?? camera.position.distanceTo(target), blur };
      clear ??= { near: scene.fog.near, far: scene.fog.far, color: scene.fog.color.clone() };
      scene.fog.near = haze[0];
      scene.fog.far = haze[1];
      scene.fog.color.set(look.haze);
      dome.visible = true;
    },
    aim(sun, aspect, time) {
      uniforms.sunDir.value.copy(sun.position).sub(sun.target.position).normalize();
      uniforms.sunColor.value.copy(sun.color);
      uniforms.time.value = time;
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    },
    close() {
      shot = null;
      dome.visible = false;
      if (!clear) return;
      scene.fog.near = clear.near;
      scene.fog.far = clear.far;
      scene.fog.color.copy(clear.color);
      clear = null;
    },
  };
}
