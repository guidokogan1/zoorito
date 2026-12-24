import * as THREE from "three";

const rgb = new THREE.Color();
export const tone = (hex) => {
  if (Array.isArray(hex)) return hex;
  rgb.set(hex);
  return [rgb.r, rgb.g, rgb.b];
};
export const blend = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
export const step = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};
const PAIRED = ["+", "-"];
const FAR = 1e9;

export class Clay {
  constructor({ grain = 1, cell = 0.036, ao = 0.09, skinReach = 0.09 } = {}) {
    this.grain = grain;
    this.cell = cell;
    this.ao = ao;
    this.skinReach = skinReach;
    this.masses = [];
    this.bones = [];
    this.byName = new Map();
    this.zones = [];
    this.crisp = 0.006;
    this.relief = null;
    this.sockets = [];
    this.paint = null;
    this.position = [];
    this.normal = [];
    this.color = [];
    this.pelt = [];
    this.skinIndex = [];
    this.skinWeight = [];
    this.index = [];
  }
  bone(name, parent, x, y, z = 0, paired = false) {
    for (const side of paired ? PAIRED : [""]) {
      const s = side === "-" ? -1 : 1;
      const up = parent && (this.byName.has(parent) ? parent : parent + side);
      this.byName.set(name + side, this.bones.length);
      this.bones.push({ name: name + side, parent: parent ? this.byName.get(up) : -1, at: [x, y, z * s] });
    }
    return this;
  }
  boneIndex(name, z) {
    return this.byName.get(name) ?? this.byName.get(name + (z < 0 ? "-" : "+"));
  }
  tube(bone, points, { k = 0.05, color = null, fur = 1, gloss = 0, ring = false } = {}) {
    for (let i = 0; i < points.length - 1; i++) {
      const [ax, ay, az, ah, aw = ah] = points[i],
        [bx, by, bz, bh, bw = bh] = points[i + 1];
      const dx = bx - ax,
        dy = by - ay,
        dz = bz - az;
      this.masses.push({
        bone, k, color: color && tone(color), fur, gloss, ring, tube: true, ax, ay, az, dx, dy, dz, ah, aw, dh: bh - ah, dw: bw - aw,
        inv: 1 / Math.max(1e-9, dx * dx + dy * dy + dz * dz),
        cx: ax + dx / 2, cy: ay + dy / 2, cz: az + dz / 2,
        reach: Math.hypot(dx, dy, dz) / 2 + Math.max(ah, aw, bh, bw), least: Math.min(ah, aw, bh, bw),
      });
    }
    return this;
  }
  blob(bone, [cx, cy, cz], [rx, ry, rz], { k = 0.05, color = null, roll = 0, yaw = 0, fur = 1, gloss = 0, cut = false } = {}) {
    this.masses.push({
      bone, k, color: color && tone(color), fur, gloss, cut, cx, cy, cz, rx, ry, rz,
      cr: Math.cos(roll), sr: Math.sin(roll), cw: Math.cos(yaw), sw: Math.sin(yaw), least: Math.min(rx, ry, rz), reach: Math.max(rx, ry, rz),
    });
    return this;
  }
  mass(m, x, y, z) {
    if (m.tube) {
      const px = x - m.ax,
        py = y - m.ay,
        pz = z - m.az;
      const t = Math.min(1, Math.max(0, (px * m.dx + py * m.dy + pz * m.dz) * m.inv));
      const qx = px - m.dx * t,
        qy = py - m.dy * t,
        qz = pz - m.dz * t,
        h = m.ah + m.dh * t,
        w = m.aw + m.dw * t;
      return (Math.sqrt((qx * qx + qy * qy) / (h * h) + (qz * qz) / (w * w)) - 1) * Math.min(h, w);
    }
    let px = x - m.cx,
      py = y - m.cy,
      pz = z - m.cz;
    const ux = px * m.cw + pz * m.sw;
    pz = pz * m.cw - px * m.sw;
    px = ux * m.cr + py * m.sr;
    py = py * m.cr - ux * m.sr;
    return (Math.sqrt((px * px) / (m.rx * m.rx) + (py * py) / (m.ry * m.ry) + (pz * pz) / (m.rz * m.rz)) - 1) * m.least;
  }
  field(x, y, z) {
    z = Math.abs(z);
    let d = FAR,
      off = FAR;
    for (const m of this.masses) {
      const ex = x - m.cx,
        ey = y - m.cy,
        ez = z - m.cz;
      const span = Math.max(m.reach + m.k + Math.max(0, Math.min(d, 0.3)), m.reach * (1 + (m.k + Math.max(0, Math.min(d, 0.04))) / m.least)),
        square = ex * ex + ey * ey + ez * ez;
      if (square > span * span) {
        if (d > 0.3) off = Math.min(off, square - m.reach * m.reach);
        continue;
      }
      const e = this.mass(m, x, y, z);
      if (m.cut) {
        const h = Math.max(0, m.k - Math.abs(d + e)) / m.k;
        d = Math.max(d, -e) + h * h * m.k * 0.25;
        continue;
      }
      const h = Math.max(0, m.k - Math.abs(d - e)) / m.k;
      d = Math.min(d, e) - h * h * m.k * 0.25;
    }
    if (d === FAR) return Math.max(0.3, Math.sqrt(Math.max(0, off)) * 0.5);
    const shaped = this.relief && d < 0.06 ? d + this.relief(x, y, z) * (d > 0 ? 1 - d / 0.06 : 1) : d;
    return shaped > 0.1 || !this.sockets.length ? shaped : shaped + this.hollow(x, y, z);
  }
  hollow(x, y, z) {
    let deep = 0;
    for (const [sx, sy, sz, r] of this.sockets) {
      const away = ((x - sx) ** 2 + (y - sy) ** 2 + (z - sz) ** 2) / (r * r);
      if (away < 16) deep += r * 0.42 * Math.exp(-away * 0.3) * (1 - away / 16);
    }
    return deep;
  }
  slope(x, y, z, e = 0.004) {
    const nx = this.field(x + e, y, z) - this.field(x - e, y, z),
      ny = this.field(x, y + e, z) - this.field(x, y - e, z),
      nz = this.field(x, y, z + e) - this.field(x, y, z - e);
    const l = Math.hypot(nx, ny, nz) || 1;
    return [nx / l, ny / l, nz / l, l / (2 * e)];
  }
  settle(x, y, z, rounds = 3) {
    for (let i = 0; i < rounds; i++) {
      const d = this.field(x, y, z);
      if (Math.abs(d) < 0.0004) break;
      const [nx, ny, nz, l] = this.slope(x, y, z);
      const go = Math.max(-this.cell, Math.min(this.cell, d / Math.max(0.35, l)));
      x -= nx * go;
      y -= ny * go;
      z -= nz * go;
    }
    return [x, y, z];
  }
  cast(x, y, z, dx, dy, dz, from = 0.7) {
    const l = Math.hypot(dx, dy, dz);
    dx /= l;
    dy /= l;
    dz /= l;
    let t = from;
    for (let i = 0; i < 60; i++) {
      const d = this.field(x + dx * t, y + dy * t, z + dz * t);
      if (Math.abs(d) < 0.0006) break;
      t -= d * 0.8;
      if (t < -0.2) break;
    }
    const p = [x + dx * t, y + dy * t, z + dz * t];
    return { at: p, normal: this.slope(...p) };
  }
  bindings(x, y, z) {
    const near = [];
    let least = FAR;
    const w = Math.abs(z);
    for (const m of this.masses) {
      if (m.cut) continue;
      const d = this.mass(m, x, y, w);
      if (d < least) least = d;
      near.push(d, m);
    }
    const soft = this.crispAt ? this.crispAt(x, y, w) : this.crisp;
    const weights = new Map(),
      mixTone = [0, 0, 0];
    let total = 0,
      fur = 0,
      gloss = 0,
      ring = 0;
    for (let i = 0; i < near.length; i += 2) {
      const gap = near[i] - least,
        m = near[i + 1];
      const hold = 1 - gap / this.skinReach;
      if (hold > 0) {
        const id = this.boneIndex(m.bone, z);
        weights.set(id, (weights.get(id) || 0) + hold * hold * hold);
      }
      const share = Math.exp(-gap / soft);
      if (share > 0.004) {
        const c = m.color || this.base;
        mixTone[0] += c[0] * share;
        mixTone[1] += c[1] * share;
        mixTone[2] += c[2] * share;
        fur += m.fur * share;
        gloss += m.gloss * share;
        if (m.ring) ring += share;
        total += share;
      }
    }
    const top = [...weights].sort((a, b) => b[1] - a[1]).slice(0, 4);
    const sum = top.reduce((s, [, v]) => s + v, 0) || 1;
    return {
      ids: [0, 1, 2, 3].map((i) => top[i]?.[0] ?? 0),
      weights: [0, 1, 2, 3].map((i) => (top[i]?.[1] ?? 0) / sum),
      color: mixTone.map((v) => v / total),
      fur: fur / total,
      gloss: gloss / total,
      ring: ring / total,
    };
  }
  coat(p, n) {
    const b = this.bindings(...p);
    return (this.paint && this.paint(p, n, b.color, b)) || b.color;
  }
  vertex(p, n, color, fur, gloss, ids, weights) {
    this.position.push(...p);
    this.normal.push(n[0], n[1], n[2]);
    this.color.push(...color);
    this.pelt.push(fur, gloss);
    this.skinIndex.push(...ids);
    this.skinWeight.push(...weights);
    return this.position.length / 3 - 1;
  }
  model(base) {
    this.base = tone(base);
    const lo = [FAR, FAR],
      hi = [-FAR, -FAR];
    let deep = 0;
    for (const m of this.masses) {
      if (m.cut) continue;
      lo[0] = Math.min(lo[0], m.cx - m.reach);
      lo[1] = Math.min(lo[1], m.cy - m.reach);
      hi[0] = Math.max(hi[0], m.cx + m.reach);
      hi[1] = Math.max(hi[1], m.cy + m.reach);
      deep = Math.max(deep, m.cz + m.reach);
    }
    const zones = [{ cell: this.cell, inside: () => true, box: [...lo, ...hi, deep] }, ...this.zones];
    zones.forEach((zone, i) => this.net(zone, (x, y, z, gap) => zone.inside(x, y, z, gap) && !zones.slice(i + 1).some((o) => o.inside(x, y, z, 0))));
    return this;
  }
  ball(x, y, z, r, cell) {
    this.zones.push({ cell, box: [x - r, y - r, x + r, y + r, z + r], inside: (a, b, c, gap) => Math.hypot(a - x, b - y, Math.abs(c) - z) < r + gap });
    return this;
  }
  below(y, x0, x1, deep, cell) {
    this.zones.push({ cell, box: [x0, -0.05, x1, y, deep], inside: (a, b, c, gap) => b < y + gap && a > x0 - gap && a < x1 + gap });
    return this;
  }
  net({ cell, box, inside }, keep) {
    const h = cell * this.grain;
    const pad = h * 2,
      x0 = box[0] - pad,
      y0 = box[1] - pad;
    const nx = Math.ceil((box[2] - box[0] + pad * 2) / h) + 1,
      ny = Math.ceil((box[3] - box[1] + pad * 2) / h) + 1,
      nz = Math.ceil((box[4] + pad) / h) + 2;
    const f = new Float32Array(nx * ny * nz).fill(1),
      at = (i, j, l) => (i * ny + j) * nz + l;
    const block = 4;
    for (let bi = 0; bi < nx; bi += block)
      for (let bj = 0; bj < ny; bj += block)
        for (let bl = 1; bl < nz; bl += block) {
          const half = (block * h) / 2;
          const d = this.field(x0 + bi * h + half, y0 + bj * h + half, (bl - 0.5) * h + half);
          if (Math.abs(d) > half * 2.6 + 0.02) {
            if (d < 0)
              for (let i = bi; i < Math.min(nx, bi + block); i++)
                for (let j = bj; j < Math.min(ny, bj + block); j++)
                  for (let l = bl; l < Math.min(nz, bl + block); l++) f[at(i, j, l)] = -1;
            continue;
          }
          for (let i = bi; i < Math.min(nx, bi + block); i++)
            for (let j = bj; j < Math.min(ny, bj + block); j++)
              for (let l = bl; l < Math.min(nz, bl + block); l++) f[at(i, j, l)] = this.field(x0 + i * h, y0 + j * h, (l - 0.5) * h);
        }
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) f[at(i, j, 0)] = f[at(i, j, 1)];
    const cellVertex = new Int32Array(nx * ny * nz).fill(-1),
      points = [];
    const corner = [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [c & 1, (c >> 1) & 1, c >> 2]);
    const edges = [];
    for (let a = 0; a < 8; a++) for (const bit of [1, 2, 4]) if (!(a & bit)) edges.push([a, a | bit]);
    const vertexAt = (i, j, l) => {
      const id = at(i, j, l);
      if (cellVertex[id] >= 0) return cellVertex[id];
      const v = corner.map(([a, b, c]) => f[at(i + a, j + b, l + c)]);
      let sx = 0,
        sy = 0,
        sz = 0,
        n = 0;
      for (const [a, b] of edges) {
        if (v[a] < 0 === v[b] < 0) continue;
        const t = v[a] / (v[a] - v[b]);
        sx += corner[a][0] + (corner[b][0] - corner[a][0]) * t;
        sy += corner[a][1] + (corner[b][1] - corner[a][1]) * t;
        sz += corner[a][2] + (corner[b][2] - corner[a][2]) * t;
        n++;
      }
      points.push([x0 + (i + sx / n) * h, y0 + (j + sy / n) * h, l === 0 ? 0 : (l - 0.5 + sz / n) * h]);
      return (cellVertex[id] = points.length - 1);
    };
    const quads = [];
    const quad = (a, b, c, d, flip) => quads.push(flip ? [d, c, b, a] : [a, b, c, d]);
    for (let i = 1; i < nx - 1; i++)
      for (let j = 1; j < ny - 1; j++)
        for (let l = 1; l < nz - 1; l++) {
          const s = f[at(i, j, l)] < 0;
          if (f[at(i + 1, j, l)] < 0 !== s) quad([i, j - 1, l - 1], [i, j, l - 1], [i, j, l], [i, j - 1, l], !s);
          if (f[at(i, j + 1, l)] < 0 !== s) quad([i - 1, j, l - 1], [i - 1, j, l], [i, j, l], [i, j, l - 1], !s);
          if (f[at(i, j, l + 1)] < 0 !== s) quad([i - 1, j - 1, l], [i, j - 1, l], [i, j, l], [i - 1, j, l], !s);
        }
    const made = new Map();
    const commit = (id) => {
      if (made.has(id)) return made.get(id);
      let p = points[id];
      const middle = p[2] === 0;
      p = this.settle(...p);
      if (middle) p[2] = 0;
      p[2] = Math.max(0, p[2]);
      const n = this.slope(...p, this.reliefStep || 0.006);
      if (middle) n[2] = 0;
      const b = this.bindings(...p);
      const shade = this.ao ? Math.min(1, 0.5 + (0.5 * Math.max(0, this.field(p[0] + n[0] * this.ao, p[1] + n[1] * this.ao, p[2] + n[2] * this.ao))) / (this.ao * 0.8)) : 1;
      let c = this.paint ? this.paint(p, n, b.color, b) || b.color : b.color;
      if (this.rings && b.ring > 0.02) c = blend(c, this.rings(p), Math.min(1, b.ring * 1.6));
      c = c.map((v, i) => v * (shade + (1 - shade) * [0.22, 0.12, 0.1][i]));
      const right = this.vertex(p, n, c, b.fur, b.gloss, b.ids, b.weights);
      let left = right;
      if (!middle) {
        const o = this.bindings(p[0], p[1], -p[2]);
        left = this.vertex([p[0], p[1], -p[2]], [n[0], n[1], -n[2]], c, b.fur, b.gloss, o.ids, o.weights);
      }
      const pair = [right, left];
      made.set(id, pair);
      return pair;
    };
    for (const q of quads) {
      const ids = q.map((c) => vertexAt(...c));
      const mid = [0, 1, 2].map((a) => ids.reduce((s, id) => s + points[id][a], 0) / 4);
      if (!keep(...mid, h * 1.6)) continue;
      const [a, b, c, d] = ids.map(commit);
      this.index.push(a[0], b[0], c[0], a[0], c[0], d[0], c[1], b[1], a[1], d[1], c[1], a[1]);
    }
  }
  surface(bone, rows, sides, point, paint, { gloss = 0, fur = 0, both = true, closed = true, flip, bind = null } = {}) {
    for (const s of both ? [1, -1] : [1]) {
      const first = this.position.length / 3,
        grid = [];
      const id = this.boneIndex(bone, s);
      const count = closed ? sides : sides + 1;
      for (let i = 0; i <= rows; i++)
        for (let j = 0; j < count; j++) {
          const u = i / rows,
            v = j / sides;
          const p = point(u, v);
          grid.push(p);
          const c = tone(typeof paint === "function" ? paint(u, v, p) : paint);
          this.vertex([p[0], p[1], p[2] * s], [0, 0, 0], c, fur, gloss, ...(bind ? bind(u, s) : [[id, 0, 0, 0], [1, 0, 0, 0]]));
        }
      const start = this.index.length;
      for (let i = 0; i < rows; i++)
        for (let j = 0; j < sides; j++) {
          const a = first + i * count + j,
            b = first + i * count + ((j + 1) % count);
          this.index.push(a, b, a + count, b, b + count, a + count);
        }
      if (flip ?? this.inward(start, rows, sides, first, count))
        for (let t = start; t < this.index.length; t += 3) [this.index[t], this.index[t + 1]] = [this.index[t + 1], this.index[t]];
      this.smooth(start, first);
    }
    return this;
  }
  inward(start, rows, sides, first, count) {
    const P = this.position;
    let v = 0;
    for (let i = 0; i < rows; i++) {
      const o = [0, 0, 0];
      for (let j = 0; j < count; j++) for (let a = 0; a < 3; a++) o[a] += (P[(first + i * count + j) * 3 + a] + P[(first + (i + 1) * count + j) * 3 + a]) / (2 * count);
      v += this.volume(start + i * sides * 6, start + (i + 1) * sides * 6, o);
    }
    return v < 0;
  }
  volume(start, end, o) {
    const P = this.position;
    const at = (id, i) => P[id * 3 + i] - o[i];
    let v = 0;
    for (let t = start; t < end; t += 3) {
      const [a, b, c] = [this.index[t], this.index[t + 1], this.index[t + 2]];
      v += at(a, 0) * (at(b, 1) * at(c, 2) - at(b, 2) * at(c, 1)) + at(a, 1) * (at(b, 2) * at(c, 0) - at(b, 0) * at(c, 2)) + at(a, 2) * (at(b, 0) * at(c, 1) - at(b, 1) * at(c, 0));
    }
    return v;
  }
  smooth(start, first) {
    const P = this.position,
      N = this.normal;
    for (let t = start; t < this.index.length; t += 3) {
      const [a, b, c] = [this.index[t] * 3, this.index[t + 1] * 3, this.index[t + 2] * 3];
      const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2];
      const vx = P[c] - P[a], vy = P[c + 1] - P[a + 1], vz = P[c + 2] - P[a + 2];
      const x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
      for (const o of [a, b, c]) {
        N[o] += x;
        N[o + 1] += y;
        N[o + 2] += z;
      }
    }
    for (let i = first * 3; i < N.length; i += 3) {
      const l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
      N[i] /= l;
      N[i + 1] /= l;
      N[i + 2] /= l;
    }
  }
  orb(bone, [x, y, z], [a, b, c], paint, { roll = 0, yaw = 0, rows = 8, sides = 12, from = 0, to = 1, tilt = 0, ...rest } = {}) {
    const cr = Math.cos(roll), sr = Math.sin(roll), cy = Math.cos(yaw), sy = Math.sin(yaw), ct = Math.cos(tilt), st = Math.sin(tilt);
    return this.surface(
      bone, rows, sides,
      (u, v) => {
        const lat = (from + (to - from) * u) * Math.PI,
          w = Math.sin(lat),
          turn = v * Math.PI * 2;
        const X = a * w * Math.sin(turn), Y = b * Math.cos(lat), Z = c * w * Math.cos(turn);
        const Y1 = Y * ct - Z * st, Z1 = Y * st + Z * ct;
        const X2 = X * cr - Y1 * sr, Y2 = X * sr + Y1 * cr;
        return [x + X2 * cy + Z1 * sy, y + Y2, z + Z1 * cy - X2 * sy];
      },
      paint,
      rest,
    );
  }
  cane(bone, path, paint, { sides = 8, steps = 3, squash = 1, ...rest } = {}) {
    const curve = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const rows = (path.length - 1) * steps,
      p = new THREE.Vector3(), t = new THREE.Vector3(), side = new THREE.Vector3(), up = new THREE.Vector3(), frames = [];
    let guide = new THREE.Vector3(0, 0, 1);
    for (let i = 0; i <= rows; i++) {
      const u = i / rows;
      curve.getPoint(u, p);
      curve.getTangent(u, t);
      if (!i) guide.set(Math.abs(t.z) < 0.7 ? 0 : 1, 0, Math.abs(t.z) < 0.7 ? 1 : 0);
      side.copy(guide).addScaledVector(t, -guide.dot(t)).normalize();
      up.crossVectors(t, side);
      guide = side.clone();
      const f = u * (path.length - 1), k = Math.min(path.length - 2, Math.floor(f));
      const r = path[k][3] + (path[k + 1][3] - path[k][3]) * (f - k);
      frames.push([p.clone(), side.clone(), up.clone(), r]);
    }
    return this.surface(
      bone, rows, sides,
      (u, v) => {
        const [c, s, w, r] = frames[Math.round(u * rows)];
        const a = -v * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r * squash;
        return [c.x + s.x * x + w.x * y, c.y + s.y * x + w.y * y, c.z + s.z * x + w.z * y];
      },
      paint, rest,
    );
  }
  lock(bone, root, normal, lean, length, width, paint, { both = true, thick = 0.42, gloss = 0, lift = 0.22, sink = 0.2, curl = 0.18, sides = 6 } = {}) {
    const n = new THREE.Vector3(...normal.slice(0, 3)).normalize(),
      d = new THREE.Vector3(...lean).normalize();
    const flow = d.clone().addScaledVector(n, -d.dot(n)).normalize(),
      side = new THREE.Vector3().crossVectors(n, flow);
    const at = (u) => {
      const out = Math.sin(u * Math.PI * 0.85) * length * lift - width * sink;
      return [0, 1, 2].map((i) => root[i] + flow.getComponent(i) * length * u + n.getComponent(i) * out + d.getComponent(i) * length * curl * u * u);
    };
    const dye = typeof paint === "function" ? paint : (u) => blend(blend(tone(paint), [0.02, 0.012, 0.008], 0.28 * (1 - u)), [1, 0.85, 0.65], 0.07 * u);
    return this.surface(
      bone, 5, sides,
      (u, v) => {
        const c = at(u),
          w = width * (u < 0.35 ? 0.72 + 0.8 * u : 1 - ((u - 0.35) / 0.65) ** 1.7 * 0.96),
          a = -v * Math.PI * 2;
        const x = Math.cos(a) * w,
          y = Math.sin(a) * w * thick;
        return [0, 1, 2].map((i) => c[i] + side.getComponent(i) * x + n.getComponent(i) * y);
      },
      dye, { both, fur: 1, gloss },
    );
  }
  bake() {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.position, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.normal, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.color, 3));
    g.setAttribute("pelt", new THREE.Float32BufferAttribute(this.pelt, 2));
    g.setAttribute("shag", new THREE.Float32BufferAttribute(new Float32Array(this.position.length / 3), 1));
    g.setAttribute("skinIndex", new THREE.Uint8BufferAttribute(this.skinIndex, 4));
    g.setAttribute("skinWeight", new THREE.Float32BufferAttribute(this.skinWeight, 4));
    g.setIndex(this.index);
    g.computeBoundingSphere();
    g.computeBoundingBox();
    return { geometry: g, bones: this.bones };
  }
}
export function pose({ geometry, bones }, material) {
  const made = bones.map(({ name }) => Object.assign(new THREE.Bone(), { name }));
  bones.forEach(({ parent, at }, i) => {
    const from = parent < 0 ? [0, 0, 0] : bones[parent].at;
    made[i].position.set(at[0] - from[0], at[1] - from[1], at[2] - from[2]);
    if (parent >= 0) made[parent].add(made[i]);
  });
  const mesh = new THREE.SkinnedMesh(geometry, material);
  mesh.add(made[0]);
  mesh.updateMatrixWorld(true);
  mesh.bind(new THREE.Skeleton(made));
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  return { mesh, bone: Object.fromEntries(made.map((b) => [b.name, b])) };
}
