import * as THREE from "three";

export const SITES = {
  school: { x: -14.5, z: 4.4, w: 7, d: 5 },
  crew: { x: 14.5, z: 4.4, w: 7, d: 5 },
  train: { x: 26, z: 4.4, w: 15, d: 5 },
};
export const FRONT_YARD = { x: 36, z: 13 };
const sides = [-1, 1];
const RAIL = 6.6;

export const bigWorks = ({ cached, roof, rod, pawSign, bark, timber, cream, metal }) => {
  const window = (m, x, y, z, w = 0.9, h = 0.9) => {
    m.block(timber, x, y, z, w + 0.16, h + 0.16, 0.06);
    m.block("#8fc3d0", x, y, z + 0.03, w, h, 0.04);
    m.block(cream, x, y, z + 0.06, 0.06, h, 0.02);
    m.block(cream, x, y, z + 0.06, w, 0.06, 0.02);
  };
  const footing = (m, w, d) => {
    m.block("#b9ad99", 0, 0.12, 0, w, 0.24, d);
    m.block("#cfc4b0", 0, 0.27, 0, w - 0.3, 0.06, d - 0.3);
  };
  const frame = (m, w, d, high) => {
    for (const x of [-w / 2, 0, w / 2]) for (const s of sides) m.pole(timber, x, high / 2 + 0.3, (s * d) / 2, 0.08, high, 0.08);
  };
  const scaffold = (m, w, d, high) => {
    for (const x of [-w / 2, 0, w / 2]) m.pole("#d9a441", x, high / 2, d / 2 + 0.55, 0.05, high, 0.05);
    for (const y of [high * 0.45, high * 0.9]) m.block(timber, 0, y, d / 2 + 0.55, w + 0.3, 0.07, 0.42);
    rod(m, "#d9a441", [-w / 2, 0.1, d / 2 + 0.55], [0, high * 0.9, d / 2 + 0.55], 0.035);
    rod(m, "#d9a441", [0, 0.1, d / 2 + 0.55], [w / 2, high * 0.9, d / 2 + 0.55], 0.035);
    for (let i = 0; i < 4; i++) m.block(i % 2 ? "#c98a4a" : "#b5793f", w / 2 + 0.9, 0.1 + i * 0.12, 0.3, 1.3 - i * 0.1, 0.11, 0.6);
    for (const s of sides) {
      m.add(new THREE.ConeGeometry(0.16, 0.44, 8), "#f08a3c", s * (w / 2 + 0.4), 0.22, d / 2 + 0.9);
      m.pole(cream, s * (w / 2 + 0.4), 0.24, d / 2 + 0.9, 0.105, 0.07, 0.105);
    }
  };

  const bus = (m, x, z) => {
    const yellow = "#f2b632";
    m.block(yellow, x, 0.86, z, 2.5, 0.92, 1.05);
    m.block(yellow, x + 1.45, 0.66, z, 0.5, 0.5, 0.98);
    m.block(cream, x - 0.05, 1.35, z, 2.4, 0.1, 1.08);
    m.block("#3d3a40", x, 0.72, z, 2.52, 0.06, 1.07);
    for (let i = 0; i < 4; i++) m.block("#8fc3d0", x - 0.92 + i * 0.58, 1.06, z, 0.42, 0.34, 1.08);
    m.block("#8fc3d0", x + 1.24, 1.06, z, 0.03, 0.36, 0.86);
    for (const a of [-0.8, 0.95]) for (const s of sides) {
      m.pole("#3d3a40", x + a, 0.28, z + s * 0.5, 0.28, 0.16, 0.28, Math.PI / 2);
      m.pole(cream, x + a, 0.28, z + s * 0.56, 0.11, 0.08, 0.11, Math.PI / 2);
    }
    for (const s of sides) m.oval("#fff3c4", x + 1.71, 0.66, z + s * 0.32, 0.04, 0.09, 0.09);
  };

  const parts = {
    school: [
      (m) => {
        footing(m, 6.4, 3.8);
        m.block("#d9c7a4", 0, 0.05, 2.7, 1.5, 0.08, 1.8);
      },
      (m) => {
        frame(m, 5.6, 3, 2.3);
        m.block("#f7efdc", 0, 1.45, 0, 5.6, 2.3, 3);
        m.block("#c8553d", 0, 0.5, 0, 5.68, 0.42, 3.08);
        for (const x of [-2, -1, 1, 2].map((i) => i * 0.98)) window(m, x, 1.6, 1.52, 0.62, 0.86);
        m.block("#8a4b32", 0, 1.06, 1.53, 1, 1.55, 0.08);
        m.oval("#f2c14b", 0.34, 1.05, 1.6, 0.05, 0.05, 0.05);
      },
      (m) => {
        roof(m, "#c8553d", 0, 2.6, 0, 6.2, 3.7, 1.3);
        m.block("#f7efdc", 0, 4.05, 0, 1, 1, 1);
        for (const s of sides) m.block("#8a4b32", 0, 4.05, s * 0.5, 0.5, 0.6, 0.04);
        m.oval("#f2c14b", 0, 4.05, 0.56, 0.16, 0.19, 0.12);
        m.add(new THREE.ConeGeometry(0.85, 0.8, 4), "#c8553d", 0, 4.94, 0, 1, 1, 1, 0, Math.PI / 4, 0);
        m.pole(bark, 0, 5.7, 0, 0.035, 0.9, 0.035);
        m.block("#4aa3b8", 0.34, 5.95, 0, 0.62, 0.36, 0.03);
        for (const x of [-1.8, 1.8]) {
          m.block("#8a5a36", x, 0.42, 1.78, 1.5, 0.2, 0.3);
          for (let i = 0; i < 5; i++) m.oval(["#ef6a54", "#ffd45c", "#ef8fb0"][i % 3], x - 0.56 + i * 0.28, 0.62, 1.8, 0.11, 0.1, 0.11);
        }
        bus(m, -1.7, 3.5);
      },
    ],
    crew: [
      (m) => {
        footing(m, 6.4, 3.8);
        m.block("#d9c7a4", 0, 0.05, 2.6, 2.4, 0.08, 1.6);
      },
      (m) => {
        frame(m, 5.6, 3, 2.3);
        m.block("#e7e2c4", 0, 1.45, 0, 5.6, 2.3, 3);
        m.block("#5f8f5a", 0, 0.5, 0, 5.68, 0.42, 3.08);
        m.block("#5a4632", 0, 1.22, 1.53, 1.9, 1.86, 0.08);
        for (const s of sides) {
          m.block("#a9713f", s * 1.42, 1.2, 1.6, 0.9, 1.8, 0.07);
          rod(m, cream, [s * 1.42 - 0.38, 0.38, 1.65], [s * 1.42 + 0.38, 2.02, 1.65], 0.045);
          rod(m, cream, [s * 1.42 + 0.38, 0.38, 1.65], [s * 1.42 - 0.38, 2.02, 1.65], 0.045);
          window(m, s * 2.32, 1.62, 1.52, 0.5, 0.7);
        }
      },
      (m) => {
        roof(m, "#3f7048", 0, 2.6, 0, 6.2, 3.7, 1.3);
        m.pole(bark, 0, 4.4, 0, 0.06, 0.9, 0.06);
        pawSign(m, 5.1, 0);
        for (const [x, y] of [[-2.5, 0.42], [-1.95, 0.42], [-2.22, 0.94]]) {
          m.pole("#e2c15a", x, y, 2.3, 0.27, 0.52, 0.27, Math.PI / 2);
          m.pole("#c9a240", x, y, 2.57, 0.2, 0.02, 0.2, Math.PI / 2);
        }
        m.block("#5f8f5a", 2.35, 0.55, 2.4, 1.3, 0.36, 0.8);
        for (let i = 0; i < 6; i++) m.oval(i % 2 ? "#f08a3c" : "#8cc04a", 1.9 + (i % 3) * 0.44, 0.78, 2.25 + Math.floor(i / 3) * 0.3, 0.2, 0.14, 0.16);
        m.pole("#3d3a40", 2.75, 0.26, 2.85, 0.26, 0.09, 0.26, Math.PI / 2);
        rod(m, timber, [1.72, 0.55, 2.4], [1, 0.9, 2.4], 0.04);
        rod(m, timber, [3.05, 0.25, 1.75], [2.9, 1.9, 1.62], 0.035);
        m.block(metal, 3.06, 0.28, 1.78, 0.34, 0.34, 0.05);
      },
    ],
    train: [
      (m) => {
        m.block("#b9ad99", 0, 0.06, 1.4, RAIL * 2 + 1, 0.12, 2);
        for (let i = 0; i < 22; i++) m.block("#7a5232", -RAIL + (i * RAIL * 2) / 21, 0.14, 1.4, 0.26, 0.08, 1.6);
        for (const s of sides) m.block(metal, 0, 0.23, 1.4 + s * 0.52, RAIL * 2 + 0.6, 0.12, 0.09);
      },
      (m) => {
        m.block("#cdb898", -1, 0.3, -0.95, 8, 0.6, 2);
        m.block("#e9dcc0", -1, 0.62, -0.95, 7.9, 0.05, 1.9);
        m.block("#f7efdc", -2.6, 1.65, -1.2, 3.2, 2, 1.3);
        window(m, -3.4, 1.8, -0.54, 0.6, 0.8);
        window(m, -1.8, 1.8, -0.54, 0.6, 0.8);
        m.block("#2f7f86", -2.6, 1.4, -0.52, 0.74, 1.5, 0.08);
        for (const x of [0, 2.6]) for (const s of sides) m.pole("#fffaf0", x, 1.75, -0.95 + s * 0.7, 0.07, 2.25, 0.07);
      },
      (m) => {
        roof(m, "#2f7f86", -1, 2.7, -0.95, 8.2, 2.5, 0.9);
        m.block(timber, 1.3, 0.98, -1.3, 1.7, 0.08, 0.5);
        for (const s of sides) m.block(bark, 1.3 + s * 0.65, 0.8, -1.3, 0.08, 0.34, 0.42);
        m.pole("#fffaf0", 1.3, 2.5, -0.1, 0.3, 0.08, 0.3, Math.PI / 2);
        for (const s of sides) m.pole("#7a5232", s * (RAIL + 0.3), 0.5, 1.4, 0.13, 1.1, 0.13, 0, 0, Math.PI / 2);
      },
    ],
  };

  const wheel = (m, x, r) => {
    for (const s of sides) {
      m.pole("#3d3a40", x, r, s * 0.52, r, 0.12, r, Math.PI / 2);
      m.pole("#f2c14b", x, r, s * 0.6, r * 0.4, 0.05, r * 0.4, Math.PI / 2);
    }
  };
  const train = () =>
    cached("work-train", (m) => {
      m.block("#8e2f22", 2.6, 0.5, 0, 2.3, 0.22, 1);
      m.pole("#c8553d", 2.95, 1.02, 0, 0.44, 1.5, 0.44, 0, 0, Math.PI / 2);
      m.pole("#f2c14b", 3.72, 1.02, 0, 0.46, 0.08, 0.46, 0, 0, Math.PI / 2);
      m.block("#c8553d", 1.85, 1.18, 0, 0.9, 1.3, 1.02);
      m.block("#8fc3d0", 1.85, 1.5, 0, 0.56, 0.44, 1.06);
      m.block("#2f7f86", 1.85, 1.88, 0, 1.16, 0.12, 1.24);
      m.add(new THREE.CylinderGeometry(0.2, 0.12, 0.56, 10), "#3d3a40", 3.4, 1.66, 0);
      m.oval("#f2c14b", 2.72, 1.52, 0, 0.16, 0.16, 0.16);
      for (const x of [1.8, 2.6, 3.4]) wheel(m, x, 0.3);
      for (const [x, color] of [[0, "#4aa3b8"], [-2.3, "#f2b632"]]) {
        m.block("#3d3a40", x + 1.16, 0.42, 0, 0.5, 0.08, 0.12);
        m.block(color, x, 0.66, 0, 1.9, 0.5, 1);
        m.block(cream, x, 0.94, 0, 1.96, 0.07, 1.06);
        for (const a of sides) for (const s of sides) m.pole("#fffaf0", x + a * 0.86, 1.4, s * 0.44, 0.035, 0.95, 0.035);
        m.block(color, x, 1.9, 0, 2.06, 0.1, 1.2);
        for (const a of [-0.45, 0.4]) {
          m.pole(a > 0 ? "#ef8fb0" : "#8cc04a", x + a, 1.08, 0, 0.17, 0.42, 0.17);
          m.oval("#f1c8a5", x + a, 1.42, 0, 0.16, 0.17, 0.16);
          m.oval(a > 0 ? "#8a3a1e" : "#3d2a20", x + a - 0.03, 1.5, 0, 0.17, 0.13, 0.17);
        }
        for (const a of [-0.6, 0.6]) wheel(m, x + a, 0.24);
      }
    });

  return {
    build(id, paid, building) {
      const { w, d } = SITES[id];
      const site = new THREE.Group();
      site.add(cached("work-" + id + "-" + paid + (building ? "-busy" : ""), (m) => {
        parts[id].slice(0, paid).forEach((draw) => draw(m));
        if (building) scaffold(m, id === "train" ? 8 : w - 0.8, id === "train" ? 4.8 : d - 1.2, 1 + paid * 0.9);
      }));
      if (id === "train" && paid === parts.train.length && !building) {
        const cars = train();
        cars.position.set(0, 0.26, 1.4);
        site.add(cars);
        site.userData.tick = (time) => {
          cars.position.x = Math.sin(time * 0.35) * (RAIL - 3.9);
        };
      }
      return site;
    },
  };
};
