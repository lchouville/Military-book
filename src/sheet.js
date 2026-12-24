// Fiches techniques : sheets.json par modèle (complété par « modele-male » / « modele-femelle »).
import { loadJSON } from './utils/jsonloader.js';
import { INFO, TYPES, slug, nation } from './data/tanks.js';
import { planTags } from './data/plans.js';
import { WEAPONS, mounts } from './data/weapons.js';
import { usersGrid } from './data/flags.js';

const FIELDS = {
  name: 'Désignation', surname: 'Surnom', nation: 'Nation', date: 'Conception', type: 'Type', crew: 'Équipage', roles: 'Rôles',
  manufacturer: 'Constructeur', built: 'Exemplaires', period: 'Essais / production', service: 'Service', users: 'Pays utilisateurs',
  mass: 'Masse (t)', length: 'Longueur (m)', width: 'Largeur (m)', height: 'Hauteur (m)', armour: 'Blindage (mm)',
  engine: 'Moteur', speed: 'Vitesse max (km/h)', transmission: 'Transmission', suspension: 'Suspension', armament: 'Armement', weapons: 'Fiches d’armes', arcs: 'Débattement', plans: 'Plans'
};

let sheets = {};
export let families = {}; // histoire et sources de chaque famille
try {
  const [all, willie, texts] = await Promise.all(['sheets', 'hull/little-willie', 'families'].map(name => loadJSON(`src/data/${name}.json`)));
  families = texts;
  sheets = { ...all, willie: willie.info };
  console.assert(Object.keys(INFO).every(m => sheets[m]), 'fiche manquante');
} catch (error) {
  console.error(error); // la page reste utilisable avec les seules données du catalogue
}

export function fillSheet(dl, v) {
  const carried = mounts(v.m, v.male);
  const info = {
    weapons: carried.map(([id]) => WEAPONS[id].name), arcs: carried.filter(c => c[2]).map(([id, , arc]) => `${WEAPONS[id].name} : ${arc}`),
    date: INFO[v.m][1], ...sheets[v.m], ...sheets[slug(v)], type: TYPES[v.m], nation: nation(v.m), armament: v.arms, plans: planTags(slug(v)).map(([label]) => label) };
  dl.replaceChildren(...Object.entries(FIELDS).flatMap(([field, label]) => {
    const value = [info[field]].flat().filter(x => x && x !== 'N/A').join(' – ');
    if (!value) return [];
    const dt = document.createElement('dt'), dd = document.createElement('dd');
    dt.textContent = label;
    if (field === 'type' || field === 'roles') dd.append(...info[field].map(t => Object.assign(document.createElement('span'), { className: 'tag', textContent: t })));
    else if (field === 'plans') dd.append(...planTags(slug(v)).map(([text, kind]) => Object.assign(document.createElement('span'), { className: `tag ${kind}`, textContent: text })));
    else if (field === 'weapons') {
      dt.className = dd.className = 'wide';
      const ul = Object.assign(document.createElement('ul'), { className: 'cards weapons' });
      ul.append(...carried.map(([id, n]) => {
        const li = document.createElement('li'), a = Object.assign(document.createElement('a'), { href: `#armes/${id}` });
        const img = Object.assign(document.createElement('img'), { className: 'view', src: `img/arme-${id}.webp`, alt: '', loading: 'lazy', decoding: 'async' });
        a.append(img, Object.assign(document.createElement('h2'), { textContent: (n ? `${n} × ` : '') + WEAPONS[id].name }));
        li.append(a);
        return li;
      }));
      dd.append(ul);
    }
    else if (field === 'arcs') dd.append(...info.arcs.map(text => Object.assign(document.createElement('div'), { textContent: text })));
    else if (field === 'users') { dt.className = dd.className = 'wide'; dd.append(usersGrid(value, INFO[v.m][1])); }
    else dd.textContent = value;
    return [dt, dd];
  }));
}
