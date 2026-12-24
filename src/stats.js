// Page de statistiques : tout est recalculé depuis le catalogue, rien à tenir à jour.
import { INFO, TYPES, FAMILY, FAMILY_NAMES, ORDER, ERAS, era, nation } from './data/tanks.js';
import { WEAPONS } from './data/weapons.js';
import { MODELLED, FROM_IMAGES } from './data/plans.js';
import { flagSVG } from './data/flags.js';

const STATUSES = ['Prototype', 'Projet'];
const count = (list, key) => list.reduce((map, x) => { for (const k of [key(x)].flat()) map.set(k, (map.get(k) || 0) + 1); return map; }, new Map());
const types = m => TYPES[m].filter(t => !STATUSES.includes(t));

export function initStats(page, versions, kinds) {
  // Une entrée par version affichée au catalogue (mâle et femelle comptent chacune)
  const models = versions.map(v => v.m), family = m => FAMILY[m] || m;
  const families = count(models, family), nations = ORDER.filter(n => models.some(m => nation(m) === n));
  const total = list => new Set(list.map(family)).size;

  // Tableau à une valeur par ligne : la barre reprend le nombre, écrit à côté
  const bars = (title, head, rows) => {
    const max = Math.max(1, ...rows.map(r => r[1]));
    return `<section><h2>${title}</h2><div class="scroll"><table><thead><tr><th>${head}</th><th>Nombre</th><th aria-hidden="true"></th></tr></thead><tbody>`
      + rows.map(([label, n]) => `<tr><th scope="row">${label}</th><td>${n}</td><td class="bar"><i style="width:${n / max * 100}%"></i></td></tr>`).join('')
      + '</tbody></table></div></section>';
  };
  const flag = n => flagSVG(n, Math.min(...models.filter(m => nation(m) === n).map(m => INFO[m][1]).filter(Boolean)));

  // Catégorie × pays : le fond suit le nombre (une seule teinte)
  const cross = () => {
    const cats = [...count(models, types)].sort((a, b) => b[1] - a[1]);
    const cell = (c, n) => models.filter(m => types(m).includes(c) && nation(m) === n).length;
    const max = Math.max(...cats.flatMap(([c]) => nations.map(n => cell(c, n))));
    return `<section class="wide"><h2>Catégorie par pays</h2><div class="scroll"><table class="cross"><thead><tr><th>Catégorie</th>`
      + nations.map(n => `<th title="${n}">${flag(n)}<span>${n}</span></th>`).join('') + '<th>Total</th></tr></thead><tbody>'
      + cats.map(([c, all]) => `<tr><th scope="row">${c}</th>` + nations.map(n => {
        const v = cell(c, n);
        return `<td style="--v:${v / max}">${v || ''}</td>`;
      }).join('') + `<td><b>${all}</b></td></tr>`).join('')
      + '</tbody></table></div><p>Un véhicule à deux catégories (char léger et radio, par exemple) compte dans les deux.</p></section>';
  };

  const years = models.map(m => INFO[m][1]).filter(Boolean), byYear = count(years, y => y);
  const span = Array.from({ length: Math.max(...years) - Math.min(...years) + 1 }, (_, i) => Math.min(...years) + i);
  const big = [...families].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
  const tiles = [
    ['Versions modélisées', models.length], ['Familles', families.size], ['Sous-versions', models.length - families.size],
    ['Pays', nations.length], ['Fiches d’armes', Object.keys(WEAPONS).length],
    ['Modélisées avec plan', models.filter(m => MODELLED.has(m)).length], ['Reconstruites d’après images', models.filter(m => FROM_IMAGES.has(m)).length],
  ];

  page.querySelector('.stats').innerHTML = `<ul class="tiles">${tiles.map(([label, n]) => `<li><b>${n}</b><span>${label}</span></li>`).join('')}</ul>`
    + cross()
    + bars('Par pays (versions)', 'Pays', nations.map(n => [`${flag(n)} ${n}`, models.filter(m => nation(m) === n).length]).sort((a, b) => b[1] - a[1]))
    + bars('Par pays (familles)', 'Pays', nations.map(n => [`${flag(n)} ${n}`, total(models.filter(m => nation(m) === n))]).sort((a, b) => b[1] - a[1]))
    + bars('Par année', 'Année', span.map(y => [y, byYear.get(y) || 0]))
    + bars('Par époque', 'Époque', ERAS.map(([name]) => [name, models.filter(m => era(m) === name).length]).filter(r => r[1]))
    + bars('Par statut', 'Statut', [['Série', models.filter(m => !TYPES[m].some(t => STATUSES.includes(t))).length], ...STATUSES.map(s => [s, models.filter(m => TYPES[m].includes(s)).length])])
    + bars('Familles à plusieurs versions', 'Famille', big.map(([m, n]) => [`<a href="#famille/${m}">${FAMILY_NAMES[m] || INFO[m][0]}</a>`, n]))
    + bars('Armes par type', 'Type', [...count(Object.values(WEAPONS), w => kinds[w.kind])].sort((a, b) => b[1] - a[1]));
}
