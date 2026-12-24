// Uniformes des équipages de chars, par nation et par époque.
// Couleurs [r, v, b] relevées à l'œil sur des planches d'uniformologie : des approximations, pas des teintes de référence.
/**
 * @typedef {Object} Uniform
 * @property {string} name      nom courant de la tenue
 * @property {number[]} tunic   veste (et bras)
 * @property {number[]} trousers pantalon
 * @property {number[]} boots   bottes ou brodequins
 * @property {number[]} [belt]  ceinturon d'officier (baudrier compris)
 * @property {string[]} [kit]  détails portés : buttons, pockets, collar, belt, pouches, canteen, haversack, holster, scarf, puttees, gaiters, tall
 * @property {number[]} [leather] couleur du ceinturon et de l'équipement (cuir ou toile)
 * @property {number} [rank]   barrettes dorées sur chaque épaule
 * @property {{kind: 'adrian'|'brodie'|'stahlhelm'|'cap'|'tank'|'beret'|'flight'|'peaked', color: number[]}} head  coiffure
 */

const BOOTS = [58, 46, 38], BLACK_BOOTS = [32, 30, 30];
/** @param {string} name @param {number[]} tunic @param {number[]|null} trousers @param {'adrian'|'brodie'|'stahlhelm'|'cap'|'tank'|'beret'} kind @param {number[]} color @param {number[]} [boots] @returns {Uniform} */
const u = (name, tunic, trousers, kind, color, boots = BOOTS) => ({ name, tunic, trousers: trousers || tunic, boots, head: { kind, color } });

// Par nation : [dernière année couverte, tenue], dans l'ordre ; la dernière entrée vaut pour toutes les années suivantes
export const UNIFORMS = {
  'Royaume-Uni': [
    [1915, u('Service dress kaki, casquette', [128, 112, 70], null, 'cap', [118, 104, 66])],
    [1938, u('Service dress kaki, casque Brodie', [128, 112, 70], null, 'brodie', [96, 98, 82])],
    [Infinity, u('Battledress kaki, béret noir du Royal Tank Regiment', [112, 104, 66], null, 'beret', [30, 30, 34])]
  ],
  France: [
    [1915, u('Capote bleu horizon, képi', [98, 120, 152], null, 'cap', [98, 120, 152])],
    [1938, u('Tenue bleu horizon, casque Adrian', [98, 120, 152], null, 'adrian', [72, 90, 120])],
    [Infinity, u('Bleu de chauffe kaki, casque de char en cuir', [128, 110, 70], null, 'tank', [110, 76, 46])]
  ],
  Allemagne: [
    [1915, u('Feldgrau, casquette de campagne', [100, 104, 96], null, 'cap', [100, 104, 96])],
    [1938, u('Feldgrau, Stahlhelm', [100, 104, 96], null, 'stahlhelm', [112, 118, 100])],
    [Infinity, u('Tenue noire des Panzertruppen, béret de protection (Schutzmütze)', [34, 34, 38], null, 'beret', [30, 30, 34], BLACK_BOOTS)]
  ],
  Italie: [
    [1938, u('Grigioverde, casque Adrian', [112, 118, 92], null, 'adrian', [82, 88, 72])],
    [Infinity, u('Grigioverde, casque M33', [108, 110, 86], null, 'stahlhelm', [128, 120, 90])]
  ],
  Russie: [[Infinity, u('Gymnastiorka kaki, casquette', [118, 122, 78], null, 'cap', [104, 108, 70])]],
  URSS: [
    [1938, u('Tenue sombre des troupes blindées, casque de char en toile', [44, 46, 50], null, 'tank', [40, 40, 40], BLACK_BOOTS)],
    [Infinity, u('Combinaison sombre, casque de char', [58, 62, 50], null, 'tank', [50, 52, 48], BLACK_BOOTS)]
  ],
  'États-Unis': [
    [1938, u('Olive drab, casque M1917', [116, 108, 70], null, 'brodie', [92, 94, 74])],
    [Infinity, u('Olive drab, casque de char', [104, 100, 66], null, 'tank', [92, 88, 60])]
  ],
  Suède: [[Infinity, u('Uniforme gris m/1910 puis gris-vert m/1923, casque m/21', [96, 104, 84], null, 'stahlhelm', [84, 92, 78])]],
  'Autriche-Hongrie': [
    [1914, u('Gris brochet (Hechtgrau), casquette', [128, 144, 156], null, 'cap', [128, 144, 156])],
    [Infinity, u('Gris de campagne, casquette', [108, 110, 94], null, 'cap', [108, 110, 94])]
  ],
  Belgique: [[Infinity, u('Drap kaki, casque Adrian', [92, 100, 70], null, 'adrian', [76, 84, 64])]]
};
const DEFAULT = u('Tenue kaki générique', [112, 108, 76], null, 'cap', [102, 98, 68]);

/** Tenue d'une nation à une année donnée ; une tenue générique si la nation est inconnue. @returns {Uniform} */
export const uniform = (nation, year) => {
  const list = UNIFORMS[nation] || [], i = list.findIndex(([until]) => (year || 0) <= until);
  return i < 0 ? DEFAULT : withKit(list[i][1], nation, i, 'Tankiste');
};

const START = { URSS: 1922, 'États-Unis': 1917 }; // nations absentes de la guerre ou inexistantes en 1914
/** Les tenues d'une nation avec leur période : [{ from, to, uniform }] ; to vaut Infinity pour la dernière. */
export const eras = nation => (UNIFORMS[nation] || []).map(([to, uniform], i, all) => ({ from: i ? all[i - 1][0] + 1 : START[nation] || 1914, to, uniform }));
/** Nom de fichier de la vignette d'une tenue (img/soldat-<id>.svg). */
export const soldierId = (nation, i, role) => [nation, i, role].join('-').normalize('NFD').replace(/[^a-zA-Z0-9-]/g, '').toLowerCase();

// Rôles : le tankiste est la tenue de base ci-dessus ; les autres en sont déduites (même drap, autre coiffure ou vêtement)
export const ROLES = ['Tankiste', 'Fantassin', 'Aviateur', 'Officier'];
const HEAD = { adrian: 'casque Adrian', brodie: 'casque Brodie', stahlhelm: 'casque d’acier', cap: 'casquette', tank: 'casque de char', beret: 'béret', flight: 'bonnet d’aviateur', peaked: 'casquette d’officier' };
// Fantassin : là où la tenue d'infantrie diffère de celle des équipages, par nation et numéro d'époque
const INFANTRY = {
  'Royaume-Uni': { 2: { cloth: 'Battledress kaki', head: ['brodie', [92, 94, 78]] } },
  France: { 2: { cloth: 'Capote kaki', head: ['adrian', [100, 92, 60]] } },
  Allemagne: { 2: { cloth: 'Feldgrau', tunic: [96, 100, 92], head: ['stahlhelm', [84, 88, 84]], boots: BOOTS } },
  URSS: { 0: { cloth: 'Gymnastiorka kaki', head: ['stahlhelm', [80, 84, 60]] }, 1: { cloth: 'Gymnastiorka kaki', tunic: [100, 104, 70], head: ['stahlhelm', [74, 78, 56]], boots: BOOTS } },
  'États-Unis': { 1: { cloth: 'Olive drab', head: ['stahlhelm', [88, 92, 64]] } }
};
const LEATHER = [92, 66, 44], GOLD = [196, 164, 70];

/** Tenue d'un rôle, pour l'époque numéro i d'une nation (voir eras). @returns {Uniform} */
const outfitBase = (nation, i, role) => {
  const base = UNIFORMS[nation][i][1], cloth = base.name.split(',')[0], inf = INFANTRY[nation]?.[i] || {};
  const named = (name, over) => ({ ...base, ...over, name });
  switch (role) {
    case 'Fantassin': {
      const head = inf.head ? { kind: inf.head[0], color: inf.head[1] } : base.head.kind === 'tank' || base.head.kind === 'beret' ? { kind: 'stahlhelm', color: base.head.color } : base.head;
      const tunic = inf.tunic || base.tunic;
      return named(`${inf.cloth || cloth}, ${HEAD[head.kind]}`, { head, tunic, trousers: tunic, boots: inf.boots || base.boots });
    }
    case 'Aviateur': return named('Blouson de cuir, bonnet d’aviateur', { tunic: LEATHER, head: { kind: 'flight', color: [84, 60, 40] } });
    case 'Officier': return named(`${inf.cloth || cloth}, casquette d’officier`, { head: { kind: 'peaked', color: base.tunic }, belt: [88, 56, 34], rank: 2 });
    default: return base;
  }
};

// Notes de fiche, rédigées de mémoire à partir d'ouvrages généraux : aucune source citée, à vérifier avant d'y voir une référence.
// Par nation : un tableau de paragraphes par époque (même ordre que les tenues ci-dessus)
export const NOTES = {
  'Royaume-Uni': [
    ['Le « Service Dress » kaki, présenté en 1902 après la guerre des Boers, devient la tenue ordinaire de l’armée britannique (généralisé l’année suivante). Le casque d’acier n’existe pas encore : on porte la casquette à visière.'],
    ['Le casque Brodie, breveté à Londres en 1915, est livré aux troupes dès septembre 1915 (50 par bataillon). Le modèle Mark I, avec bord rapporté et peinture kaki mate sablée, arrive à partir de mai 1916 et reste le casque standard jusqu’à la fin de la guerre.'],
    ['Le battledress en serge, dit « modèle 1937 », est adopté juste avant la guerre et distribué largement à partir de 1939 (certaines unités du corps expéditionnaire partent encore en Service Dress). Le béret noir du Royal Tank Corps est approuvé par George V le 5 mars 1924 : la couleur cache les taches d’huile. Il est étendu à la plus grande partie du Royal Armoured Corps en 1940.']
  ],
  France: [
    ['Le « bleu horizon » est adopté en 1914-1915, mais il n’est généralisé qu’à l’automne 1916 : les premiers mois, une grande part de l’infanterie porte encore le drap bleu et le pantalon rouge garance d’avant-guerre.'],
    ['Le casque Adrian, homologué en 1915, est distribué à tous les soldats à partir de l’hiver 1915 ; il est doublé d’une bande de drap bleu horizon et porte une jugulaire de cuir. Les sources consultées ne disent pas si les équipages des Renault FT portaient l’Adrian ou une coiffure particulière.'],
    ['Un casque de char modèle 1935, en cuir avec jugulaire, existe ; je ne l’ai trouvé décrit que sur des fiches de marchands, donc à confirmer. L’infanterie garde l’Adrian.']
  ],
  Allemagne: [
    ['L’uniforme feldgrau (gris de campagne) est ordonné en 1907 en Prusse et introduit progressivement à partir de 1909-1910 ; il remplace les uniformes de couleur lors des manœuvres de 1913.'],
    ['Le Stahlhelm modèle 1916 remplace le casque à pointe à partir de 1916 ; sa première dotation en nombre date de Verdun. Il reste feldgrau jusqu’à l’ordre de camouflage de juillet 1918. Les équipages d’A7V (1918) portent la tenue de campagne modèle 1915 avec des aménagements pour le service en char (sources divergentes).'],
    ['Une tenue spéciale noire est autorisée pour les équipages de véhicules blindés en novembre 1934. Sa pièce la plus connue est la Schutzmütze : un béret noir en laine sur une calotte de protection matelassée ou en caoutchouc. Selon les sources, le béret est abandonné entre l’hiver 1939-1940 et janvier 1941 ; le calot noir (Schiffchen) le remplace. Le fantassin porte le feldgrau et le casque modèle 1935.']
  ],
  Italie: [
    ['L’uniforme grigioverde (gris-vert) est adopté le 4 décembre 1908. L’armée utilise le casque Adrian dès octobre 1915 ; il est officialisé en avril 1916 et acheté en France.'],
    ['Le casque modèle 1933 (M33), à calotte arrondie sans visière et de teinte kaki olive, remplace l’Adrian et reste le casque de l’armée italienne durant la guerre. Je n’ai pas trouvé de tenue propre aux équipages de chars italiens.']
  ],
  Russie: [['L’armée impériale adopte vers 1907-1910 (selon les sources) la gymnastiorka kaki, qu’elle porte pendant toute la guerre ; elle fait suite à la guerre russo-japonaise, qui avait montré que les tuniques blanches étaient trop visibles.']],
  URSS: [
    ['Aucune source solide trouvée pour les équipages de chars des années 1920-1930 : la teinte sombre vient de fiches de marchands et de forums (tunique noire des troupes blindées). À confirmer.'],
    ['Les équipages de chars portent une combinaison noire ou bleu foncé (teintes variables, du noir au gris selon les lots) et un casque de char matelassé ; le « shlemofon », casque avec écouteurs, est plus tardif. Le fantassin porte la gymnastiorka kaki et le casque SSh-40.']
  ],
  'États-Unis': [
    ['Le casque M1917 est une copie du Mark I britannique : les troupes américaines portent d’abord des Brodie fabriqués en Grande-Bretagne, puis environ 2,7 millions de M1917 sont produits avant l’armistice. Les hommes du Tank Corps le portent, certains avec l’insigne peint de leur arme. Un « casque de char » modèle 1919 existe mais n’a jamais servi pendant la guerre.'],
    ['Le casque de char modèle 1938, en fibre, est introduit pour le corps blindé en 1941 (brevet accepté en 1942) ; il sert à protéger des chocs contre les parois, et en 1942 tous les équipages de chars, de half-tracks et de véhicules blindés l’emploient. Le fantassin porte le casque d’acier M1.']
  ],
  Suède: [['L’uniforme m/1910 est gris ; le gris-brun-vert vient avec le modèle m/1923. Le casque m/21 (introduit en 1921, deuxième version m/21-18) est de type Stahlhelm. Je n’ai pas trouvé de tenue propre aux équipages de chars suédois.']],
  'Autriche-Hongrie': [
    ['Le Hechtgrau (gris brochet), longtemps réservé aux chasseurs, devient en 1908 la couleur de la nouvelle tenue de campagne. La forme de la casquette, les jambières et la couleur du cuir dessinées ici sont supposées.'],
    ['Le gris de campagne est adopté en septembre 1915 ; les stocks de drap Hechtgrau continuent d’être portés à côté. Je n’ai pas trouvé de source sur le casque ni sur la tenue des aviateurs.']
  ],
  Belgique: [['Les premiers uniformes kaki sont distribués à l’été 1915, les premières capotes kaki en décembre 1915 ; cette tenue reste la base de l’armée belge, avec de légères modifications, jusqu’à la Seconde Guerre mondiale. Le casque Adrian modèle 1915 belge est peint en kaki (parfois brun, selon les sources) et porte une tête de lion.']]
};
// Par rôle : ce qui le distingue
export const ROLE_NOTES = {
  Tankiste: 'Dans un char, l’équipage est serré et exposé aux éclats et aux chocs : coiffure rembourrée ou renforcée, vêtements solides.',
  Fantassin: 'Le fantassin porte la tenue réglementaire de son armée, adaptée au combat à pied.',
  Aviateur: 'Blouson de cuir (souvent doublé de fourrure), bonnet de cuir serré et lunettes, contre le froid en altitude ; la coupe et la teinte varient selon les unités.',
  Officier: 'Même drap que la troupe, coupe plus soignée, ceinturon à baudrier de type Sam Browne et casquette à haut fond ; le grade se lit aux galons ou aux barrettes. Ici, deux barrettes dorées symbolisent un grade d’officier.'
};

// Sources par nation (consultées en décembre 2026)
export const SOURCES = {
  'Royaume-Uni': [['Brodie helmet (Wikipédia)', 'https://en.wikipedia.org/wiki/Brodie_helmet'], ['Steel Helmet, Mk I Brodie (IWM)', 'https://www.iwm.org.uk/collections/item/object/30090820'], ['Service Dress (Wikipédia)', 'https://en.wikipedia.org/wiki/Service_Dress_(British_Army)'], ['British Battledress (Wikipédia)', 'https://en.wikipedia.org/wiki/British_Battledress'], ['100 Years of the Royal Tank Regiment (Tank Museum)', 'https://tankmuseum.org/article/100-years-of-the-royal-tank-regiment'], ['Black beret (Wikipédia)', 'https://en.wikipedia.org/wiki/Black_beret']],
  France: [['Fiche objet : uniformes 14-18 (Musée de l’Armée)', 'https://www.musee-armee.fr/fileadmin/cru-1752051787/user_upload/Documents/Support-Visite-Fiches-Objets/Fiches-1914-1918/MA_fiche-objet-uniformes-14-18-2.pdf'], ['Le casque Adrien (Musée de l’Armée)', 'https://www.musee-armee.fr/fileadmin/user_upload/Livrets_Jeux/activite-jeux-casque-Adrien.pdf'], ['Adrian helmet (Wikipédia)', 'https://en.wikipedia.org/wiki/Adrian_helmet']],
  Allemagne: [['Feldgrau (Wikipédia)', 'https://en.wikipedia.org/wiki/Feldgrau'], ['Stahlhelm (Wikipédia)', 'https://en.wikipedia.org/wiki/Stahlhelm'], ['Iconic Objects (Mémorial de Verdun)', 'https://memorial-verdun.fr/en?p=2908'], ['Heer Panzer Crew Uniforms (Panzerworld)', 'https://panzerworld.com/uniforms-heer-introduction'], ['German tank crew uniforms in WWI (HistoryRise)', 'https://historyrise.com/article/german-tank-crew-uniforms-and-equipment-during-wwi/']],
  Italie: [['The grey-green uniform (Esercito italiano)', 'https://www.esercito.difesa.it/en/History/pagine/the-grey-green-uniform.aspx'], ['M33 helmet (Wikipédia)', 'https://en.wikipedia.org/wiki/M33_helmet'], ['Adrian helmet (Wikipédia)', 'https://en.wikipedia.org/wiki/Adrian_helmet']],
  Russie: [['Gymnastyorka (Wikipédia)', 'https://en.wikipedia.org/wiki/Gymnastyorka']],
  URSS: [['Early Red Army Uniforms (Russian Warrior)', 'https://w.russianwarrior.com/1935_uni_index_army.htm'], ['Differences in uniform of the tank troops (CIA Reading Room)', 'https://www.cia.gov/readingroom/node/1111975']],
  'États-Unis': [['From Doughboy to GI helmet (Warfare History Network)', 'https://warfarehistorynetwork.com/article/from-doughboy-to-gi-helmet/'], ['Collecting tanker helmets (Warfare History Network)', 'https://warfarehistorynetwork.com/article/collecting-tanker-helmets/'], ['M1 helmet (Wikipédia)', 'https://en.wikipedia.org/wiki/M1_helmet']],
  Suède: [['Swedish military uniforms (Wikipédia)', 'https://en.wikipedia.org/wiki/Swedish_military_uniforms'], ['Uniforms, armoured troops, Sweden (Hans Högman)', 'https://hhogman.se/uniforms-armored-troops-swe.htm']],
  'Autriche-Hongrie': [['Austro-Hungarian Army (Wikipédia)', 'https://en.wikipedia.org/wiki/Austro-Hungarian_Army'], ['Cadet grey (Wikipédia)', 'https://en.wikipedia.org/wiki/Cadet_grey']],
  Belgique: [['From the Yser to the Scheldt', 'https://corcor16.neocities.org/Completed/uea_1916'], ['Adrian helmet (Wikipédia)', 'https://en.wikipedia.org/wiki/Adrian_helmet']]
};
// Ce que montrent les photos et planches de référence (Wikimedia Commons) pour chaque coiffure : [description, références]
const PLATE = ['Planche « Kopfbedeckungen und Gradabzeichen », Soldatenfreund (Commons)', 'https://commons.wikimedia.org/wiki/Special:Search?search=SOLDATENFREUND+Tafel+05+Kopfbedeckungen'];
export const HEAD_DETAILS = {
  brodie: ['bol peu profond à très large bord plat, peinture kaki mate ; jugulaire de cuir. Les hommes de la photo de 1917 portent la veste à col ouvert et le pantalon de même drap.', [['Australian infantry, Ypres 1917 (Commons, domaine public)', 'https://commons.wikimedia.org/wiki/File:Australian_infantry_small_box_respirators_Ypres_1917.jpg']]],
  stahlhelm: ['calotte profonde, visière avant courte et protège-nuque saillant (modèle 1916) ; teinte gris-vert, plus claire et plus verte sur le modèle 1935. La troupe de 1916-1918 porte une vareuse sombre, un pantalon plus clair et des bottes montantes. Le M33 italien, à calotte arrondie sans visière, est de teinte kaki olive.', [['Bundesarchiv Bild 146-1992-005-36, Stahlhelm M1916 (Commons, CC BY-SA 3.0 de)', 'https://commons.wikimedia.org/wiki/File:Bundesarchiv_Bild_146-1992-005-36,_Deutsche_Soldaten_mit_Stahlhelm_M1916_auf_dem_Marsch.jpg'], PLATE, ['M33 helmet (Commons, domaine public)', 'https://commons.wikimedia.org/wiki/File:M33_p_b.jpg']]],
  beret: ['Schutzmütze des Panzertruppen : large béret noir bombé sur calotte matelassée, bord noir de protection, insigne à l’aigle et à la cocarde sur le devant.', [PLATE]],
  cap: ['calot ou casquette de campagne, de même drap que la tenue.', []],
  adrian: ['bombe à cimier, visière avant et petit couvre-nuque ; porté avec la tenue bleu horizon.', []],
  tank: ['casque rembourré qui protège des chocs contre les parois du char.', []],
  flight: ['calotte de cuir serrée avec lunettes relevées sur le front.', []],
  peaked: ['casquette à haut fond et visière, de même drap que la tenue ; la visière est plus sombre.', []]
};

// Détails de tenue : équipement et jambières par nation et époque (d'après les sources citées plus haut ; les couleurs restent approximatives)
const EQUIP = { 'Royaume-Uni': [138, 126, 84], France: [88, 58, 36], Allemagne: [44, 32, 26], Italie: [86, 58, 36], Russie: [70, 48, 32], URSS: [70, 48, 32], 'États-Unis': [120, 114, 80], Suède: [70, 48, 32], Belgique: [86, 58, 36], 'Autriche-Hongrie': [86, 58, 36] };
const LEGWEAR = { 'Royaume-Uni': ['puttees', 'puttees', 'gaiters'], France: ['puttees', 'puttees', 'gaiters'], Allemagne: ['tall', 'tall', 'tall'], Italie: ['puttees', 'puttees'], Russie: ['tall'], URSS: ['tall', 'tall'], 'États-Unis': ['gaiters', 'gaiters'], Suède: ['tall'], Belgique: ['puttees'], 'Autriche-Hongrie': ['puttees', 'puttees'] };
const KIT = {
  Tankiste: ['buttons', 'pockets', 'collar', 'belt', 'holster'],
  Fantassin: ['buttons', 'pockets', 'collar', 'belt', 'pouches', 'canteen', 'haversack'],
  Aviateur: ['collar', 'belt', 'scarf'],
  Officier: ['buttons', 'pockets', 'collar', 'belt', 'holster']
};
const withKit = (uni, nation, i, role) => {
  const legs = role === 'Aviateur' ? 'tall' : LEGWEAR[nation]?.[i];
  const noLegwear = nation === 'Allemagne' && i === 2 && role === 'Tankiste';   // l'équipage de Panzer porte des bottines
  return { ...uni, kit: [...KIT[role], ...(legs && !noLegwear ? [legs] : [])], leather: EQUIP[nation] || [86, 58, 36] };
};
/** Tenue d'un rôle, pour l'époque numéro i d'une nation (voir eras), avec ses détails. @returns {Uniform} */
export const outfit = (nation, i, role) => withKit(outfitBase(nation, i, role), nation, i, role);
