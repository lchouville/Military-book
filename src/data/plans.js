// Versions dont le modèle 3D a été dessiné d'après un plan. Les variantes déduites d'un autre
// véhicule (Mark I à III, V*, tourelle Girod…) ou tracées d'après les seules cotes n'y sont pas.
export const MODELLED = new Set(['gar', 'garN', 'sc25', 'sch3', 'd3', 'n17', 'd7', 'hp100', 'spad13', 'camel', 'camel2f', 'scA', 'willie', 'tsar', 'mk9', 'ford3', 'c2', 'c2bis', 'c2L', 'auPut', 'auKeg', 'au2', 'min14', 'lanch', 'rr20', 'rr21i', 'pgAC', 'a5p', 'ev4', 'lzm', 'lz1', 'wam', 'wl50', 'wl80', 'wh17', 'obs', 'mk4-male', 'mk4-femelle', 'mark5-male', 'mark5-femelle', 'mk8',
  'ftR', 'ftOm', 'ftOc', 'ft75', 'ft75c', 'ftTSF', 'ft31', 'm17m', 't18', 't1830', 'su18', 'a7', 'a7F', 'a7M', 'sc1', 'sc2', 'f21', 'f30', 'kw', 'lk2', 'sch', 'fi2', 'whip']);
// Modèle reconstitué face par face d'après des photos et images, sans plan complet de l'extérieur.
export const FROM_IMAGES = new Set(['orion1', 'orion2', 'sch3t', 'fcm1a', 'fcm1a75', 'mk6', 'mk7', 'md', 'md0', 'md2', 'mdL', 'mdT', 'pg18', 'sch2', 'oe253', 'oe153', 'oe53', 'ca33', 'ca36', 'hp400', 'medB', 'medC', 'sc220', 'sc280', 'jep', 'a7L', 'a7U', 'lk1', 'orion2t', 'jepCh']);
// Documents d'époque réunis (plans/historique) : plan, ou photos pour les reconstructions.
export const HISTORIC_PLAN = new Set(['sch3t', 'fcm1a', 'sc25', 'sch2', 'sch3', 'd3', 'hp100', 'camel2f', 'a7', 'dr1', 'redbaron']);
export const HISTORIC_PHOTO = new Set(['orion1', 'orion2', 'lk1', 'fcm1a', 'fcm1a75', 'mother', 'mk5ss-male', 'mk5ss-femelle', 'mk6', 'mk7', 'md', 'md0', 'md2', 'mdL', 'mdT', 'pg18', 'sch2', 'oe253', 'oe153', 'oe53', 'd3', 'n17', 'd7', 'ca33', 'hp400', 'gotha5', 'dr1', 'redbaron', 'wam15', 'a7L', 'medB', 'medC', 'sc220', 'sc280', 'jep', 'jepCh']);

// Intérieur dessiné d'après des documents (coupe, relevé) ; pour les autres, la disposition est estimée (voir buildInterior).
// Pas d'intérieur à montrer (avions : ni bouton ni étiquette « Intérieur »).
export const NO_INTERIOR = new Set(['oe253', 'oe153', 'oe53', 'd3', 'd3oaw', 'n17', 'n17uk', 'n17bis', 'n21', 'n23', 'd7', 'd7f', 'ca33', 'ca36', 'hp100', 'hp400', 'gotha5', 'gotha5a', 'gotha5b', 'spad13', 'spad17', 'spad21', 'spad22', 'camel', 'camel2f', 'camelComic', 'camelTaper', 'camelTF1', 'camelTrainer', 'dr1', 'redbaron']);
export const INTERIOR = new Set(['medB', 'medC', 'ftR', 'ftOm', 'ftOc', 'ftGm', 'ftGc', 'ft31', 'ftTSF', 'ftProj', 'm17m', 'm17c', 'm17tsf', 'm17a1']);

export const planTags = id => [
  MODELLED.has(id) ? ['Modélisé avec plan', 'plan-full'] : FROM_IMAGES.has(id) ? ['Reconstruction image', 'plan-image'] : ['Sans plan', 'plan-missing'],
  ...(HISTORIC_PLAN.has(id) ? [['Plan historique', 'plan-historic']] : []),
  ...(HISTORIC_PHOTO.has(id) ? [['Photo historique', 'plan-historic']] : []),
  ...(NO_INTERIOR.has(id) ? [] : [INTERIOR.has(id) ? ['Intérieur', 'plan-interior'] : ['Intérieur estimé', 'plan-estimated']])
];

// Armes dont le modèle 3D (src/data/arms3d.js) a été dessiné d'après un plan (plans/moderne/armes/).
export const WEAPON_MODELLED = new Set(['vickers', 'lewis', 'hotchkiss303', 'hotchkiss8', 'maxim1910', 'c75', 'mg0815']);
// Luger : chaque version est reconstituée d'après des photos de cette version (plans/historique/luger) ; le plan d'usine DWM de 1904 et les brevets
// (plans/historique/luger) sont d'époque mais d'une version voisine, d'où « Plan historique » sans « Modélisé avec plan ». La Pistole 1900 n'a pas de photo : « Sans plan ».
// mg08 : l'arme vient d'un plan coté (the-blueprints), mais son affût-traîneau est reconstitué d'après deux photos non cotées (mg08-sled-1/2.jpg) : reconstruction image, pas plan complet.
export const WEAPON_FROM_IMAGES = new Set(['mg08', 'mg14', 'cooper20', 'bomb25', 'p08', 'luger04', 'lp08', 'lp08drum', 'lugercarbine', 'stokes3', 'lemw', 'lebel', 'gewehr98', 'gewehr88', 'kar98a', 'g98scope', 'tankgewehr', 'm1911', 'fn1910', 'steyr1912', 'ruby', 'berthier', 'carcano', 'm95', 'arisaka', 'm1917', 'chauchat', 'mp18', 'bar', 'rsc1917', 'c96', 'c96red9', 'c96carbine', 'm712', 'smle', 'mosin91', 'springfield03', 'mas1892', 'webleyMk6', 'nagant1895']);
export const WEAPON_HISTORIC_PLAN = new Set(['luger1900', 'luger04', 'p08', 'lp08', 'lp08drum', 'lugercarbine']);
export const weaponPlanTags = id => [
  WEAPON_MODELLED.has(id) ? ['Modélisé avec plan', 'plan-full'] : WEAPON_FROM_IMAGES.has(id) ? ['Reconstruction image', 'plan-image'] : ['Sans plan', 'plan-missing'],
  ...(WEAPON_HISTORIC_PLAN.has(id) ? [['Plan historique', 'plan-historic']] : [])
];
