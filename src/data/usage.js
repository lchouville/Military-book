// Emploi des armes d'infanterie par un tireur : positions de tir et longueur dessinée (cm).
// Longueurs : celles des fiches quand elles existent, sinon valeurs approximatives (à vérifier) ; les modes de tir sont ceux d'emploi courant de chaque arme.
export const POSITIONS = {
  bipied: 'Sur bipied, tireur couché',
  trepied: 'Sur trépied, tireur à genoux',
  traineau: 'Sur affût traîneau à quatre pieds (Schlitten 08), tireur à genoux',
  roues: 'Sur affût à roues, tireur à genoux',
  cart: 'Sur charrette à bras : arme, caisses et bidon sur le plateau, un homme à la flèche, un autre qui pousse',
  portage: 'En déplacement : arme, affût et caisses de munitions portés par trois hommes',
  main: 'Portée, tirée à la hanche',
  epaule: 'Épaulée, crosse fixée au talon (en carabine)'
};
// crew : positions où un servant alimente l'arme (caisse de munitions, bande ou chargeur)
// Pièces d'artillerie : catégorie de l'affût (campagne, obusier, montagne, antichar, mortier, aa) et type de flèche (mono, split). Seulement les pièces qui ont réellement existé sur affût terrestre : pas d'image pour les canons de char, de casemate ou de marine sans version terrestre (bs75, tr75, tsar76, kw77, sixLong, sixShort, sa18, hps, vt37, nordenfelt57).
export const ARTY_CAPTIONS = {
  campagne: 'En batterie : pièce de campagne sur affût à roues, avec ses servants',
  obusier: 'En batterie : obusier en tir courbe sur son affût, avec ses servants',
  montagne: 'En batterie : pièce de montagne légère derrière son bouclier, avec ses servants',
  antichar: 'En batterie : pièce d’infanterie ou antichar derrière son bouclier, avec ses servants',
  mortier: 'En batterie : mortier lourd sur sa plate-forme, avec ses servants',
  aa: 'En batterie : pièce antiaérienne sur socle à trois pieds, avec ses servants'
};
const arty = (cat, trail = 'mono') => ({ modes: ['batterie'], cat, trail });
export const USAGE = {
  c75: arty('campagne'), c76: arty('campagne'), bl60: arty('campagne', 'split'), gpf194: arty('campagne', 'split'),
  ob155: arty('obusier', 'split'), bl6: arty('obusier', 'split'), ob220: arty('obusier', 'split'), mo280: arty('mortier'),
  c65: arty('montagne'), trp16: arty('antichar'), pompom: arty('aa'),
  vickers: { len: 107, modes: ['trepied'], water: true, crew: ['trepied'] },
  hotchkiss1909: { len: 120, modes: ['trepied'], crew: ['trepied'] },
  hotchkiss303: { len: 123, modes: ['trepied'], crew: ['trepied'] },
  hotchkiss8: { len: 127, modes: ['trepied'], crew: ['trepied'] },
  lewis: { len: 128, modes: ['bipied', 'main'], crew: ['bipied'] },
  fm2429: { len: 108, modes: ['bipied', 'main'] },
  dt: { len: 118, modes: ['bipied'] },
  fedorov: { len: 104, modes: ['main'] },
  mg0815: { len: 140, modes: ['bipied', 'main'], water: true, crew: ['bipied'] , cart: true },
  mg08: { len: 118, modes: ['traineau', 'trepied', 'bipied'], water: true, crew: ['traineau', 'trepied', 'bipied'], cart: true },
  revelli: { len: 118, modes: ['trepied'], water: true, crew: ['trepied'] },
  kspm14: { len: 95, modes: ['trepied'], water: true, crew: ['trepied'] },
  m1919: { len: 103, modes: ['trepied'], crew: ['trepied'] },
  maxim1910: { len: 107, modes: ['roues'], water: true, crew: ['roues'] },
  luger1900: { len: 24, modes: ['main'] }, luger04: { len: 27, modes: ['main'] }, p08: { len: 22, modes: ['main'] }, lp08: { len: 32, modes: ['main'] }, lp08drum: { len: 32, modes: ['main'] }, lugercarbine: { len: 73, modes: ['epaule'] },
  h132: { len: 167, modes: ['trepied'], crew: ['trepied'] }
};

// Pièces trop lourdes pour un seul homme : l'arme et son affût se portent séparément. Renvoie le type d'affût, ou undefined.
export const support = id => USAGE[id].modes.find(m => m === 'trepied' || m === 'traineau');
