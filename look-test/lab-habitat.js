import * as THREE from 'three';
import {props} from './habitat.js';
import {activities} from './activities.js';

const colors = {agua:0x499db0, barro:0x836340, arena:0xdab676, roca:0x999786,
  pista:0xa4ae66, pasto:0x78a350, claro:0x85a75c, árbol:0x80a45a, juguete:0xc6a774};

// A small stage in units of one adult body length, rotated with the animal by the viewer.
export function labHabitat() {
  const group = new THREE.Group();
  const surface = new THREE.Mesh(new THREE.CylinderGeometry(1,1,.045,32),
    new THREE.MeshLambertMaterial());
  surface.scale.set(1.18,1,.54);
  surface.position.y = -.024;
  surface.receiveShadow = true;
  let toy;
  function place(kind, height, x, z) {
    const object = props[kind]();
    const bounds = new THREE.Box3().setFromObject(object);
    object.scale.setScalar(height / (bounds.max.y - bounds.min.y));
    object.position.set(x,0,z);
    group.add(object);
    return object;
  }
  function show(species, length, height, origin) {
    const [feature] = activities[species];
    group.clear(); // Props are instances of the habitat's shared meshes.
    group.visible = true;
    group.add(surface);
    group.scale.setScalar(length);
    surface.material.color.setHex(colors[feature]);
    toy = null;
    if (feature === 'árbol' || feature === 'claro') place('arbol',height/length*1.1,origin+.48,-.16);
    if (feature === 'roca') {
      place('piedra',.14,-.48,-.27);
      place('piedra',.09,.44,-.18);
    }
    if (feature === 'barro') place('barro',.045,origin+.28,0);
    if (feature === 'juguete') toy = place('juguete',.19,origin+.55,0);
    if (feature === 'pasto') place('arbusto',.13,origin+.45,-.12);
    if (feature === 'pista') {
      place('piedra',.07,-.85,-.34);
      place('piedra',.07,.85,-.34);
    }
    if (toy) toy.userData.restX = toy.position.x;
  }
  function pushToy(amount) {
    if (!toy) return;
    toy.position.x = toy.userData.restX + amount*.1;
    toy.rotation.z = -amount*.4;
  }
  group.visible = false;
  return {group,show,pushToy};
}

// A short loop: travel around the patch, pause to interact, then set out again.
export function sampleActivity(species, time) {
  const [feature,act] = activities[species];
  const continuous = feature==='pista' || feature==='agua';
  const rest = continuous ? 0 : 3.8;
  const travel = feature==='pista' ? 3.2 : 5.6;
  const phase = time % (rest + travel);
  const interacting = phase < rest;
  const angle = Math.max(0,phase-rest) / travel * 2*Math.PI;
  const radius = continuous ? .52 : .30;
  const x = continuous ? radius*Math.sin(angle) : radius*(Math.cos(angle)-1);
  const z = continuous ? .17*Math.cos(angle) : .16*Math.sin(angle);
  const heading = continuous ? Math.atan2(.17*Math.sin(angle),radius*Math.cos(angle))
    : Math.atan2(-.16*Math.cos(angle),-radius*Math.sin(angle));
  // Turn toward the object on arrival, and back onto the route before departure.
  const restTurn = Math.max(0,1-Math.min(phase,rest-phase)/.45);
  return {x,z,heading:interacting ? -Math.PI/2*restTurn : heading,
    action: interacting || continuous ? act : 'Walk', interacting,
    depth: feature==='agua' ? -.36+.035*Math.sin(time*2) : 0,
    push: interacting && feature==='juguete' ? Math.max(0,Math.sin(phase*4)) : 0};
}
