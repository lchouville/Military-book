// Modèle 3D à faire tourner : glisser (ou flèches du clavier) pour tourner, bouton pour la rotation automatique.
// Renvoie [svg, bouton]. Le modèle est recentré et mis à l'échelle pour tenir sous tous les angles dans width × height.
import { build, view, paint as draw2d, surface } from './engine/render.js';

// Éclaté : chaque pièce s'écarte du centre, un peu en longueur, beaucoup en hauteur et en largeur (l'axe du tube est x).
// shortcut: écartement géométrique, pas un démontage réel ; à saisir pièce par pièce si une notice de l'arme est reprise.
export function spread(faces, t) {
  if (!t) return faces;
  const mean = list => [0, 1, 2].map(i => list.reduce((a, p) => a + p[i], 0) / list.length), own = f => f.piece ?? f.of?.piece;
  const groups = new Map();
  for (const f of faces) (groups.get(own(f)) || groups.set(own(f), []).get(own(f))).push(...f.pts);
  const mid = mean(faces.flatMap(f => f.pts)), move = new Map([...groups].map(([k, pts]) => [k, mean(pts).map((v, i) => (v - mid[i]) * t * [.5, 2.5, 2.5][i])]));
  return faces.map(f => { const m = move.get(own(f)), pts = f.pts.map(p => p.map((v, i) => v + m[i])); return { ...f, pts, d: f.n[0] * pts[0][0] + f.n[1] * pts[0][1] + f.n[2] * pts[0][2] }; });
}

export function turntable(faces, paint, label, width = 600, height = 360, explodable = false) {
  let root, k0;
  // recentre et remet à l'échelle : l'éclaté change l'encombrement
  const frame = list => {
    const pts = list.flatMap(f => f.pts), mid = [0, 1, 2].map(i => (Math.min(...pts.map(p => p[i])) + Math.max(...pts.map(p => p[i]))) / 2);
    const shifted = list.map(f => { const q = f.pts.map(p => p.map((v, i) => v - mid[i])); return { ...f, pts: q, d: f.n[0] * q[0][0] + f.n[1] * q[0][1] + f.n[2] * q[0][2] }; });
    const all = shifted.flatMap(f => f.pts), rh = Math.max(...all.map(p => Math.hypot(p[0], p[2]))), rv = Math.max(...all.map(p => Math.abs(p[1])));
    k0 = Math.min((width / 2 - 8) / rh, (height / 2 - 8) / (rv + rh * 0.3));
    root = build(shifted);
  };
  frame(faces);
  const svg = Object.assign(document.createElement('canvas'), { tabIndex: 0 });
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', `${label} : glisser pour tourner`);
  svg.style.cssText = 'width:100%;touch-action:none;cursor:grab';
  let yaw = 25, pitch = 10, zoom = 1, timer = 0, last;
  const draw = () => { draw2d(surface(svg, width, height), view(yaw, pitch, k0 * zoom, width / 2, height / 2, root, paint)); };
  const zoomBy = f => { zoom = Math.max(.6, Math.min(6, zoom * f)); draw(); };
  svg.onwheel = e => { e.preventDefault(); zoomBy(e.deltaY < 0 ? 1.15 : 1 / 1.15); };
  const tilt = d => { pitch = Math.max(-10, Math.min(35, pitch + d)); };
  svg.onpointerdown = e => { last = e; svg.setPointerCapture(e.pointerId); svg.style.cursor = 'grabbing'; };
  svg.onpointerup = svg.onpointercancel = () => { last = null; svg.style.cursor = 'grab'; };
  svg.onpointermove = e => { if (!last) return; yaw += (e.clientX - last.clientX) * .6; tilt((e.clientY - last.clientY) * .4); last = e; draw(); };
  svg.onkeydown = e => { const d = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, 4], ArrowDown: [0, -4] }[e.key]; if (e.key === '+' || e.key === '-') return zoomBy(e.key === '+' ? 1.2 : 1 / 1.2); if (!d) return; e.preventDefault(); yaw += d[0]; tilt(d[1]); draw(); };
  const spin = Object.assign(document.createElement('button'), { type: 'button', textContent: 'Rotation auto' });
  spin.setAttribute('aria-pressed', 'false');
  const tick = () => { if (!svg.getClientRects().length) { spin.setAttribute('aria-pressed', 'false'); return; } yaw += 1; draw(); timer = requestAnimationFrame(tick); };   // s'arrête si la fiche est quittée
  spin.onclick = () => { const on = spin.getAttribute('aria-pressed') !== 'true'; spin.setAttribute('aria-pressed', on); cancelAnimationFrame(timer); if (on) tick(); };
  const button = (text, label, f) => Object.assign(document.createElement('button'), { type: 'button', textContent: text, title: label, ariaLabel: label, onclick: () => zoomBy(f) });
  const controls = Object.assign(document.createElement('div'), { className: 'turn-controls' });
  controls.append(spin, button('−', 'Dézoomer', 1 / 1.25), button('+', 'Zoomer', 1.25));
  if (explodable) {
    const slider = Object.assign(document.createElement('input'), { type: 'range', min: 0, max: 100, value: 0 });
    slider.oninput = () => { frame(spread(faces, slider.value / 100)); draw(); };
    const tag = document.createElement('label');
    tag.append('Éclaté ', slider);
    controls.append(tag);
  }
  draw();
  return [svg, controls];
}
