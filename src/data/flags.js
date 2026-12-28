// Drapeaux : vrais fichiers SVG de img/flags (flag-icons et Wikimedia Commons, voir img/flags/CREDITS.md), et lecture des listes « Pays utilisateurs ».
// Nom du pays → fichier de img/flags (sans .svg). Les pays à drapeau historique pointent sur celui de l'époque par défaut.
export const FLAGS = {
  'Royaume-Uni': 'gb', 'France': 'fr', 'Allemagne': 'de-1871', 'Italie': 'it-1861', 'Russie': 'ru', 'URSS': 'su', 'États-Unis': 'us', 'Suède': 'se',
  'Afghanistan': 'af', 'Afrique du Sud': 'za', 'Albanie': 'al', 'Algérie': 'dz', 'Argentine': 'ar', 'Australie': 'au', 'Autriche': 'at', 'Autriche-Hongrie': 'at-hu',
  'Belgique': 'be', 'Bolivie': 'bo', 'Brésil': 'br', 'Bulgarie': 'bg', 'Cambodge': 'kh', 'Cameroun': 'cm', 'Canada': 'ca', 'Chili': 'cl',
  'Chine': 'cn-1912', 'clique du Fengtian': 'cn-1912', 'Congo': 'cd', 'Corée du Nord': 'kp', 'Corée du Sud': 'kr', 'Croatie': 'hr', 'Cuba': 'cu',
  'Danemark': 'dk', 'Empire ottoman': 'ottoman', 'Équateur': 'ec', 'Espagne': 'es', 'Estonie': 'ee', 'Éthiopie': 'et', 'Finlande': 'fi', 'Géorgie': 'ge', 'Grèce': 'gr',
  'Haute-Volta': 'upper-volta', 'Hongrie': 'hu', 'Inde britannique': 'raj', 'Iran': 'ir', 'Irlande': 'ie', 'Islande': 'is', 'Israël': 'il', 'Japon': 'jp',
  'Laos': 'la', 'Lettonie': 'lv', 'Liban': 'lb', 'Lituanie': 'lt', 'Mandchoukouo': 'manchukuo', 'Maroc': 'ma', 'Mexique': 'mx', 'Monaco': 'mc', 'Vietnam': 'vn',
  'Nord-Vietnam': 'north-vietnam', 'Norvège': 'no', 'Nouvelle-Zélande': 'nz', 'Paraguay': 'py', 'Pays-Bas': 'nl', 'Pérou': 'pe', 'Perse': 'persia',
  'Philippines': 'ph', 'Pologne': 'pl', 'Portugal': 'pt', 'République espagnole': 'es-1931', 'Roumanie': 'ro', 'Russes blancs': 'ru', 'Salvador': 'sv',
  'Serbie': 'rs', 'Suisse': 'ch', 'Tchad': 'td', 'Tchécoslovaquie': 'cs', 'Siam': 'th', 'Thaïlande': 'th', 'Turquie': 'tr', 'Ukraine': 'ua', 'Uruguay': 'uy',
  'Venezuela': 've', 'Vichy': 'fr', 'Yougoslavie': 'yu-1918'
};

// Drapeaux qui changent avec l'époque : [dernière année, fichier]. FLAGS couvre les autres années.
// 1933–1945 : la croix des véhicules (Balkenkreuz) plutôt que le drapeau à croix gammée
const PERIODS = {
  'Allemagne': [[1918, 'de-1871'], [1932, 'de'], [1945, 'balkenkreuz'], [Infinity, 'de']],
  'Italie': [[1946, 'it-1861'], [Infinity, 'it']],
  'Espagne': [[1930, 'es'], [1938, 'es-1931'], [Infinity, 'es']],
  'Chine': [[1927, 'cn-1912'], [1948, 'tw'], [Infinity, 'cn']]
};
export const flagArt = (name, year) => (year && PERIODS[name]?.find(([until]) => year <= until)[1]) || FLAGS[name];
export const flagSVG = (name, year) => `<img class="flag" src="img/flags/${flagArt(name, year)}.svg" alt="" loading="lazy">`;

// Année qui date un utilisateur : celle de sa note, sinon celle du véhicule ou de l'arme.
export function userYear(note, year) {
  if (/14-18|1914/.test(note)) return 1914;
  const written = note.match(/\b19\d\d\b/);
  if (written) return +written[0];
  return /captur/.test(note) && year >= 1920 ? 1941 : year; // une capture d'un matériel d'après 1920 date de la guerre suivante
}

const NAMES = Object.keys(FLAGS).sort((a, b) => b.length - a.length); // les noms longs d'abord : « Inde britannique », « Nord-Vietnam »
// « Famille X : A, B (achat, 1919), C et D » → rubriques { title, items: [{ name, note, flags }] }
export function readUsers(text) {
  return text.split(/ ; /).map(part => {
    const head = part.match(/^([^(:]+) : (.*)$/);
    const items = (head ? head[2] : part).split(/,\s*(?![^()]*\))/).map(item => {
      const [, name, note = ''] = item.match(/^(.*?)(?:\s*\((.*)\))?$/);
      let rest = name;
      const found = [];
      for (const n of NAMES) if (rest.includes(n)) { found.push([name.indexOf(n), n]); rest = rest.replace(n, ''); }
      return { name, note, flags: found.sort((a, b) => a[0] - b[0]).map(f => f[1]) };
    });
    return { title: head ? head[1] : '', items };
  });
}
// Grille « drapeau, pays, mode d'acquisition »
export function usersGrid(text, year) {
  const box = document.createElement('div');
  for (const { title, items } of readUsers(text)) {
    if (title) box.append(Object.assign(document.createElement('p'), { textContent: title }));
    const list = Object.assign(document.createElement('ul'), { className: 'users' });
    list.append(...items.map(({ name, note, flags }) => {
      const li = document.createElement('li'), words = document.createElement('span');
      li.innerHTML = flags.map(flag => flagSVG(flag, userYear(note, year))).join('');
      words.append(name);
      if (note) words.append(Object.assign(document.createElement('small'), { textContent: note }));
      li.append(words);
      return li;
    }));
    box.append(list);
  }
  return box;
}
