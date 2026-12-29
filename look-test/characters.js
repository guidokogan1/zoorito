import * as THREE from "three";
import { FACE, FORMS } from "./people.js";

const LOOKS = {
  rosa: { skin: "#f1c8a5", hair: "#e6e1d8", style: "bun", shirt: "#b8608f", glasses: "#5a3a1e", scarf: "#efe8da" },
  tomas: { skin: "#d9a27a", hair: "#3a2516", style: "short", shirt: "#4f86a8", glasses: "#2b2932", scarf: "#e3b347" },
  samir: { skin: "#a86b45", hair: "#1a1a1a", style: "tuck", shirt: "#efe8da", turban: "#d96c4a", beard: "#1f1712" },
  amara: { skin: "#6e4429", hair: "#1a1a1a", style: "bun", shirt: "#8a8a4a", hat: "sunhat", tint: "#cdb27a" },
  beto: { skin: "#c58c62", hair: "#6b6f78", style: "short", shirt: "#33435c", hat: "visor", tint: "#f3ede0", beard: "#8b8d92" },
  lina: { skin: "#f6d9bf", hair: "#8a3a1e", style: "long", shirt: "#e3b347", glasses: "#33435c" },
  ramona: { skin: "#a86b45", hair: "#2b1d14", style: "long", shirt: "#6aa35a", hat: "sunhat", tint: "#7a5a3a", scarf: "#c94f5f" },
  nils: { skin: "#f6d9bf", hair: "#e1c27a", style: "short", shirt: "#5b5a9a", beanie: "#c94f5f", beard: "#d6b368", scarf: "#efe8da" },
  iara: { skin: "#c58c62", hair: "#1a1a1a", style: "long", shirt: "#3f8f86", band: "#ffc93c" },
  clara: { skin: "#d9a27a", hair: "#a8742e", style: "bun", shirt: "#c94f5f", scarf: "#f8f1dd" },
  fermin: { skin: "#f1c8a5", hair: "#f1ede4", style: "short", shirt: "#33435c", beanie: "#2f7fb8", beard: "#f1ede4" },
  luz: { skin: "#6e4429", hair: "#2b1d14", style: "long", shirt: "#e89a5c", hat: "visor", tint: "#33435c" },
  inti: { skin: "#a86b45", hair: "#1a1a1a", style: "tuck", shirt: "#8d4435", beanie: "#e3b347", scarf: "#3fb3c9" },
  aurora: { skin: "#d9a27a", hair: "#4a2a1c", style: "bun", shirt: "#3f7d63", glasses: "#8a5a36", scarf: "#f3ead6" },
};

const HEAD = [
  [0, 0.02, 0, 0.3, 0.315, 0.3], [0, -0.085, 0.022, 0.262, 0.222, 0.262], [0, -0.03, 0.305, 0.04, 0.043, 0.05],
  [0.298, -0.02, -0.01, 0.045, 0.075, 0.055], [-0.298, -0.02, -0.01, 0.045, 0.075, 0.055],
];

export const CHARACTERS = Object.keys(LOOKS);

export function buildCharacter(id) {
  const look = LOOKS[id];
  const root = new THREE.Group();
  const head = new THREE.Group();
  const paint = (hex, roughness = 0.82) => new THREE.MeshStandardMaterial({ color: hex, roughness });
  const add = (form, hex, parent = head, roughness) => {
    const mesh = new THREE.Mesh(form, paint(hex, roughness));
    parent.add(mesh);
    return mesh;
  };
  head.position.y = 1.28;
  root.add(head);
  add(FORMS.torso, look.shirt, root).position.y = 0.5;
  for (const [x, y, z, w, h, d] of HEAD) {
    const mass = add(new THREE.SphereGeometry(1, 40, 28), look.skin);
    mass.scale.set(w, h, d);
    mass.position.set(x, y, z);
  }
  add(new THREE.CylinderGeometry(0.115, 0.125, 0.3, 20), look.skin).position.set(0, -0.32, 0);
  add(FACE.eyes, "#2a1a18", head, 0.25);
  add(FACE.smile, "#9c4a3c");
  add(FORMS[look.hat || look.beanie ? "tuck" : look.style], look.hair).position.y = 0.02;
  for (const side of [-1, 1]) {
    const arm = add(FORMS.upper, look.shirt, root);
    arm.position.set(side * 0.318, 0.86, 0.02);
    arm.rotation.z = side * 0.13;
    const cheek = add(new THREE.SphereGeometry(1, 12, 8), "#e8836f");
    cheek.scale.set(0.05, 0.03, 0.012);
    cheek.position.set(side * 0.175, -0.055, 0.243);
    cheek.rotation.y = side * 0.6;
    cheek.material.transparent = true;
    cheek.material.opacity = 0.4;
    const glint = add(new THREE.SphereGeometry(0.012, 10, 8), "#ffffff");
    glint.position.set(side * 0.112 + 0.012, 0.05, 0.303);
    glint.material.emissive.set("#ffffff");
    if (look.glasses) {
      const rim = add(new THREE.TorusGeometry(0.078, 0.013, 8, 24), look.glasses);
      rim.position.set(side * 0.112, 0.03, 0.315);
      rim.rotation.y = side * 0.22;
    }
  }
  if (look.glasses) add(new THREE.CylinderGeometry(0.011, 0.011, 0.07, 6).rotateZ(Math.PI / 2), look.glasses).position.set(0, 0.04, 0.33);
  if (look.hat) add(FORMS[look.hat], look.tint).position.y = 0.05;
  if (look.beanie || look.turban) {
    const tone = look.beanie || look.turban;
    add(new THREE.SphereGeometry(0.352, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.44), tone).rotation.x = -0.16;
    const rim = add(new THREE.TorusGeometry(0.322, 0.052, 10, 28).rotateX(Math.PI / 2 - 0.16), tone);
    rim.position.y = 0.14;
    if (look.beanie) add(new THREE.SphereGeometry(0.085, 14, 10), "#f8f1dd").position.set(0, 0.39, -0.05);
  }
  if (look.band) add(new THREE.TorusGeometry(0.335, 0.026, 8, 28).rotateX(Math.PI / 2 - 0.42), look.band).position.set(0, 0.17, 0.0);
  if (look.beard) {
    const beard = add(new THREE.SphereGeometry(1, 20, 14, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), look.beard);
    beard.scale.set(0.245, 0.24, 0.225);
    beard.position.set(0, -0.115, 0.075);
    beard.scale.multiplyScalar(1.1);
    const lip = add(new THREE.SphereGeometry(1, 12, 8), look.beard);
    lip.scale.set(0.095, 0.026, 0.03);
    lip.position.set(0, -0.088, 0.275);
  }
  if (look.scarf) add(new THREE.TorusGeometry(0.17, 0.062, 10, 24).rotateX(Math.PI / 2), look.scarf, root).position.set(0, 0.97, 0.02);
  root.rotation.y = 0.32;
  head.rotation.z = -0.05;
  return root;
}
