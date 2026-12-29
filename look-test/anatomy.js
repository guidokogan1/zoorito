import * as THREE from "three";
import { Clay, tone, blend, step } from "./clay.js";

const norm = (v) => {
  const l = Math.hypot(...v) || 1;
  return v.map((x) => x / l);
};
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const luck = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const SUNK = 0.8;

export class Beast extends Clay {
  constructor(o) {
    super(o);
    this.R = luck(o.seed || 5);
    this.bone("body", null, 0, 0, 0);
    this.after = [];
    this.legs = [];
  }
  trunkAt(x) {
    const S = this.sections;
    let i = 0;
    while (i < S.length - 2 && x > S[i + 1][0]) i++;
    const k = Math.min(1, Math.max(0, (x - S[i][0]) / (S[i + 1][0] - S[i][0])));
    return S[i].map((v, j) => v + (S[i + 1][j] - v) * k);
  }
  spine(sections, o = {}) {
    this.sections = sections;
    return this.tube("body", sections.map(([x, top, belly, w]) => [x, (top + belly) / 2, 0, (top - belly) / 2, w]), { k: 0.06, ...o });
  }
  limb(front, { x, z, top, th, kind, hoof, toe, bulk = 1, foot = 1, color = null, sock = null, cloven = false, haunch = [1, 1, 1], lean = 0, ankle = 1 }) {
    const n = front ? "F" : "B",
      hip = "hip" + n,
      knee = "knee" + n,
      sole = "foot" + n;
    const column = kind === "column",
      kx = (front ? 0.03 : -0.118) * top * (column ? 0.21 : 1),
      ky = -top * 0.52,
      dx = -kx * 0.85,
      len = top + ky;
    this.bone(hip, "body", x, top, z, true).bone(knee, hip, x + kx, top + ky, z, true).bone(sole, knee, x + kx + dx, 0, z, true);
    this.legs.push({ front, top, kneeX: kx, kneeY: ky, dx, len, n, kind, th });
    const [ha, hb, hc] = haunch;
    const at = (a, b, s = 0) => [x + a, b, z + s];
    const [, back] = this.trunkAt(x),
      low = top * (front ? 0.72 : 0.66),
      mid = (back + low) / 2,
      tall = ((back - low) / 2) * 0.97;
    if (front) {
      this.blob("body", at(-0.03 * top, mid, -z * 0.22), [th * 1.9 * ha * bulk, tall * hb, th * 1.25 * hc * bulk], { k: th * 0.9, roll: -0.28, color });
      const pts = column
        ? [[0, top * 1.0, th * 1.25], [0, top * 0.6, th * 1.08], [kx, top * 0.42, th * 0.98], [kx + dx, top * 0.16, th * 0.94]]
        : kind === "hoof"
          ? [[-0.02 * top, top * 1.02, th * 1.28], [-0.035 * top, top * 0.74, th * 1.02], [kx, top * 0.5, th * 0.74 * ankle ** 0.5], [kx + dx * 0.6, top * 0.28, th * 0.5 * ankle], [kx + dx, top * 0.13, th * 0.6 * ankle]]
          : [[-0.02 * top, top * 1.02, th * 1.3], [-0.05 * top, top * 0.72, th * 1.08], [kx, top * 0.46, th * 0.82], [kx + dx * 0.6, top * 0.24, th * 0.74], [kx + dx, top * 0.1 + th * 0.2, th * 0.78]];
      this.segments(pts, at, [hip, hip, knee, knee], th, { color, sock, top });
    } else {
      this.blob("body", at(-0.02 * top, mid, -z * 0.18), [th * 2.35 * ha * bulk, tall * hb, th * 1.35 * hc * bulk], { k: th * 1.0, roll: 0.24, color });
      const pts = column
        ? [[0, top * 1.0, th * 1.35], [0.02 * top, top * 0.66, th * 1.14], [kx, top * 0.42, th * 0.98], [kx + dx, top * 0.16, th * 0.95]]
        : kind === "hoof"
          ? [[0, top * 1.0, th * 1.62], [0.065 * top, top * 0.77, th * 1.28], [kx * 0.55, top * 0.58, th * 0.84], [kx, top * 0.48, th * 0.62 * ankle ** 0.7], [kx + dx * 0.55, top * 0.28, th * 0.5 * ankle], [kx + dx, top * 0.13, th * 0.6 * ankle]]
          : [[0, top * 1.0, th * 1.65], [0.08 * top, top * 0.72, th * 1.36], [kx * 0.6, top * 0.5, th * 0.92], [kx, top * 0.36, th * 0.7], [kx + dx * 0.7, top * 0.17, th * 0.72], [kx + dx, top * 0.08 + th * 0.2, th * 0.8]];
      this.segments(pts, at, column ? [hip, hip, knee] : kind === "hoof" ? [hip, hip, hip, knee, knee] : [hip, hip, hip, knee, knee], th, { color, sock, top });
    }
    const fx = kx + dx,
      skin = sock || color;
    if (column) {
      this.tube(sole, [at(fx, th * 0.6).concat(th * 0.98), at(fx + th * 0.04, th * 0.34).concat(th * 1.06)], { k: th * 0.4, color: skin });
      this.after.push(() => {
        for (const a of [-0.75, 0, 0.75]) {
          const p = this.cast(x + fx, th * 0.17, z, Math.cos(a), 0, Math.sin(a), th * 2.2);
          this.orb(sole, p.at, [th * 0.13, th * 0.2, th * 0.25], hoof, { yaw: -a, rows: 5, sides: 8, gloss: 0.35 });
        }
      });
    } else if (kind === "hoof") {
      const r = th * 0.74 * foot;
      for (const s of cloven ? [-1, 1] : [0])
        this.tube(sole, [at(fx + r * 0.2, r * 0.92, s * r * 0.4).concat(r * 0.62, r * (cloven ? 0.42 : 0.72)), at(fx + r * 0.42, r * 0.36, s * r * 0.46).concat(r * 0.86, r * (cloven ? 0.46 : 0.94))], { k: th * 0.18, color: hoof, fur: 0, gloss: 0.4 });
      if (cloven) this.blob(sole, at(fx - r * 0.5, r * 1.4), [r * 0.22, r * 0.3, r * 0.5], { k: 0.02, color: hoof, fur: 0 });
    } else {
      const r = th * foot,
        hand = kind === "hand";
      this.blob(sole, at(fx + r * 0.3, r * 0.52), [r * (hand ? 1.35 : 1.15), r * 0.52, r * 0.88], { k: th * 0.4, color: toe || skin });
      const spread = hand ? [-0.62, -0.22, 0.2, 0.6] : [-0.6, -0.2, 0.2, 0.6];
      for (const s of spread) {
        const reach = r * (hand ? 1.35 : 1.12) - Math.abs(s) * r * 0.28;
        this.blob(sole, at(fx + reach, r * 0.36, s * r * 1.0), [r * (hand ? 0.52 : 0.38), r * 0.34, r * 0.235], { k: 0.012, color: toe || skin });
        if (hoof && !hand) this.after.push(() => this.orb(sole, at(fx + reach + r * 0.36, r * 0.24, s * r * 1.02), [r * 0.17, r * 0.08, r * 0.075], hoof, { rows: 4, sides: 6, gloss: 0.5, roll: -0.5 }));
      }
    }
    return this;
  }
  segments(pts, at, bones, th, { color, sock, top }) {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i],
        b = pts[i + 1];
      const low = sock && (a[1] + b[1]) / 2 < top * (this.sockAt || 0.5);
      this.tube(bones[i], [at(a[0], a[1]).concat(a[2]), at(b[0], b[1]).concat(b[2])], { k: th * 0.42, color: low ? sock : color });
    }
  }
  collar(pts, { split = 0.55, k = 0.07, color = null, fur = 1, fine = 0 } = {}) {
    if (fine) {
      const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, y, 0))),
        n = (pts.length - 1) * fine;
      pts = Array.from({ length: n + 1 }, (_, i) => {
        const p = curve.getPoint(i / n),
          f = i / fine,
          j = Math.min(pts.length - 2, Math.floor(f));
        return [p.x, p.y, ...[2, 3].map((q) => pts[j][q] + (pts[j + 1][q] - pts[j][q]) * (f - j))];
      });
    }
    const [a] = pts,
      mid = pts[Math.min(pts.length - 1, Math.max(1, Math.round((pts.length - 1) * split)))];
    this.neckBase = a;
    this.bone("neck", "body", a[0], a[1], 0).bone("nape", "neck", mid[0], mid[1], 0);
    const cut = pts.indexOf(mid);
    for (let i = 0; i < pts.length - 1; i++)
      this.tube(i < cut ? "neck" : "nape", [[pts[i][0], pts[i][1], 0, pts[i][2], pts[i][3]], [pts[i + 1][0], pts[i + 1][1], 0, pts[i + 1][2], pts[i + 1][3]]], { k, color, fur });
    this.neckPath = pts;
    return this;
  }
  skull(x, y, size = 1, pitch = 0) {
    size *= 1.14;
    this.bone("head", this.byName.has("nape") ? "nape" : "body", x, y, 0);
    const c = Math.cos(pitch),
      s = Math.sin(pitch);
    this.hx = x;
    this.hy = y;
    this.hs = size;
    this.pitch = pitch;
    this.H = ([a, b, z = 0]) => [x + (a * c - b * s) * size, y + (a * s + b * c) * size, z * size];
    this.D = ([a, b, z = 0]) => [a * c - b * s, a * s + b * c, z];
    return this;
  }
  lump(at, r, o = {}) {
    return this.blob(o.bone || "head", this.H(at), r.map((v) => v * this.hs), { k: 0.045 * this.hs, ...o, roll: (o.roll || 0) + this.pitch });
  }
  snout(pts, o = {}) {
    return this.tube(o.bone || "head", pts.map(([a, b, z, h, w]) => [...this.H([a, b, z]), h * this.hs, (w ?? h) * this.hs]), { k: 0.05 * this.hs, ...o });
  }
  later(f) {
    this.after.push(f);
    return this;
  }
  seat(c, n, r) {
    const a = norm(cross([0, 1, 0], n)),
      b = cross(n, a),
      R = r * 1.05;
    for (let round = 0; round < 6; round++) {
      const shift = [0, 0, 0];
      for (let i = 0; i < 12; i++) {
        const t = (i / 12) * Math.PI * 2;
        const d = [0, 1, 2].map((j) => n[j] * 0.52 + (a[j] * Math.cos(t) + b[j] * Math.sin(t)) * 0.854);
        const out = Math.max(0, this.field(c[0] + d[0] * R, c[1] + d[1] * R, c[2] + d[2] * R));
        for (let j = 0; j < 3; j++) shift[j] -= d[j] * out * 0.3;
      }
      for (let j = 0; j < 3; j++) c[j] += shift[j];
      const proud = this.field(c[0] + n[0] * r, c[1] + n[1] * r, c[2] + n[2] * r) - r * 0.2;
      if (proud < 0) for (let j = 0; j < 3; j++) c[j] -= n[j] * proud;
    }
  }
  eyes(at, r, { iris = "#5a3418", look = [0.35, 0.05, 1], lid = null, slit = 0, droop = 0.31, cruel = 0, ring = "#1a1114" } = {}) {
    this.sockets.push([...this.H(at), r * this.hs]);
    return this.later(() => {
      const p = this.settle(...this.H(at)),
        n = this.slope(...p);
      const gaze = norm(blend(n.slice(0, 3), norm(this.D(look)), 0.22));
      const side = norm(cross([0, 1, 0], gaze)),
        up = cross(gaze, side);
      r *= this.hs * 1.72;
      const c = [p[0] - n[0] * r * SUNK, p[1] - n[1] * r * SUNK, p[2] - n[2] * r * SUNK];
      this.seat(c, n, r);
      this.bone("eye", "head", ...c, true);
      const rings = [0, 0.3, 0.56, 0.58, 0.61, 0.86, 0.96, 1.02, 1.12, 1.15, 1.3, 1.45].map((a) => a * 0.7);
      const over = this.settle(...[0, 1, 2].map((i) => p[i] + up[i] * r * 0.9 + n[i] * r * 0.2)),
        coat = this.coat(over, this.slope(...over)),
        under = this.coat(p, n);
      const inkAt = [0, 0, 0, 1, 1, 1, 2, 2, 2, 3, 3, 3].map((i) => ["#0b0709", iris, ring, under][i]);
      this.surface(
        "eye", rings.length - 1, 20,
        (u, v) => {
          const a = rings[Math.round(u * (rings.length - 1))],
            t = v * Math.PI * 2,
            w = Math.sin(a) * r;
          const sx = Math.cos(t) * w * (slit > 0 && a < 0.59 ? slit : 1),
            sy = Math.sin(t) * w * (slit < 0 && a < 0.59 ? -slit : 1);
          return [0, 1, 2].map((i) => c[i] + gaze[i] * Math.cos(a) * r + side[i] * sx + up[i] * sy);
        },
        (u) => inkAt[Math.round(u * (rings.length - 1))],
        { gloss: 1 },
      );
      const shine = [0, 1, 2].map((i) => c[i] + (gaze[i] * 0.93 + up[i] * 0.3 + side[i] * 0.14) * r * 0.95);
      this.orb("eye", shine, [r * 0.14, r * 0.14, r * 0.14], "#ffffff", { rows: 6, sides: 10, gloss: 1 });
      const skin = lid ? blend(tone(lid), coat, 0.8) : coat;
      const lean = [0, 1, 2].map((i) => up[i] * 0.86 - n[i] * 0.42 - side[i] * (0.16 - cruel));
      for (const v of [norm(lean)]) lean.splice(0, 3, ...v);
      const across = norm(cross(lean, gaze)),
        fwd = cross(across, lean);
      this.surface(
        "eye", 8, 18,
        (u, v) => {
          const a = u * Math.PI * (0.198 + 0.69 * droop),
            t = v * Math.PI * 2,
            w = Math.sin(a);
          const d = [0, 1, 2].map((i) => lean[i] * Math.cos(a) + across[i] * Math.cos(t) * w + fwd[i] * Math.sin(t) * w);
          const facing = d[0] * n[0] + d[1] * n[1] + d[2] * n[2],
            reach = r * (0.7 + 0.35 * step(0.3, 0.62, facing));
          return [0, 1, 2].map((i) => c[i] + d[i] * reach);
        },
        (u) => blend(skin, tone(ring), u > 0.9 ? 0.75 : 0.18),
      );
    });
  }
  nostrils(at, r, color = "#1a1012", o = {}) {
    return this.later(() => {
      const p = this.settle(...this.H(at)),
        n = this.slope(...p);
      this.orb("head", [p[0] - n[0] * r * 0.12 * this.hs, p[1] - n[1] * r * 0.12 * this.hs, p[2]], [r * this.hs * (o.long || 1), r * this.hs * 0.62, r * this.hs * 0.34], color, { yaw: Math.atan2(n[0], n[2]), roll: o.roll || 0, rows: 6, sides: 9, gloss: 0.3 });
    });
  }
  groove(points, r = 0.006, color = "#2a1614", bone = "head") {
    return this.later(() => {
      const path = points.map((p) => {
        const q = this.settle(...this.H(p));
        return [...q, r * this.hs];
      });
      if (points[0][2] === 0) path[0][2] = 0;
      this.stroke(bone, path, color, 0.7);
    });
  }
  stroke(bone, path, color, squash = 0.5) {
    const curve = new THREE.CatmullRomCurve3(path.map(([x, y, z]) => new THREE.Vector3(x, y, z)));
    const n = (path.length - 1) * 3,
      fine = [];
    for (let i = 0; i <= n; i++) {
      const p = curve.getPoint(i / n),
        f = (i / n) * (path.length - 1),
        j = Math.min(path.length - 2, Math.floor(f));
      const q = this.settle(p.x, p.y, p.z, 2);
      if (i === 0 && path[0][2] === 0) q[2] = 0;
      fine.push([...q, path[j][3] + (path[j + 1][3] - path[j][3]) * (f - j)]);
    }
    return this.cane(bone, fine, color, { sides: 8, steps: 1, squash });
  }
  dots(list, color) {
    return this.later(() => {
      list.forEach(([r, ...at], k) => {
        const p = this.settle(...this.H(at)),
          n = this.slope(...p).slice(0, 3),
          a = norm(cross([0, 1, 0], n)),
          b = cross(n, a);
        r *= this.hs;
        this.surface(
          "head", 3, 14,
          (u, v) => {
            const t = v * Math.PI * 2,
              w = u * r * (1 + 0.16 * Math.sin(t * 2 + k * 1.7) + 0.08 * Math.sin(t * 3 + k));
            const q = this.settle(...[0, 1, 2].map((i) => p[i] + a[i] * Math.cos(t) * w * 1.15 + b[i] * Math.sin(t) * w * 0.85), 2),
              up = this.slope(...q);
            return [0, 1, 2].map((i) => q[i] + up[i] * r * (0.1 - 0.14 * u * u * u));
          },
          color,
          { fur: 1 },
        );
      });
    });
  }
  marks(list, color) {
    return this.later(() => {
      for (const [r, ...pts] of list) this.stroke("head", pts.map((p, i) => [...this.H(p), r * this.hs * (i === pts.length - 1 ? 0.25 : i ? 1 : 0.7)]), color, 0.4);
    });
  }
  ear({ at, up, face, len, wide, cup = 0.5, tip = 0.6, round = false, point = false, outer = null, inner = "#c98a78", curl = 0, thick = 0.24, fringe = null }) {
    return this.later(() => {
      const p = this.settle(...this.H(at)),
        u3 = norm(this.D(up)),
        f0 = norm(this.D([face[0], face[1], (face[2] || 0) + 0.4]));
      cup *= 0.8;
      const dot = u3[0] * f0[0] + u3[1] * f0[1] + u3[2] * f0[2];
      const f3 = norm(f0.map((v, i) => v - u3[i] * dot)),
        s3 = cross(u3, f3);
      const L = len * this.hs,
        W = wide * this.hs;
      this.bone("ear", "head", ...p, true);
      const width = (u) => (point ? (0.8 + 0.75 * u) * (1 - u ** 1.7) : round ? Math.sqrt(Math.max(0, 1 - (u * 1.55 - 0.55) ** 2)) : Math.sin(Math.PI * Math.min(1, 0.16 + u * 0.84) ** (1 / Math.max(0.3, tip + 0.45))) ** 0.8) * W + 0.001;
      const back = tone(outer || this.base),
        front = tone(inner);
      this.surface(
        "ear", 12, 20,
        (u, v) => {
          const w = width(u),
            a = v * Math.PI * 2,
            inside = Math.sin(a) > 0;
          const across = Math.cos(a) * w,
            bowl = -(1 - (across / w) ** 2) * w * cup;
          const deep = inside ? bowl + W * 0.02 : bowl - W * thick * Math.abs(Math.sin(a));
          const h = (u - 0.1) * L,
            bend = curl * u * u * L;
          return [0, 1, 2].map((i) => p[i] + u3[i] * h + s3[i] * across + f3[i] * (deep + bend));
        },
        (u, v) => {
          const s = Math.sin(v * Math.PI * 2);
          return s > 0.45 && u > 0.08 && u < 0.86 ? blend(front, tone("#5a2f28"), 0.45 * (1 - u) * s) : back;
        },
        { fur: 0.6 },
      );
      if (!fringe) return;
      const rim = (u, side) => [0, 1, 2].map((i) => p[i] + u3[i] * (u - 0.1) * L + s3[i] * width(u) * side * 0.92);
      const core = rim(0.5, 0);
      const spots = [...fringe.at.map((u) => [u, 1]), [0.985, 0.2], ...[...fringe.at].reverse().map((u) => [u, -1])];
      spots.forEach(([u, side], i) => {
        const root = rim(u, side);
        const out = norm(root.map((v, j) => v - core[j]));
        this.lock("ear", root, f3, out.map((v, j) => v + f3[j] * 0.2), fringe.len * this.hs * (i % 2 ? 1 : 0.72), fringe.wide * this.hs, fringe.colors[i % fringe.colors.length], { thick: 0.35, lift: 0.12, sink: 0.1 });
      });
    });
  }
  horn(path, color, o = {}) {
    return this.later(() => this.cane("head", path.map(([a, b, z, r]) => [...this.H([a, b, z]), r * this.hs]), typeof color === "function" ? color : (u) => blend(tone(color), tone("#191310"), 0.55 * u * u), { sides: 9, steps: 4, gloss: 0.45, ...o }));
  }
  ridge(from, to, height, wide, color, { n = 9, bone = null, k = 0.012, sway = 0.2, withers = 0 } = {}) {
    const P = this.neckPath;
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const f = (from + ((to - from) * i) / n) * (P.length - 1),
        j = Math.min(P.length - 2, Math.floor(f)),
        t = f - j;
      const mixAt = (a) => P[j][a] + (P[j + 1][a] - P[j][a]) * t;
      const slant = (n) => {
        const [p, q] = [P[Math.max(0, n)], P[Math.min(P.length - 1, n + 1)]];
        return norm([q[0] - p[0], q[1] - p[1], 0]);
      };
      const bent = (n) => norm(slant(Math.max(0, n - 1)).map((v, a) => v + slant(Math.min(P.length - 2, n))[a]));
      const [dx, dy] = withers ? blend(bent(j), bent(j + 1), t) : slant(j),
        l = Math.hypot(dx, dy);
      const along = f / (P.length - 1),
        rise = withers ? 0.02 : 0.18;
      const h = height * Math.sin(Math.PI * (rise + ((0.9 - rise) * i) / n)) ** 0.5 * (1 + sway * (i % 2 ? 1 : -1) * 0.4) + withers * Math.max(0, Math.sin((Math.PI * (along - 0.05)) / 0.9));
      pts.push([mixAt(0) - (dy / l) * (mixAt(2) + h * 0.35), mixAt(1) + (dx / l) * (mixAt(2) + h * 0.35), 0, h, wide, f / (P.length - 1)]);
    }
    for (let i = 0; i < pts.length - 1; i++) this.tube(bone || (pts[i][5] < 0.5 ? "neck" : "nape"), [pts[i], pts[i + 1]], { k, color });
    return this;
  }
  tailRope(at, len, r, { color = null, tuft = 0, tuftColor = null, lift = 0.12, n = 5, end = 0.55, up = null, plush = false } = {}) {
    const point = up || ((u) => [at[0] - len * (lift * Math.sin(u * 1.9) + 0.02 * u), at[1] - len * u * 0.985]);
    let parent = "body";
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push(point(i / n));
    for (let i = 0; i < n; i++) {
      this.bone("tail" + i, parent, ...pts[i]);
      parent = "tail" + i;
    }
    this.tailBones = n;
    const wide = (u) => r * (1 - (1 - end) * u);
    if (plush) {
      const cuts = 3;
      if (typeof color === "function") {
        const spots = Array.from({ length: 121 }, (_, i) => point(i / 120));
        this.rings = (p) => {
          let best = 0,
            d = 9;
          spots.forEach(([x, y], i) => {
            const e = (x - p[0]) ** 2 + (y - p[1]) ** 2;
            if (e < d) (d = e), (best = i);
          });
          return tone(color(Math.min(0.999, best / 120)));
        };
      }
      for (let i = 0; i < n * cuts; i++) {
        const u = i / (n * cuts),
          w = (i + 1) / (n * cuts);
        this.tube("tail" + Math.floor(i / cuts), [[...point(u), 0, plush(u)], [...point(w), 0, plush(w)]], { k: r * 0.8, color: typeof color === "function" ? color((u + w) / 2) : color, ring: typeof color === "function" });
      }
      return this;
    }
    this.blob("body", [pts[0][0] + r, pts[0][1], 0], [r * 1.8, r * 1.5, r * 1.4], { k: r * 1.6, color: typeof color === "function" ? color(0) : color });
    return this.later(() => {
      const tip = tuft ? 1 + tuft / len : 1.02,
        ids = pts.slice(0, n).map((_, i) => this.byName.get("tail" + i)),
        last = pts[n],
        prev = pts[n - 1],
        l = Math.hypot(last[0] - prev[0], last[1] - prev[1]) || 1;
      const where = (u) => (u <= 1 ? point(u) : [last[0] + ((last[0] - prev[0]) / l) * (u - 1) * len, last[1] + ((last[1] - prev[1]) / l) * (u - 1) * len]);
      const rows = Math.max(12, n * 3) + (tuft ? 8 : 2);
      const spot = (i) => (tuft ? (i <= rows - 9 ? (i / (rows - 9)) * 0.94 : 0.94 + ((i - rows + 9) / 9) * (tip - 0.94)) : (i / rows) * tip);
      const dark = tuftColor && tone(tuftColor);
      this.surface(
        "tail0", rows, 8,
        (f, v) => {
          const u = spot(Math.round(f * rows)),
            p = where(u),
            q = where(u + 0.01),
            o = where(Math.max(0, u - 0.01)),
            m = Math.hypot(q[0] - o[0], q[1] - o[1]) || 1;
          const nx = -(q[1] - o[1]) / m,
            ny = (q[0] - o[0]) / m,
            k = (u - 0.94) / (tip - 0.94);
          let w = u >= 0.94 && tuft ? wide(1) + tuft * 0.24 * Math.sin(Math.PI * Math.min(1, k) ** 0.75) : wide(Math.min(1, u));
          if (f === 1) w = 0.001;
          else if (!tuft && u > 0.96) w *= 0.75;
          const a = v * Math.PI * 2;
          return [p[0] + nx * Math.sin(a) * w, p[1] + ny * Math.sin(a) * w, Math.cos(a) * w];
        },
        (f) => {
          const u = spot(Math.round(f * rows));
          if (dark && u > (tuft ? 0.95 : 0.9)) return dark;
          return tone((typeof color === "function" ? color(Math.min(0.999, u)) : color) || this.base);
        },
        {
          both: false,
          fur: 0.8,
          bind: (f) => {
            const g = Math.min(n - 0.001, Math.max(0, spot(Math.round(f * rows)) * n)),
              i = Math.floor(g),
              t = g - i;
            const next = i + 1 < n ? step(0.6, 1, t) * 0.5 : 0,
              before = i > 0 ? step(0.4, 0, t) * 0.5 : 0;
            return [[ids[i], ids[Math.min(n - 1, i + 1)], ids[Math.max(0, i - 1)], 0], [1 - next - before, next, before, 0]];
          },
        },
      );
    });
  }
  tress(bone, at, lean, length, width, color, o = {}) {
    return this.later(() => {
      const p = this.settle(...at);
      if (at[2] === 0) p[2] = 0;
      this.lock(bone, p, this.slope(...p), lean, length, width, color, { both: at[2] > 0.004, ...o });
    });
  }
  alongNeck(f) {
    const P = this.neckPath,
      g = f * (P.length - 1),
      j = Math.min(P.length - 2, Math.floor(g)),
      t = g - j;
    const at = P[j].map((v, i) => v + (P[j + 1][i] - v) * t),
      dx = P[j + 1][0] - P[j][0],
      dy = P[j + 1][1] - P[j][1],
      l = Math.hypot(dx, dy);
    return { at, back: [-dy / l, dx / l], bone: f < 0.5 ? "neck" : "nape" };
  }
  spike(bone, x, z, [long, wide, high], color, { from = 2, sweep = 0.35, both = z > 0.004, gloss = 0.15 } = {}) {
    return this.later(() => {
      const { at: p, normal: n } = this.cast(x, 0, z, 0, 1, 0, from);
      this.surface(
        bone, 2, 6,
        (u, v) => {
          const a = v * Math.PI * 2,
            k = [1, 0.5, 0.02][Math.round(u * 2)],
            h = [-0.25, 0.5, 1][Math.round(u * 2)] * high;
          return [p[0] + Math.cos(a) * long * k - long * sweep * u + n[0] * h, p[1] + n[1] * h - n[0] * Math.cos(a) * long * k, p[2] + Math.sin(a) * wide * k + n[2] * h];
        },
        (u) => blend(tone(color), [0.01, 0.01, 0.005], 0.35 * (1 - u)),
        { both, gloss, fur: 0.5 },
      );
    });
  }
  splay(front, { x, y, z, out, th, reach = 0.1, toe = null, claw = "#2a251f", foot = 1, color = null, knee = 0.3 }) {
    const n = front ? "F" : "B";
    const kz = z + out * 0.75,
      ky = y + th * knee,
      kx = x + (front ? -0.35 : 0.5) * out,
      fx = kx + (front ? 0.35 : -0.15) * out + reach * 0.2,
      fz = z + out;
    this.bone("hip" + n, "body", x, y, z * 0.8, true).bone("knee" + n, "hip" + n, kx, ky, kz, true).bone("foot" + n, "knee" + n, fx, th * 0.5, fz, true);
    this.legs.push({ front, n, splay: true, top: y });
    this.tube("hip" + n, [[x, y, z * 0.55, th * 1.35, th * 1.35], [kx, ky, kz, th * 0.95, th * 0.95]], { k: th * 1.1, color });
    this.tube("knee" + n, [[kx, ky, kz, th * 0.92, th * 0.92], [fx, th * 0.55, fz, th * 0.62, th * 0.62]], { k: th * 0.5, color });
    this.blob("foot" + n, [fx + th * 0.35, th * 0.34, fz + th * 0.05], [th * 0.95 * foot, th * 0.36, th * 0.72 * foot], { k: th * 0.4, color: toe || color });
    for (const a of [-0.75, -0.25, 0.25, 0.75]) {
      const l = th * 1.75 * foot,
        ca = Math.cos(a + 0.12),
        sa = Math.sin(a + 0.12);
      this.tube("foot" + n, [[fx + th * 0.3, th * 0.3, fz, th * 0.24, th * 0.24], [fx + ca * l, th * 0.19, fz + sa * l, th * 0.16, th * 0.17]], { k: th * 0.14, color: toe || color });
      if (claw) this.after.push(() => this.cane("foot" + n, [[fx + ca * l * 0.95, th * 0.24, fz + sa * l * 0.95, th * 0.12], [fx + ca * l * 1.16, th * 0.2, fz + sa * l * 1.16, th * 0.08], [fx + ca * l * 1.32, th * 0.05, fz + sa * l * 1.32, th * 0.015]], claw, { sides: 5, steps: 2, gloss: 0.5 }));
    }
    return this;
  }
  stilt({ x, z, top, th, color, thigh = null, thighColor = null, foot = "bird", footColor = null, bend = 0.12, size = 1 }) {
    const kx = -bend * top,
      ky = -top * 0.5,
      dx = -kx,
      len = top + ky;
    this.bone("hipB", "body", x, top, z, true).bone("kneeB", "hipB", x + kx, top + ky, z, true).bone("footB", "kneeB", x + kx + dx, 0, z, true);
    this.legs.push({ front: false, bird: true, top, kneeX: kx, kneeY: ky, dx, len, n: "B" });
    if (thigh) this.tube("hipB", [[x + 0.02 * top, top * 1.12, z * 0.85, thigh * 1.25, thigh], [x + kx * 0.6, top * 0.72, z, th * 1.5, th * 1.4]], { k: thigh * 0.8, color: thighColor });
    this.tube("hipB", [[x, top, z, th * 1.35], [x + kx, top + ky, z, th * 0.95]], { k: th * 0.5, color });
    this.blob("kneeB", [x + kx, top + ky, z], [th * 1.25, th * 1.35, th * 1.2], { k: th * 0.6, color });
    this.tube("kneeB", [[x + kx, top + ky, z, th * 0.92], [x, th * 0.9, z, th * 0.85]], { k: th * 0.4, color });
    const skin = footColor || color;
    const inward = (a, l, half) => (a < 0 ? Math.max(a, -Math.asin(Math.min(1, Math.max(0, (z - half - th * 0.9) / l)))) : a);
    for (const wish of foot === "ostrich" ? [-0.1, 0.5] : [-0.55, 0, 0.55]) {
      const l = th * (foot === "ostrich" ? 4.2 : 5) * size * (foot === "ostrich" && wish > 0 ? 0.65 : 1),
        a = inward(wish, l, th * 0.5);
      this.tube("footB", [[x, th * 0.75, z, th * 0.8], [x + Math.cos(a) * l, th * 0.42, z + Math.sin(a) * l, th * 0.45, th * 0.5]], { k: th * 0.5, color: skin });
    }
    if (foot === "web")
      for (const wish of [-0.28, 0.28]) {
        const a = inward(wish, th * 3 * size, th * 0.95 * size);
        this.blob("footB", [x + Math.cos(a) * th * 3 * size, th * 0.3, z + Math.sin(a) * th * 3 * size], [th * 1.9 * size, th * 0.2, th * 0.95 * size], { k: th * 0.4, color: skin, yaw: -a });
      }
    if (foot !== "web") this.tube("footB", [[x, th * 0.7, z, th * 0.6], [x - th * 2 * size, th * 0.35, z, th * 0.3]], { k: th * 0.4, color: skin });
    return this;
  }
  wing({ at, tip, thick, tall, color, k = 0.03, mid = null }) {
    const m = mid || [0, 1, 2].map((i) => (at[i] + tip[i]) / 2);
    this.bone("wing", "body", ...at, true);
    return this.tube("wing", [[...at, tall * 0.8, thick], [...m, tall, thick * 0.9], [...tip, tall * 0.35, thick * 0.5]], { k, color });
  }
  done(base) {
    if (!this.crispAt && this.hs) this.crispAt = (x, y) => 0.0055 + ((this.bleed ?? 0.02) - 0.0055) * step(0.32 * this.hs, 0.55 * this.hs, Math.hypot(x - this.hx, y - this.hy));
    this.model(base);
    for (const f of this.after) f();
    return this;
  }
}
export { THREE, tone, blend, step, norm };
