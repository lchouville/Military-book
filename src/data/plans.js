// Versions dont le modèle 3D a été dessiné d'après un plan. Les variantes déduites d'un autre
// véhicule (Mark I à III, V*, tourelle Girod…) ou tracées d'après les seules cotes n'y sont pas.
export const MODELLED = new Set(['willie', 'tsar', 'mk9', 'ford3', 'c2', 'c2bis', 'c2L', 'auPut', 'auKeg', 'au2', 'min14', 'lanch', 'rr20', 'rr21i', 'pgAC', 'a5p', 'ev4', 'lzm', 'lz1', 'wam', 'wl50', 'wl80', 'wh17', 'obs', 'mk4-male', 'mk4-femelle', 'mark5-male', 'mark5-femelle', 'mk8',
  'ftR', 'ftOm', 'ftOc', 'ft75', 'ft75c', 'ftTSF', 'ft31', 'm17m', 't18', 'su18', 'a7', 'a7F', 'a7M', 'sc1', 'sc2', 'f21', 'f30', 'kw', 'lk2', 'sch', 'fi2', 'whip']);
// Versions pour lesquelles un document d'époque est réuni (plans/historique).
export const HISTORIC_PLAN = new Set(['a7']);

export const planTags = id => [
  MODELLED.has(id) ? ['Modélisé avec plan', 'plan-full'] : ['Sans plan', 'plan-missing'],
  ...(HISTORIC_PLAN.has(id) ? [['Plan historique', 'plan-historic']] : [])
];

// Armes dont le modèle 3D (src/data/arms3d.js) a été dessiné d'après un plan (plans/moderne/armes/).
export const WEAPON_MODELLED = new Set(['vickers', 'lewis', 'hotchkiss303', 'hotchkiss8', 'mg08', 'maxim1910', 'c75', 'mg0815']);
export const weaponPlanTags = id => [WEAPON_MODELLED.has(id) ? ['Modélisé avec plan', 'plan-full'] : ['Sans plan', 'plan-missing']];
