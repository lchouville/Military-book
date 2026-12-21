// Menu principal (une carte par famille) et page de famille.
import { fillSheet, families as texts } from './sheet.js';
import { planTags, weaponPlanTags } from './data/plans.js';
import { showWeapon } from './weapons.js';
import { showSoldier } from './soldier.js';
import { INFO, TYPES, FAMILY, FAMILY_NAMES, ORDER, NATION_WORDS, ERAS, era, base, single, slug, nation, plain } from './data/tanks.js';
import { WEAPONS } from './data/weapons.js';
import { USAGE } from './data/usage.js';
import { flagSVG } from './data/flags.js';
import { typeIcon, typeRank } from './data/icons.js';
import { eras as uniformEras, outfit, ROLES, soldierId } from './data/uniforms.js';

const DOMAINS = [['Blindé', true], ['Infanterie', true], ['Armement', true], ['Aérien', false], ['Naval', false]]; // aérien et naval : pas encore de fiches
// Étape 2 : segment d'URL, libellé, icône ; le nom du domaine sert au filtre (vide = tous)
export const KINDS_URL = [['all', 'Tous les types', '🌐'], ['blindé', 'Blindé', '🛡️'], ['aerien', 'Aérien', '✈️'], ['naval', 'Naval', '⚓'], ['soldat', 'Soldat', '🪖']];
const PAGE = 18; // cartes chargées à chaque fois qu'on atteint le bas

const unique = values => [...new Set(values)].sort();
const period = list => unique(list.map(v => INFO[v.m][1]).filter(Boolean)).filter((y, i, all) => !i || i === all.length - 1).join('–');
const types = list => unique(list.flatMap(v => TYPES[v.m]));
const chips = list => `<p class="tags">${list.map(t => `<span class="tag">${t}</span>`).join('')}</p>`;
const eras = list => ERAS.map(([name]) => name).filter(name => list.some(v => era(v.m) === name));
const eraChips = list => `<p class="tags">${eras(list).map(name => `<span class="tag era">Génération ${name}</span>`).join('')}</p>`;
const plans = v => `<p class="tags">${planTags(slug(v)).map(([text, kind]) => `<span class="tag ${kind}">${text}</span>`).join('')}</p>`;
const weaponPlans = id => `<p class="tags">${weaponPlanTags(id).map(([text, kind]) => `<span class="tag ${kind}">${text}</span>`).join('')}</p>`;
const flag = (n, year) => `<p>${flagSVG(n, year)}${n}</p>`;

const KINDS = { canon: 'Canon', mg: 'Mitrailleuse' };
// Les armes, rangées comme les véhicules : par nation puis par année, une carte par famille.
const weaponEntries = () => {
  const groups = new Map();
  Object.entries(WEAPONS)
    .sort(([, a], [, b]) => ORDER.indexOf(a.nation) - ORDER.indexOf(b.nation) || a.year - b.year)
    .forEach(([id, arm]) => groups.set(arm.family || id, [...groups.get(arm.family || id) || [], [id, arm]]));
  return [...groups.values()].map(group => {
    const [id, arm] = group[0], several = group.length > 1;
    const card = document.createElement('li');
    card.innerHTML = `<a href="#armes/${id}"><img class="view" src="img/arme-${id}.svg" alt="" loading="lazy" decoding="async">`
      + `<h2>${several ? arm.family : arm.name}</h2>${flag(arm.nation, arm.year)}<p>${arm.year}${several ? ` · ${group.length} versions` : ''}</p>${chips([KINDS[arm.kind]])}${weaponPlans(id)}</a>`;
    const items = group.map(([, a]) => ({
      words: plain(`${a.family || ''} ${a.name} ${a.calibre || ''} ${KINDS[a.kind]} ${NATION_WORDS[a.nation]}`).split(/[^a-z0-9*]+/).filter(Boolean),
      nation: a.nation, year: a.year, tags: [KINDS[a.kind]]
    }));
    return { card, items };
  });
};

// Les soldats, sans arme : une carte par nation, époque et rôle (vignettes de tools/vignettes.js), mêlées aux armes (rôle « Arme »)
const soldierEntries = () => {
  const soldiers = ORDER.flatMap(nation => uniformEras(nation).flatMap(({ from, to }, i) => ROLES.map(role => {
    const uniform = outfit(nation, i, role), years = to === Infinity ? `depuis ${from}` : `${from}–${to}`;
    const card = document.createElement('li');
    card.innerHTML = `<a href="#soldat/${soldierId(nation, i, role)}"><img class="view" src="img/soldat-${soldierId(nation, i, role)}.svg" alt="" loading="lazy" decoding="async">`
      + `<h2>${role}</h2>${flag(nation, from)}<p>${years}</p><p>${uniform.name}</p>${chips([role])}</a>`;
    return { card, items: [{ words: plain(`${role} ${uniform.name} ${NATION_WORDS[nation]}`).split(/[^a-z0-9*]+/).filter(Boolean), nation, year: from, tags: [role] }] };
  })));
  // Les pièces d'artillerie (avec servants) montrent leur vignette de batterie et ont leur propre rôle « Artillerie »
  const weapons = weaponEntries().map(e => {
    const id = e.card.querySelector('a').getAttribute('href').slice('#armes/'.length), battery = USAGE[id]?.cat;
    if (battery) e.card.querySelector('img').src = `img/arme-${id}-batterie.svg`;
    return { ...e, items: e.items.map(i => ({ ...i, tags: battery ? ['Arme', 'Artillerie', ...i.tags] : ['Arme', ...i.tags] })) };
  });
  const key = e => [ORDER.indexOf(e.items[0].nation), e.items[0].year];
  return [...soldiers, ...weapons].sort((x, y) => key(x)[0] - key(y)[0] || key(x)[1] - key(y)[1]);
};

// Liste de cartes filtrable (recherche, nations, générations, période, types), chargée par paquets.
// Une carte reste si au moins un de ses éléments répond à tous les critères.
function catalogue(root, matches, entries, [noun, none, each]) {
  const form = root.querySelector('form'), more = root.querySelector('.more');
  const { q, from, to } = form.elements;
  const items = entries.flatMap(e => e.items);
  const toggle = t => {
    const button = Object.assign(document.createElement('button'), { type: 'button', className: 'tag', textContent: t, value: t });
    button.setAttribute('aria-pressed', 'false');
    button.onclick = () => { button.setAttribute('aria-pressed', button.getAttribute('aria-pressed') !== 'true'); restart(); };
    return button;
  };
  // Bouton réduit à un dessin : le nom au survol (et pour les lecteurs d'écran)
  const picture = (button, art) => {
    if (!art) return button;
    button.innerHTML = art;
    button.title = button.value;
    button.setAttribute('aria-label', button.value);
    button.classList.add('picture');
    return button;
  };
  const tags = unique(items.flatMap(i => i.tags)).sort((a, b) => typeRank(a) - typeRank(b)).map(t => picture(toggle(t), typeIcon(t)));
  form.querySelector('.types').append(...tags);
  // Au bout des types, pour les véhicules : une carte par famille (enfoncé) ou une par véhicule
  const grouping = entries.some(e => e.single) && picture(toggle('Grouper par famille'), typeIcon('Grouper par famille'));
  if (grouping) {
    grouping.classList.add('grouping');
    grouping.setAttribute('aria-pressed', 'true');
    form.querySelector('.types').append(grouping);
  }
  // Nations et générations : en cocher plusieurs élargit la liste (l'une ou l'autre)
  const nationTags = ORDER.filter(n => items.some(i => i.nation === n))
    .map(n => picture(toggle(n), flagSVG(n, Math.min(...items.filter(i => i.nation === n && i.year).map(i => i.year)))));
  form.querySelector('.nations').append(...nationTags);
  const eraTags = ERAS.map(([name]) => name).filter(name => items.some(i => i.era === name)).map(name => picture(toggle(name), typeIcon(name)));
  form.querySelector('.eras')?.append(...eraTags);
  const domainBox = form.querySelector('.domains');
  const domainTags = domainBox ? DOMAINS.map(([name, ready]) => {
    const b = toggle(name);
    return b;
  }) : [];
  domainBox?.append(...domainTags);
  // « Tout » en tête de chaque rangée : enfoncé, cliquer un filtre l'exclut (tout sauf lui) ; relâché, cliquer un filtre le retient
  const everything = (selector, chips) => {
    const box = form.querySelector(selector);
    if (!box) return null;
    const all = toggle('Tout');
    all.classList.add('all');
    all.textContent = 'Tout';
    all.title = 'Cliquer pour passer de « seulement » à « tout sauf » : les filtres cliqués sont alors exclus (rouge)';
    all.onclick = () => { all.setAttribute('aria-pressed', all.getAttribute('aria-pressed') !== 'true'); chips.forEach(b => b.setAttribute('aria-pressed', 'false')); restart(); };
    box.querySelector('legend').after(all);
    return all;
  };
  const alls = [['.nations', nationTags], ['.domains', domainTags], ['.types', tags], ['.eras', eraTags]].map(([s, chips]) => everything(s, chips));
  const [allNations, allDomains, allTypes, allEras] = alls;
  const excluding = all => all?.getAttribute('aria-pressed') === 'true';
  const boxes = [['.nations', allNations, nationTags], ['.domains', allDomains, domainTags], ['.types', allTypes, tags], ['.eras', allEras, eraTags]].map(([s, all, chips]) => [form.querySelector(s), all, chips]);
  const keep = (all, chosen, value) => !chosen.length || chosen.includes(value) !== excluding(all);
  const pressed = list => list.filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.value);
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
    let count = 0, total = 0;
    const hits = [], families = new Set();
    for (const [box, all, chips] of boxes) {
      box?.classList.toggle('excluding', excluding(all));   // filtres exclus : gris foncé, contour rouge
      // le nom du bouton dit ce que font les filtres cliqués : « Tout », « Seulement : France », « Tout sauf : France »
      const names = pressed(chips).join(', ');
      if (all) all.textContent = excluding(all) ? `Tout sauf${names ? ' : ' + names : '…'}` : names ? `Seulement : ${names}` : 'Tout';
    }
    const wantedDomains = pressed(domainTags);
    const wanted = pressed(tags), wantedEras = pressed(eraTags), wantedNations = pressed(nationTags);
    const flat = grouping && grouping.getAttribute('aria-pressed') === 'false';
    const pass = i => matches(i, q.value)
      && keep(allNations, wantedNations, i.nation)
      && keep(allDomains, wantedDomains, i.domain)
      && (excluding(allTypes) ? !wanted.some(t => i.tags.includes(t)) : wanted.every(t => i.tags.includes(t)))
      && keep(allEras, wantedEras, i.era)
      && (!from.value || i.year >= +from.value)
      && (!to.value || i.year <= +to.value);
    // Vue groupée : une recherche ou un filtre qui ne vise qu'une partie d'une famille montre ces versions seules
    const split = new Set(!grouping ? [] : entries.filter(e => !e.single && e.items.some(pass) && !e.items.every(pass)).map(e => e.items[0].family));
    for (const { card, items, single: version } of entries) {
      if (items[0].m && !!version !== (flat || split.has(items[0].family))) { card.hidden = true; continue; }   // seuls les véhicules ont une vue groupée ou non
      const found = items.filter(pass);
      const ok = found.length > 0;
      total += found.length;
      card.hidden = !ok || count >= limit;
      count += ok;
      if (ok) families.add(items[0].family ?? card);
      hits.push(...found);
    }
    showRelated(hits, flat);
    const nVehicles = hits.filter(i => i.m).length, onlyVehicles = nVehicles === hits.length;   // soldats et armes mêlés aux véhicules : le compte parle alors de fiches
    const vehicles = each && nVehicles && `${nVehicles} ${each(nVehicles > 1 ? 's' : '')}`;
    const nounNow = onlyVehicles ? noun : 'fiche', nVehiclesNone = '';
    root.querySelector('.count').textContent = !count ? none
      : flat ? vehicles || nVehiclesNone : `${families.size} ${nounNow}${families.size > 1 ? 's' : ''}${vehicles ? ` · ${vehicles}` : ''}`;
    // Réobserver relance le chargement si le bas est toujours visible.
    bottom.unobserve(more);
    if (count > limit) bottom.observe(more);
  }
  // Résultats tous issus d'une même base : le reste de cette base est proposé en dessous
  function showRelated(hits, flat) {
    const section = root.querySelector('.related');
    if (!section) return;
    const seen = new Set(hits.map(i => i.m)), bases = new Set(hits.map(i => i.base));
    const others = bases.size !== 1 ? [] : entries.filter(({ items, single }) => {
      if (!bases.has(items[0].base)) return false;
      const partly = entries.some(e => e.single && e.items[0].family === items[0].family && seen.has(e.items[0].m));
      return !items.some(i => seen.has(i.m)) && (flat || partly ? single : !single);
    });
    section.hidden = !others.length;
    section.querySelector('.cards').replaceChildren(...others.map(e => Object.assign(e.card.cloneNode(true), { hidden: false })));
  }
  const restart = () => { limit = PAGE; filter(); };
  form.addEventListener('input', restart);
  form.addEventListener('submit', e => e.preventDefault());
  form.addEventListener('reset', () => { [...tags, ...eraTags, ...nationTags, ...domainTags, ...alls].forEach(b => b?.setAttribute('aria-pressed', 'false')); grouping?.setAttribute('aria-pressed', 'true'); setTimeout(restart); }); // les champs sont vidés après l'événement
  filter();
  // Choix venu de l'accueil : un pays (ou tous) et un domaine
  return (country, domain) => {
    alls.forEach(b => b?.setAttribute('aria-pressed', 'false'));
    nationTags.forEach(b => b.setAttribute('aria-pressed', b.value === country));
    [...domainTags, ...tags].forEach(b => b.setAttribute('aria-pressed', b.value === domain));
    restart();
  };
}

// Accueil : 1) le pays (ou tous), 2) le type de véhicule ; le choix ouvre #vehicules/<pays>/<domaine>
function initAccueil(root) {
  const step2 = root.querySelector('.step2'), models = Object.keys(INFO);
  let chosen = '';
  const button = (label, art) => Object.assign(document.createElement('button'), { type: 'button', className: 'choice', innerHTML: art + `<span>${label}</span>` });
  const year = n => Math.min(...models.filter(m => nation(m) === n).map(m => INFO[m][1]).filter(Boolean));
  const nations = [['', 'Tous les pays', '🌍'], ...ORDER.filter(n => models.some(m => nation(m) === n)).map(n => [n, n, flagSVG(n, year(n))])]
    .map(([n, label, art]) => Object.assign(button(label, art), { onclick() {
      chosen = n;
      nations.forEach(b => b.setAttribute('aria-pressed', b === this));
      step2.hidden = false;
    } }));
  root.querySelector('.nations').append(...nations);
  root.querySelector('.domains').append(...KINDS_URL.map(([slug, label, icon]) =>
    Object.assign(button(label, icon), { onclick: () => { location.hash = slug === 'soldat' ? `#soldats/${encodeURIComponent(chosen || 'all')}` : `#vehicules/${encodeURIComponent(chosen || 'all')}/${slug}`; } })));
}

export function initMenu(versions, matches) {
  // Famille représentée par sa version la plus connue (la version mâle pour le Mark IV).
  const shown = versions.filter(v => !FAMILY[v.m] && (single(v.m) || v.male));
  const families = shown.map(v => versions.filter(w => (FAMILY[w.m] || w.m) === v.m));
  const title = v => FAMILY_NAMES[v.m] || v.name;

  function card(v, list, href, name, ...lines) {
    const li = document.createElement('li');
    li.innerHTML = `<a href="${href}"><img class="view" src="img/${slug(v)}.svg" alt="" loading="lazy" decoding="async">`
      + `<h2>${name}</h2>${flag(nation(v.m), INFO[v.m][1])}${lines.map(line => `<p>${line}</p>`).join('')}${eraChips(list)}${chips(types(list))}${plans(v)}</a>`;
    return li;
  }

  const item = w => ({ m: w.m, family: FAMILY[w.m] || w.m, base: base(w.m), words: w.words, nation: nation(w.m), era: era(w.m), domain: 'Blindé', year: INFO[w.m][1], tags: TYPES[w.m] });
  const grouped = shown.map((v, i) => {
    const count = families[i].length;
    return {
      card: card(v, families[i], `#famille/${v.m}`, title(v), period(families[i]), ...(count > 1 ? [`${count} versions`] : [])),
      items: families[i].map(item)
    };
  });
  const versionEntry = v => ({ card: card(v, [v], `#${slug(v)}`, v.name), items: [item(v)], single: true });
  // Soldats et armes, mêlés aux véhicules : le domaine (Blindé, Infanterie, Armement) les départage
  const others = soldierEntries().map(e => ({ ...e, items: e.items.map(i => ({ ...i, domain: i.tags.includes('Arme') ? 'Armement' : 'Infanterie' })) }));
  const preset = catalogue(document.getElementById('menu'), matches, [...grouped.flatMap((family, i) => [family, ...families[i].map(versionEntry)]), ...others], ['famille', 'Aucune fiche ne correspond.', s => `véhicule${s} modélisé${s}`]);
  initMenu.soldats = catalogue(document.getElementById('soldats'), matches, soldierEntries(), ['carte', 'Aucun soldat ni arme ne correspond.']);
  catalogue(document.getElementById('arsenal'), matches, weaponEntries(), ['arme', 'Aucune arme ne correspond.']);

  initAccueil(document.getElementById('accueil'));
  const page = document.getElementById('family');

  // Une ligne par version : fiche et image (un tiers), côtés alternés par la CSS.
  function row(v) {
    const li = document.createElement('li');
    li.innerHTML = `<a class="picture" href="#${slug(v)}"><img src="img/${slug(v)}.svg" alt="${v.name} : voir en 3D" loading="lazy" decoding="async"></a>`
      + `<div><h2><a href="#${slug(v)}">${v.name}</a></h2>${eraChips([v])}<dl></dl></div>`;
    fillSheet(li.querySelector('dl'), v);
    return li;
  }
  // Remplit la page d'une famille ; renvoie son nom, ou rien si elle n'existe pas.
  showFamily.preset = preset;
  return showFamily;
  function showFamily(id) {
    const arm = id.startsWith('armes/'), soldier = id.startsWith('soldat/');
    page.querySelector('.back').href = arm ? '#armes' : soldier ? '#soldats' : '#vehicules';
    page.querySelector('.back').textContent = arm ? '← Toutes les armes' : soldier ? '← Tous les soldats' : '← Tous les véhicules';
    if (soldier) return showSoldier(page, id.slice(7));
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
  }
}
