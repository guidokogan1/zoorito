import { sinkDown, waveDelays } from "./arrivals.js";

const FALL = 0.26;
const SPREAD = 0.16;
const BURIED = 0.12;
const CLEAR = 0.05;

const instanced = (mesh) => [mesh.instanceMatrix, mesh.instanceColor, ...Object.values(mesh.geometry.attributes).filter((attribute) => attribute.isInstancedBufferAttribute)].filter(Boolean);

function sunk(matrix, grown, deep, shrinks) {
  const posed = matrix.slice();
  const size = Math.max(0.001, grown);
  for (let i = 0; i < 11; i++) if (shrinks || i < 4 || i > 7) posed[i] *= size;
  posed[13] -= (1 - grown) * deep;
  return posed;
}

export function createFarewells({ fall = FALL, spread = SPREAD } = {}) {
  let leaving = [];
  let clock = 0;
  const shown = new Map();

  function pose(ghost, slot) {
    const grown = clock < ghost.from ? 1 : sinkDown((clock - ghost.from) / fall);
    ghost.mesh.instanceMatrix.array.set(sunk(ghost.matrix, grown, ghost.deep, ghost.shrinks), slot * 16);
    ghost.mesh.instanceMatrix.needsUpdate = true;
  }

  function lay(mesh, own = mesh.count - (shown.get(mesh) || 0)) {
    const room = mesh.instanceMatrix.count - own;
    const mine = leaving.filter((ghost) => ghost.mesh === mesh).slice(0, room);
    mine.forEach((ghost, i) => {
      for (const { attribute, values } of ghost.copies) {
        attribute.array.set(values, (own + i) * attribute.itemSize);
        attribute.needsUpdate = true;
      }
      pose(ghost, own + i);
    });
    mesh.count = own + mine.length;
    shown.set(mesh, mine.length);
  }

  return {
    take(mesh, owners, leaves, { half = 0, shrinks = false } = {}) {
      const own = mesh.count - (shown.get(mesh) || 0);
      for (let i = 0; i < own; i++) {
        const key = owners[i];
        if (!leaves(key)) continue;
        const matrix = mesh.instanceMatrix.array.slice(i * 16, i * 16 + 16);
        const copies = instanced(mesh)
          .filter((attribute) => attribute !== mesh.instanceMatrix)
          .map((attribute) => ({ attribute, values: attribute.array.slice(i * attribute.itemSize, (i + 1) * attribute.itemSize) }));
        const top = matrix[13] + half * Math.hypot(matrix[4], matrix[5], matrix[6]);
        leaving.push({ mesh, key, matrix, copies, shrinks, deep: Math.max(BURIED, top + CLEAR), from: null, spot: [matrix[12], matrix[14]] });
      }
    },
    depart(origin) {
      const fresh = leaving.filter((ghost) => ghost.from === null);
      if (!fresh.length) return;
      const delays = waveDelays(fresh.map((ghost) => ghost.spot), origin || fresh[0].spot, spread);
      fresh.forEach((ghost, i) => (ghost.from = clock + delays[i]));
    },
    welcome(isBack) {
      leaving = leaving.filter((ghost) => !isBack(ghost.key));
    },
    place(meshes) {
      for (const mesh of meshes) lay(mesh, mesh.count);
    },
    step(dt) {
      if (!leaving.length) return;
      clock += dt;
      const touched = new Set(leaving.map((ghost) => ghost.mesh));
      const left = leaving.filter((ghost) => clock < ghost.from + fall);
      const finished = left.length < leaving.length;
      leaving = left;
      for (const mesh of touched) {
        if (finished) {
          lay(mesh);
          continue;
        }
        const own = mesh.count - shown.get(mesh);
        leaving.filter((ghost) => ghost.mesh === mesh).slice(0, shown.get(mesh)).forEach((ghost, i) => pose(ghost, own + i));
      }
    },
    clear() {
      leaving = [];
      for (const mesh of shown.keys()) lay(mesh);
    },
    get busy() {
      return leaving.length > 0;
    },
  };
}
