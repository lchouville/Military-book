// Fiche d'une arme (#armes/<id>), dans le même cadre que la page d'une famille. La liste (#armes) est dans menu.js.
import { WEAPONS, mounts, PAINT } from './data/weapons.js';
import { AMMO, ammoOf } from './data/ammo.js';
import { usersGrid } from './data/flags.js';
import { weaponPlanTags } from './data/plans.js';
import { FAMILY } from './data/tanks.js';
import { build, view, paint, surface } from './engine/render.js';
import { USAGE, POSITIONS, ARTY_CAPTIONS, support } from './data/usage.js';
import { turntable } from './turntable.js';
import { weaponFaces, mountedWeaponFaces, wielderFaces, carryFaces, cartFaces, batteryFaces } from './engine/models.js';
import { outfit, eras } from './data/uniforms.js';


// Modèle 3D de l'arme seule, ou de l'arme tenue selon la position ('portage' : trois hommes en marche)
function model(id, mode) {
  const { nation } = WEAPONS[id], use = USAGE[id];
  if (!mode) return weaponFaces(id);
  const uni = outfit(nation, Math.min(1, eras(nation).length - 1), 'Fantassin');
  if (mode === 'batterie') return batteryFaces(uni, id, use.cat, use.trail);
  if (mode === 'cart') return cartFaces(uni, id, use.len);
  return mode === 'portage' ? carryFaces(uni, id, use.len, support(id)) : wielderFaces(uni, id, mode, use.len, use.crew?.includes(mode), use.water);
}
const spinning = (id, mode, label, wide) => turntable(model(id, mode), PAINT[WEAPONS[id].nation], label, wide ? 900 : 600, 360, !mode);

const FIELDS = {
  nation: 'Nation', designed: 'Conception', produced: 'Production', served: 'Service', users: 'Pays utilisateurs', calibre: 'Calibre', mass: 'Masse', filling: 'Explosif', length: 'Longueur', barrel: 'Canon', velocity: 'Vitesse initiale',
  rate: 'Cadence', range: 'Portée', feed: 'Alimentation', cooling: 'Refroidissement'
};
const el = (tag, props, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};

// Rend des faces 3D dans un <svg> : glisser pour tourner (un doigt), pincer ou molette pour zoomer.
// `state` (yaw, pitch, zoom) et `group` (liste des fonctions de dessin) sont partagés entre toutes les vues
// d'une même fiche : tourner ou zoomer l'une tourne et zoome toutes les autres, depuis la même position de départ.
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
function render3d(faces, m, w, h, state, group) {
  const svg = document.createElement('canvas');
  svg.setAttribute('class', 'view');
  svg.tabIndex = 0;
  const tree = build(faces);
  // Centre et rayon englobant fixes : l'échelle ne doit pas changer quand on tourne, seulement avec le zoom.
  const pts = faces.flatMap(f => f.pts);
  const c = [0, 1, 2].map(i => (Math.min(...pts.map(p => p[i])) + Math.max(...pts.map(p => p[i]))) / 2);
  const r = Math.max(...pts.map(p => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])));
  const draw = () => {
    const { yaw, pitch, zoom } = state;
    const a = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
    const R = [Math.cos(a), 0, Math.sin(a)], U = [Math.sin(a) * Math.sin(p), Math.cos(p), -Math.cos(a) * Math.sin(p)];
    const k = Math.min(w, h) / (2 * r) * .92 * zoom;
    const cx = R[0] * c[0] + R[1] * c[1] + R[2] * c[2], cy = -(U[0] * c[0] + U[1] * c[1] + U[2] * c[2]);
    paint(surface(svg, w, h), view(yaw, pitch, k, w / 2 - cx * k, h / 2 - cy * k, tree, m, false, .45));
  };
  draw();
  group.push(draw);
  const notify = () => group.forEach(fn => fn());
  const ptr = new Map();
  svg.onpointerdown = e => { svg.setPointerCapture(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); };
  svg.onpointermove = e => {
    const old = ptr.get(e.pointerId);
    if (!old) return;
    const other = [...ptr].find(([pid]) => pid !== e.pointerId);
    ptr.set(e.pointerId, [e.clientX, e.clientY]);
    if (other) {
      const o = other[1], d0 = Math.hypot(old[0] - o[0], old[1] - o[1]), d1 = Math.hypot(e.clientX - o[0], e.clientY - o[1]);
      if (d0 > 0) { state.zoom = clamp(state.zoom * d1 / d0, .4, 5); notify(); }
    } else {
      state.yaw += (e.clientX - old[0]) * .5;
      state.pitch = clamp(state.pitch + (e.clientY - old[1]) * .5, -90, 90);
      notify();
    }
  };
  svg.onpointerup = svg.onpointercancel = e => ptr.delete(e.pointerId);
  svg.addEventListener('wheel', e => { e.preventDefault(); state.zoom = clamp(state.zoom * Math.exp(-e.deltaY * .001), .4, 5); notify(); }, { passive: false });
  return svg;
}

// Tourne un nuage de faces pour amener sa direction `dir` sur l'axe x (celui du modèle détaillé).
function align(faces, dir) {
  const u = dir;
  let v = [-u[2], 0, u[0]], vl = Math.hypot(...v);
  v = vl > 1e-6 ? v.map(x => x / vl) : [0, 0, 1];
  const w = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const T = p => [p[0] * u[0] + p[1] * u[1] + p[2] * u[2], p[0] * v[0] + p[1] * v[1] + p[2] * v[2], p[0] * w[0] + p[1] * w[1] + p[2] * w[2]];
  return faces.map(f => ({ ...f, pts: f.pts.map(T), n: T(f.n) }));
}

// Base = modèle détaillé (fullWeapon/ARMS3D), sur lequel on greffe la monture (rotule/masque) telle que dessinée
// par le véhicule, mise à l'échelle du modèle détaillé (pas celle, très variable, du dessin simplifié du véhicule).
function graftMount(detailed, mounted, frac = .35) {
  // Le pied-support dessiné par défaut sous l'arme (chargeur ou caisse à munitions posés au sol) n'a plus lieu
  // d'être une fois la vraie monture du véhicule greffée : on retire ce qui pend loin sous l'axe de l'arme.
  detailed = detailed.filter(f => !f.pts.every(p => p[1] < -18));
  const collar = mounted.filter(f => f.armMount), dir = mounted[0]?.armDir;
  if (!collar.length || !dir) return detailed;
  const local = align(collar, dir), pts = local.flatMap(f => f.pts), n = pts.length;
  // Centre du collier dans son propre repère : il doit être recentré sur l'axe du tube, pas juste repositionné en x.
  const cx = pts.reduce((s, p) => s + p[0], 0) / n, cy = pts.reduce((s, p) => s + p[1], 0) / n, cz = pts.reduce((s, p) => s + p[2], 0) / n;
  const cr = Math.max(...pts.map(p => Math.hypot(p[1] - cy, p[2] - cz)));
  if (!cr) return detailed;

  // Position de la greffe sur le canon, en fraction de sa longueur depuis la bouche (0) vers la crosse (1) : la
  // géométrie du véhicule (échelle arbitraire, tube raccourci au jugé) ne permet pas de la déduire automatiquement
  // — shortcut : fraction fixe par défaut (0,35, « milieu avant »), à préciser par arme montée dans MOUNTS au besoin.
  const dpts = detailed.flatMap(f => f.pts), dxs = dpts.map(p => p[0]), dx0 = Math.min(...dxs), dx1 = Math.max(...dxs), span = dx1 - dx0;
  const targetX = dx0 + frac * span;
  // Taille du collier : une fraction fixe de la longueur totale plutôt qu'une mesure locale, trop sensible
  // aux détails voisins (ailettes, poignées) d'une arme à l'autre.
  const scale = span * .045 / cr;

  const grafted = local.map(f => ({ ...f, pts: f.pts.map(p => [targetX + (p[0] - cx) * scale, (p[1] - cy) * scale, (p[2] - cz) * scale]) }));
  return [...detailed, ...grafted];
}

// Les véhicules qui montent cette arme, groupés par système de fixation (texte de débattement identique).
function mountGroups(id, users) {
  const groups = new Map();
  for (const v of users) {
    const [, a, b, frac] = mounts(v.m, v.male).find(([w]) => w === id);
    const count = typeof a === 'number' ? a : null, note = count === null ? a : b;
    const key = note || '';
    if (!groups.has(key)) groups.set(key, { note, frac, items: [] });
    groups.get(key).items.push({ v, count });
  }
  return [...groups.values()];
}

function row(id, versions) {
  const arm = WEAPONS[id];
  const users = versions.filter(v => mounts(v.m, v.male).some(([w]) => w === id));
  const positions = [...(USAGE[id]?.modes || []), ...(USAGE[id] && support(id) ? ['portage'] : []), ...(USAGE[id]?.cart ? ['cart'] : [])];
  // Position de départ commune aux vues de montage de la fiche.
  const state = { yaw: 35, pitch: 20, zoom: 1 }, group = [];
  return el('li', positions.length ? { className: 'with-gallery' } : {},
    el('div', { className: 'picture' }, ...spinning(id, '', arm.name, true)),
    el('div', {},
      ...(arm.family ? [el('h2', {}, arm.name)] : []),
      el('dl', {}, ...Object.entries(FIELDS).filter(([field]) => arm[field])
        .flatMap(([field, label]) => field === 'users'
        ? [el('dt', { className: 'wide' }, label), el('dd', { className: 'wide' }, usersGrid(arm[field], arm.year))]
        : [el('dt', {}, label), el('dd', {}, arm[field])])),
      el('p', { className: 'tags' }, ...weaponPlanTags(id).map(([text, kind]) => el('span', { className: `tag ${kind}` }, text))),
      el('p', {}, arm.history),
      ...ammoOf(id).map(a => el('p', { className: 'tags' }, 'Munitions : ', el('a', { className: 'tag', href: `#munition/${a}` }, AMMO[a].name), ` ${AMMO[a].types.map(t => t[0]).join(', ')}`)),
      ...(users.length ? [el('p', { className: 'tags' }, arm.planned ? 'Prévu sur :' : 'Monté sur :')] : []),
      ...mountGroups(id, users).map(({ note, frac, items }) => {
        const first = items[0].v;
        const mounted = mountedWeaponFaces(first.m, first.male, id);
        const shown = graftMount(weaponFaces(id), mounted, frac);
        return el('div', { className: 'mount-group' },
          el('div', { className: 'mount-list' },
            ...(note ? [el('p', { className: 'note' }, note)] : []),
            el('ul', {}, ...items.map(({ v, count }) => el('li', {},
              el('a', { href: `#famille/${FAMILY[v.m] || v.m}` }, (count ? `${count} × ` : '') + v.name))))),
          render3d(shown, PAINT[arm.nation], 260, 180, state, group));
      }),
      el('p', { className: 'note' }, 'Sources : ', ...arm.sources.map(([label, href]) => el('a', { href, target: '_blank', rel: 'noopener' }, `${label} `)))),
    ...(positions.length ? [el('div', { className: 'gallery' }, ...positions.map(mode => { const caption = mode === 'batterie' ? `${WEAPONS[id].name}, ${ARTY_CAPTIONS[USAGE[id].cat][0].toLowerCase()}${ARTY_CAPTIONS[USAGE[id].cat].slice(1)}` : POSITIONS[mode] + (USAGE[id].crew?.includes(mode) ? ', avec son servant' : ''); return el('figure', {}, ...spinning(id, mode, caption), el('figcaption', {}, caption)); }))] : []));
}

// Fiche d'une famille de munitions (#munition/<id>) : ses types (modèle 3D et précisions), ses cotes et les armes qui la tirent.
const CHARGES = { fixed: 'douille sertie à l’obus, capsule au culot', case: 'douille métallique séparée de l’obus', 'case?': 'douille séparée (supposée, sans source)', bag: 'gargousse de poudre (pièce BL, sans douille)', 'bag?': 'gargousse de poudre (supposée, sans source)' };
export function showAmmo(page, path) {
  const id = path.split('/')[0], ammo = AMMO[id];
  if (!ammo) return;
  const mm = v => `${String(v).replace('.', ',')} mm`, d = ammo.dims;
  const charge = !d && !ammo.bomb && (ammo.charge || (ammo.shell.case ? 'fixed' : ''));
  const rows = [['Nature', ammo.kind], ['Conception', ammo.designed], ['Étui', ammo.rim], ['Charge', CHARGES[charge]],
    ...(d ? [['Diamètre de la balle', mm(d.d)], ['Diamètre au collet', mm(d.n)], ...(d.s && !ammo.noShoulder ? [['À l’épaulement', mm(d.s)]] : []), ['À la base', mm(d.b)], ['Au bourrelet', mm(d.r)], ['Longueur d’étui', mm(d.c)], ['Longueur totale', mm(d.l)]]
      : [['Calibre', mm(ammo.shell.d)]])].filter(([, value]) => value);
  page.querySelector('h1').textContent = ammo.name;
  page.querySelector('p').textContent = `${ammo.kind} · ${ammo.types.length} type${ammo.types.length > 1 ? 's' : ''}`;
  page.querySelector('.history').replaceChildren();
  page.querySelector('.note').hidden = false;
  page.querySelector('.sources').hidden = true;
  page.querySelector('.rows').replaceChildren(
    el('li', {}, el('div', {},
      el('dl', {}, ...rows.flatMap(([label, value]) => [el('dt', {}, label), el('dd', {}, value)])),
      el('p', { className: 'note' }, d ? 'Couleur de pointe : celle citée dans le texte du type ; sinon un repère (rouge traçante, noir perforante, bleu incendiaire, jaune explosive).' : 'Modèles 3D schématiques : formes, couleurs et bandes ne sont pas sourcées.'),
      ...(ammo.history ? [el('p', {}, ammo.history)] : []),
      el('p', { className: 'tags' }, 'Tirés par :', ...ammo.arms.map(a => el('a', { className: 'tag', href: `#armes/${a}` }, WEAPONS[a].name))),
      ...(ammo.sources.length ? [el('p', { className: 'note' }, 'Sources : ', ...ammo.sources.map(([label, href]) => el('a', { href, target: '_blank', rel: 'noopener' }, `${label} `)))] : []))),
    ...ammo.types.map(([name, text], i) => el('li', {},
      el('div', { className: 'picture' }, ...turntable(weaponFaces(`ammo-${id}-${i}`), PAINT.France, `${ammo.name}, ${name}`, 900, 360)),
      el('div', {}, el('h2', {}, name), ...(text ? [el('p', {}, text)] : [])))));
  return ammo.name;
}

export function showWeapon(page, versions, id) {
  const arm = WEAPONS[id];
  if (!arm) return;
  const members = arm.family ? Object.keys(WEAPONS).filter(i => WEAPONS[i].family === arm.family).sort((a, b) => WEAPONS[a].year - WEAPONS[b].year) : [id];
  const title = arm.family || arm.name;
  page.querySelector('h1').textContent = title;
  page.querySelector('p').textContent = `${arm.nation} · ${arm.year}`;
  page.querySelector('.history').replaceChildren();
  page.querySelector('.note').hidden = false;
  page.querySelector('.sources').hidden = true;
  page.querySelector('.rows').replaceChildren(...members.map(i => row(i, versions)));
  return title;
}
