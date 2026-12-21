// Versions dont le modèle 3D a été dessiné d'après un plan. Les variantes déduites d'un autre
// véhicule (Mark I à III, V*, tourelle Girod…) ou tracées d'après les seules cotes n'y sont pas.
export const MODELLED = new Set(['scA', 'willie', 'tsar', 'mk9', 'ford3', 'c2', 'c2bis', 'c2L', 'auPut', 'auKeg', 'au2', 'min14', 'lanch', 'rr20', 'rr21i', 'pgAC', 'a5p', 'ev4', 'lzm', 'lz1', 'wam', 'wl50', 'wl80', 'wh17', 'obs', 'mk4-male', 'mk4-femelle', 'mark5-male', 'mark5-femelle', 'mk8',
  'ftR', 'ftOm', 'ftOc', 'ft75', 'ft75c', 'ftTSF', 'ft31', 'm17m', 't18', 'su18', 'a7', 'a7F', 'a7M', 'sc1', 'sc2', 'f21', 'f30', 'kw', 'lk2', 'sch', 'fi2', 'whip']);
// Modèle reconstitué face par face d'après des photos et images, sans plan complet de l'extérieur.
export const FROM_IMAGES = new Set(['medB', 'medC', 'sc220', 'sc280']);
// Documents d'époque réunis (plans/historique) : plan, ou photos pour les reconstructions.
export const HISTORIC_PLAN = new Set(['a7']);
export const HISTORIC_PHOTO = new Set(['wam15', 'a7L', 'medB', 'medC', 'sc220', 'sc280']);

// Intérieur dessiné d'après des documents (coupe, relevé) ; pour les autres, la disposition est estimée (voir buildInterior).
export const INTERIOR = new Set(['medB', 'medC', 'ftR', 'ftOm', 'ftOc', 'ftGm', 'ftGc', 'ft31', 'ftTSF', 'ftProj', 'm17m', 'm17c', 'm17tsf', 'm17a1']);

export const planTags = id => [
  MODELLED.has(id) ? ['Modélisé avec plan', 'plan-full'] : FROM_IMAGES.has(id) ? ['Reconstruction image', 'plan-image'] : ['Sans plan', 'plan-missing'],
  ...(HISTORIC_PLAN.has(id) ? [['Plan historique', 'plan-historic']] : []),
  ...(HISTORIC_PHOTO.has(id) ? [['Photo historique', 'plan-historic']] : []),
  INTERIOR.has(id) ? ['Intérieur', 'plan-interior'] : ['Intérieur estimé', 'plan-estimated']
];

// Armes dont le modèle 3D (src/data/arms3d.js) a été dessiné d'après un plan (plans/moderne/armes/).
export const WEAPON_MODELLED = new Set(['vickers', 'lewis', 'hotchkiss303', 'hotchkiss8', 'mg08', 'maxim1910', 'c75', 'mg0815']);
export const weaponPlanTags = id => [WEAPON_MODELLED.has(id) ? ['Modélisé avec plan', 'plan-full'] : ['Sans plan', 'plan-missing']];
