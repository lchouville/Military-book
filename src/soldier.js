// Fiche d'un soldat (#soldat/<id>), dans le même cadre que la page d'une famille. La liste (#soldats) est dans menu.js.
import { UNIFORMS, eras, outfit, ROLES, soldierId, NOTES, ROLE_NOTES, SOURCES, HEAD_DETAILS } from './data/uniforms.js';
import { flagSVG } from './data/flags.js';
import { turntable } from './turntable.js';
import { soldierFaces } from './engine/models.js';

const PAINT = { 'Autriche-Hongrie': 'a7', 'Royaume-Uni': 'mk4', France: 'ftOc', Allemagne: 'a7', Italie: 'fi2', Russie: 'tsar', Suède: 'lk2', 'États-Unis': 'm17m', URSS: 't18' };   // palette du dessin

const el = (tag, props, ...children) => {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
};
const swatch = color => el('span', { style: `display:inline-block;width:14px;height:14px;margin-right:6px;vertical-align:-2px;border:1px solid #0006;background:rgb(${color})` });
const HEAD = { adrian: 'Casque Adrian', brodie: 'Casque Brodie', stahlhelm: 'Casque d’acier', cap: 'Casquette', tank: 'Casque de char', beret: 'Béret', flight: 'Bonnet d’aviateur', peaked: 'Casquette d’officier' };

// Remplit la page ; renvoie son titre, ou rien si la tenue n'existe pas.
export function showSoldier(page, id) {
  for (const nation of Object.keys(UNIFORMS)) for (const [i, era] of eras(nation).entries()) for (const role of ROLES) {
    if (soldierId(nation, i, role) !== id) continue;
    const uni = outfit(nation, i, role), years = era.to === Infinity ? `depuis ${era.from}` : `${era.from}–${era.to}`;
    page.querySelector('h1').textContent = `${role} · ${nation}`;
    page.querySelector('p').textContent = `${years} · ${uni.name}`;
    page.querySelector('.note').hidden = true;
    const [detail, photos] = HEAD_DETAILS[uni.head.kind] || ['', []];
    page.querySelector('.history').replaceChildren(
      ...(NOTES[nation][i] || []).map(text => el('p', { textContent: text })),
      el('p', { textContent: ROLE_NOTES[role] }),
      ...(detail ? [el('p', { textContent: `Détails relevés sur photos et planches : ${detail}` })] : []),
      el('small', { textContent: 'Les textes résument les sources citées en bas de page ; les teintes du modèle sont approximatives et ce qu’aucune source ne confirme est signalé comme tel.' }));
    const sources = page.querySelector('.sources');
    sources.hidden = false;
    sources.querySelector('ul').replaceChildren(...[...(SOURCES[nation] || []), ...photos].map(([label, url]) => el('li', {}, el('a', { textContent: label, href: url, target: '_blank', rel: 'noopener' }))));
    const field = (label, ...content) => [el('dt', { textContent: label }), el('dd', {}, ...content)];
    const color = (label, c) => field(label, swatch(c), `${c.join(', ')}`);
    page.querySelector('.rows').replaceChildren(el('li', {},
      el('div', { className: 'picture' }, ...turntable(soldierFaces(uni, role), PAINT[nation] || 'mk4', `${role} ${nation}`, 300, 300)),
      el('div', {}, el('dl', {},
        ...field('Nation', el('span', { innerHTML: flagSVG(nation, era.from) }), nation),
        ...field('Période', years), ...field('Rôle', role), ...field('Tenue', uni.name),
        ...color('Veste', uni.tunic), ...(uni.trousers === uni.tunic ? [] : color('Pantalon', uni.trousers)), ...color('Bottes', uni.boots),
        ...color(HEAD[uni.head.kind], uni.head.color),
        ...(uni.belt ? color('Ceinturon', uni.belt) : []),
        ...field('Autres rôles', ...ROLES.filter(r => r !== role).flatMap(r => [el('a', { className: 'tag', href: `#soldat/${soldierId(nation, i, r)}`, textContent: r }), ' ']))))));
    return `${role} · ${nation}`;
  }
}
