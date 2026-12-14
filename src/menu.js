// Menu principal (une carte par famille) et page de famille.
import { fillSheet, families as texts } from './sheet.js';
import { planTags, weaponPlanTags } from './data/plans.js';
import { showWeapon } from './weapons.js';
import { INFO, TYPES, FAMILY, FAMILY_NAMES, ORDER, NATION_WORDS, single, slug, nation, plain } from './data/tanks.js';
import { WEAPONS } from './data/weapons.js';
import { flagSVG } from './data/flags.js';

const PAGE = 18; // cartes chargées à chaque fois qu'on atteint le bas

const unique = values => [...new Set(values)].sort();
const period = list => unique(list.map(v => INFO[v.m][1]).filter(Boolean)).filter((y, i, all) => !i || i === all.length - 1).join('–');
const types = list => unique(list.flatMap(v => TYPES[v.m]));
const chips = list => `<p class="tags">${list.map(t => `<span class="tag">${t}</span>`).join('')}</p>`;
const plans = v => `<p class="tags">${planTags(slug(v)).map(([text, kind]) => `<span class="tag ${kind}">${text}</span>`).join('')}</p>`;
const weaponPlans = id => `<p class="tags">${weaponPlanTags(id).map(([text, kind]) => `<span class="tag ${kind}">${text}</span>`).join('')}</p>`;
const flag = (n, year) => `<p>${flagSVG(n, year)}${n}</p>`;

const KINDS = { canon: 'Canon', mg: 'Mitrailleuse' };
// Les armes, rangées comme les véhicules : par nation, puis par année.
const weaponEntries = () => Object.entries(WEAPONS)
  .sort(([, a], [, b]) => ORDER.indexOf(a.nation) - ORDER.indexOf(b.nation) || a.year - b.year)
  .map(([id, arm]) => {
    const card = document.createElement('li');
    card.innerHTML = `<a href="#armes/${id}"><img class="view" src="img/arme-${id}.svg" alt="" loading="lazy" decoding="async">`
      + `<h2>${arm.name}</h2>${flag(arm.nation, arm.year)}<p>${arm.year}</p>${chips([KINDS[arm.kind]])}${weaponPlans(id)}</a>`;
    const words = plain(`${arm.name} ${arm.calibre} ${KINDS[arm.kind]} ${NATION_WORDS[arm.nation]}`).split(/[^a-z0-9*]+/).filter(Boolean);
    return { card, items: [{ words, nation: arm.nation, year: arm.year, tags: [KINDS[arm.kind]] }] };
  });

// Liste de cartes filtrable (recherche, nation, période, étiquettes), chargée par paquets.
// Une carte reste si au moins un de ses éléments répond à tous les critères.
function catalogue(root, matches, entries, [noun, none]) {
  const form = root.querySelector('form'), more = root.querySelector('.more');
  const { q, nation: nationSelect, from, to } = form.elements;
  const items = entries.flatMap(e => e.items);
  nationSelect.append(...ORDER.filter(n => items.some(i => i.nation === n)).map(n => new Option(n)));
  const tags = unique(items.flatMap(i => i.tags)).map(t => {
    const button = Object.assign(document.createElement('button'), { type: 'button', className: 'tag', textContent: t });
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => { button.setAttribute('aria-pressed', button.getAttribute('aria-pressed') !== 'true'); restart(); };
    return button;
  });
  form.querySelector('.tags').append(...tags);
  const years = items.map(i => i.year).filter(Boolean);
  from.placeholder = from.min = to.min = Math.min(...years);
  to.placeholder = from.max = to.max = Math.max(...years);
  root.querySelector('.cards').append(...entries.map(e => e.card));

  let limit = PAGE;
  const bottom = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    limit += PAGE;
    filter();
  }, { root, rootMargin: '200px' });

  function filter() {
    let count = 0;
    const wanted = tags.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent);
    for (const { card, items } of entries) {
      const ok = items.some(i => matches(i, q.value)
        && (!nationSelect.value || i.nation === nationSelect.value)
        && wanted.every(t => i.tags.includes(t))
        && (!from.value || i.year >= +from.value)
        && (!to.value || i.year <= +to.value));
      card.hidden = !ok || count >= limit;
      count += ok;
    }
    root.querySelector('.count').textContent = count ? `${count} ${noun}${count > 1 ? 's' : ''}` : none;
    // Réobserver relance le chargement si le bas est toujours visible.
    bottom.unobserve(more);
    if (count > limit) bottom.observe(more);
  }
  const restart = () => { limit = PAGE; filter(); };
  form.addEventListener('input', restart);
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('reset', () => { tags.forEach(b => b.setAttribute('aria-pressed', 'false')); setTimeout(restart); }); // les champs sont vidés après l'événement
  filter();
}

export function initMenu(versions, matches) {
  // Famille représentée par sa version la plus connue (la version mâle pour le Mark IV).
  const shown = versions.filter(v => !FAMILY[v.m] && (single(v.m) || v.male));
  const families = shown.map(v => versions.filter(w => (FAMILY[w.m] || w.m) === v.m));
  const title = v => FAMILY_NAMES[v.m] || v.name;

  function card(v, list, href, name, ...lines) {
    const li = document.createElement('li');
    li.innerHTML = `<a href="${href}"><img class="view" src="img/${slug(v)}.svg" alt="" loading="lazy" decoding="async">`
      + `<h2>${name}</h2>${flag(nation(v.m), INFO[v.m][1])}${lines.map(line => `<p>${line}</p>`).join('')}${chips(types(list))}${plans(v)}</a>`;
    return li;
  }

  catalogue(document.getElementById('menu'), matches, shown.map((v, i) => {
    const count = families[i].length;
    return {
      card: card(v, families[i], `#famille/${v.m}`, title(v), period(families[i]), ...(count > 1 ? [`${count} versions`] : [])),
      items: families[i].map(w => ({ m: w.m, words: w.words, nation: nation(w.m), year: INFO[w.m][1], tags: TYPES[w.m] }))
    };
  }), ['famille', 'Aucun véhicule ne correspond.']);
  catalogue(document.getElementById('arsenal'), matches, weaponEntries(), ['arme', 'Aucune arme ne correspond.']);

  const page = document.getElementById('family');

  // Une ligne par version : fiche et image (un tiers), côtés alternés par la CSS.
  function row(v) {
    const li = document.createElement('li');
    li.innerHTML = `<a class="picture" href="#${slug(v)}"><img src="img/${slug(v)}.svg" alt="${v.name} : voir en 3D" loading="lazy" decoding="async"></a>`
      + `<div><h2><a href="#${slug(v)}">${v.name}</a></h2><dl></dl></div>`;
    fillSheet(li.querySelector('dl'), v);
    return li;
  }
  // Remplit la page d'une famille ; renvoie son nom, ou rien si elle n'existe pas.
  return function showFamily(id) {
    const arm = id.startsWith('armes/');
    page.querySelector('.back').href = arm ? '#armes' : '#';
    page.querySelector('.back').textContent = arm ? '← Toutes les armes' : '← Tous les véhicules';
    if (arm) return showWeapon(page, versions, id.slice(6));
    const i = shown.findIndex(v => v.m === id);
    if (i < 0) return;
    const family = families[i];
    page.querySelector('.note').hidden = page.querySelector('.sources').hidden = false;
    page.querySelector('h1').textContent = title(shown[i]);
    page.querySelector('p').textContent = `${nation(id)} · ${period(family)} · ${family.length} version${family.length > 1 ? 's' : ''}`;
    page.querySelector('.rows').replaceChildren(...family.map(row));
    const { history = [], sources = [] } = texts[id] || {};
    page.querySelector('.history').replaceChildren(...history.map(text => Object.assign(document.createElement('p'), { textContent: text })));
    page.querySelector('.sources ul').replaceChildren(...sources.map(([label, url]) => {
      const li = document.createElement('li');
      li.append(Object.assign(document.createElement('a'), { textContent: label, href: url, target: '_blank', rel: 'noopener' }));
      return li;
    }));
    return title(shown[i]);
  };
}
