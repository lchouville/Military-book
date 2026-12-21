// Débattement sans collision : réduit les plages d'une arme (sourcées ou logiques) tant que son tube traverse une pièce fixe
// qu'il ne traversait pas dans la position dessinée, puis la rotation d'une tourelle tant que l'arme qu'elle porte traverse la caisse.
// Une plage sourcée réduite garde son étiquette mais est signalée « réduit pour éviter les collisions ».
import { dot } from './models.js';

const STEP = 2.5, MARGIN = 4, MIN = 2.5; // pas du balayage, pénétration tolérée, plage minimale (degrés)
const UP = [0, 1, 0];
const rod = (v, k, a) => {
  const c = Math.cos(a), s = Math.sin(a), d = dot(k, v), x = [k[1] * v[2] - k[2] * v[1], k[2] * v[0] - k[0] * v[2], k[0] * v[1] - k[1] * v[0]];
  return v.map((u, i) => u * c + x[i] * s + k[i] * d * (1 - c));
};

export function clearance(faces) {
  // Pièces convexes fixes : une pièce contient un point si celui-ci est derrière tous ses plans
  const groups = new Map();
  for (const f of faces) if (!f.decal && !f.arm) { if (!groups.has(f.piece)) groups.set(f.piece, []); groups.get(f.piece).push(f); }
  const solids = [...groups.values()].map(fs => {
    const all = fs.flatMap(g => g.pts);
    return { fs, lo: [0, 1, 2].map(i => Math.min(...all.map(p => p[i]))), hi: [0, 1, 2].map(i => Math.max(...all.map(p => p[i]))) };
  });
  // skip : articulation dont les pièces tournent avec elle (on ne les compte pas comme obstacles fixes)
  const depth = (p, skip) => {
    let best = 0;
    for (const s of solids) {
      if (skip && s.fs.some(g => g.rig && g.rig.includes(skip))) continue;
      if (p[0] < s.lo[0] || p[0] > s.hi[0] || p[1] < s.lo[1] || p[1] > s.hi[1] || p[2] < s.lo[2] || p[2] > s.hi[2]) continue;
      let d = Infinity;
      for (const g of s.fs) { d = Math.min(d, g.d - dot(g.n, p)); if (d <= best) break; }
      if (d > best) best = d;
    }
    return best;
  };
  // Tourelles et coupoles : une arme qu'elles portent ne doit pas traverser la caisse en tournant
  for (const j of faces.joints) {
    if (j.weapon || !j.yaw || !j.pivot) continue;
    const pts = faces.filter(f => f.arm && f.rig && f.rig.includes(j)).flatMap(f => f.pts);
    if (!pts.length) continue;
    const hits = yaw => {
      let n = 0;
      for (const p of pts) if (depth(rod(p.map((x, i) => x - j.pivot[i]), UP, yaw * Math.PI / 180).map((x, i) => x + j.pivot[i]), j) > MARGIN) n++;
      return n;
    };
    const base = hits(0);
    const reach = (dir, limit) => {
      let free = 0;
      for (let a = STEP; a <= Math.abs(limit) + 1e-9; a += STEP) { if (hits(dir * a) > base) break; free = a; }
      return free;
    };
    const lo = -reach(-1, j.yaw[0]), hi = reach(1, j.yaw[1]);
    if (lo !== j.yaw[0] || hi !== j.yaw[1]) { j.yaw = [lo, hi]; j.limited = true; j.src = (j.src ? j.src + ' ' : '') + '(réduit pour éviter les collisions)'; }
  }
  for (const j of faces.joints) {
    if (!j.weapon) continue;
    const pts = faces.filter(f => f.arm && f.rig && f.rig[0] === j).flatMap(f => f.pts)
      .filter(p => Math.hypot(p[0] - j.pivot[0], p[1] - j.pivot[1], p[2] - j.pivot[2]) > 60); // la rotule est dans son masque
    if (!pts.length) continue;
    // nombre de points en collision pour un angle de direction et un site réels
    const hits = (yaw, pitch) => {
      let n = 0;
      for (const p of pts) {
        const v = rod(rod(p.map((x, i) => x - j.pivot[i]), j.axis, (pitch - j.rest) * Math.PI / 180), UP, yaw * Math.PI / 180);
        if (depth(v.map((x, i) => x + j.pivot[i])) > MARGIN) n++;
      }
      return n;
    };
    const base = hits(0, j.rest);
    // Balaie depuis la position dessinée jusqu'à la première collision nouvelle ; renvoie l'angle libre le plus éloigné
    const reach = (axis, dir, limit) => {
      let free = 0;
      for (let a = STEP; a <= Math.abs(limit - (axis === 'yaw' ? 0 : j.rest)) + 1e-9; a += STEP) {
        const [yaw, pitch] = axis === 'yaw' ? [dir * a, j.rest] : [0, j.rest + dir * a];
        if (hits(yaw, pitch) > base) break;
        free = a;
      }
      return free;
    };
    const fit = (axis, src, lim) => {
      if (!lim) return lim;
      const origin = axis === 'yaw' ? 0 : j.rest;
      const lo = lim[0] < origin ? origin - reach(axis, -1, lim[0]) : lim[0], hi = lim[1] > origin ? origin + reach(axis, 1, lim[1]) : lim[1];
      return hi - lo < MIN ? null : [Math.max(lo, lim[0]), Math.min(hi, lim[1])];
    };
    const yaw = fit('yaw', j.yawSrc, j.yaw), pitch = fit('pitch', j.pitchSrc, j.pitch);
    const diff = (a, b) => JSON.stringify(a) !== JSON.stringify(b);
    if (diff(yaw, j.yaw)) { j.yaw = yaw; j.limited = true; }
    if (diff(pitch, j.pitch)) { j.pitch = pitch; j.limited = true; }
    if (j.limited) j.src = [j.yaw && j.yawSrc, j.pitch && j.pitchSrc].filter(Boolean).join(' / ') + ' (réduit pour éviter les collisions)';
  }
  return faces;
}
