// Armes entières (partie intérieure comprise), pour les fiches et les véhicules ouverts.
// Cotes en cm : x depuis la bouche vers l'arrière, y vers le haut depuis l'axe du tube, z vers le côté.
// ['t', x0, x1, rayon, y, z, matière]   tube dans l'axe
// ['s', [x,y,z], [x,y,z], rayon, matière] tube quelconque
// ['p', [[x,y]…], demi-largeur, z, matière] profil convexe extrudé
const t = (x0, x1, r, y = 0, z = 0, m = 'steel') => ['t', x0, x1, r, y, z, m];
const s = (a, b, r, m = 'steel') => ['s', a, b, r, m];
const p = (pts, w, z = 0, m = 'steel') => ['p', pts, w, z, m];
const box = (x0, x1, y0, y1, w, z = 0, m = 'steel') => p([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], w, z, m);
// Corps de bombe : le profil [abscisse, rayon] est lissé en tranches fines
const ogive = prof => prof.slice(1).map(([x1, r1], i) => ['c', prof[i][0], x1, [prof[i][1], r1], 0, 0, 'steel']);
const fins = (from, count, step, r) => Array.from({ length: count }, (_, i) => t(from + i * step, from + i * step + step * .45, r));

// Poignée-pistolet et pontet, sous le boîtier à l'abscisse x
const grip = (x, y = -6, k = 1) => [
  p([[x, y], [x + 5 * k, y], [x + 8 * k, y - 11 * k], [x + 3.5 * k, y - 12 * k]], 1.6 * k, 0, 'wood'),
  s([x - 5 * k, y, 0], [x - 3 * k, y - 4 * k, 0], .5 * k, 'dark'), s([x - 3 * k, y - 4 * k, 0], [x + 2 * k, y - 4 * k, 0], .5 * k, 'dark')];
// Doubles poignées à l'arrière des mitrailleuses de type Maxim
const spades = x => [box(x, x + 3, -6, 5, 3.5, 0, 'dark'),
  ...[-4, 4].flatMap(z => [s([x + 2, 3, z], [x + 7, 3, z], .8, 'dark'), s([x + 7, -4, z], [x + 7, 7, z], 1.5, 'wood')])];
// Bande de cartouches : traverse le boîtier, sort par le côté droit et descend en courbe dans la caisse de munitions.
// Les pièces portent le repère 'belt' : une scène avec servant les retire pour dessiner sa propre bande.
const belt = (x, z = 5) => {
  const at = u => [x - 10 * u, 1 - 34 * u ** 1.5, -z - 16 * u ** .8], parts = [];
  for (let n = 0; n < 26; n++) {   // cartouches côte à côte, axe parallèle à celui de l'arme : douille de laiton, balle vers la bouche
    const [cx, cy, cz] = at(n / 26);
    parts.push(s([cx - 2.9, cy, cz], [cx + 2.9, cy, cz], .66, 'brass'), s([cx - 5.6, cy, cz], [cx - 2.9, cy, cz], .46, 'steel'));
  }
  parts.push(box(x - 22, x + 2, -48, -33, 7, -z - 16, 'dark'), box(x - 22, x + 2, -34, -33, 7.4, -z - 16, 'steel'));   // caisse et son couvercle
  return parts.map(part => [...part, 'belt']);
};
// Bande rigide Hotchkiss qui traverse le boîtier
const strip = x => [box(x, x + 5, .4, 1.6, 16, 3, 'brass'), box(x + 1, x + 4, 1.6, 2.8, 9, -9, 'brass')];

// Canon à culasse : tube en deux diamètres, bloc de culasse et frein de recul sous le tube
const gun = (len, r, from, wedge = len * .14) => [
  t(0, 3, r * 1.15), t(3, len * .55, r), t(len * .55, from, r * 1.35),
  box(from, from + wedge, -r * 2, r * 2, r * 1.8), box(from + wedge * .35, from + wedge * .65, -r * 2.5, r * 2.5, r * 1.2, 0, 'dark'),
  s([from + wedge * .5, r * 2, -r * 1.8], [from + wedge * .85, r * 3, -r * 2.2], r * .22, 'dark')];
const recoil = (x0, x1, r, y, z = 0) => [t(x0, x1, r, y, z, 'dark'), t(x0 - r, x0, r * .6, y, z), box(x1 - r * 2, x1, y, 0, r * .7, z, 'dark')];
// Crosse d'épaule d'un petit canon pointé à la main
const shoulder = (x, k = 1) => [s([x, -2 * k, -4 * k], [x + 24 * k, -4 * k, -4 * k], 1.4 * k), p([[x + 23 * k, 2 * k], [x + 28 * k, 3 * k], [x + 28 * k, -13 * k], [x + 23 * k, -9 * k]], 3 * k, -4 * k, 'wood')];
const trunnions = (x, y, w, r) => s([x, y, -w], [x, y, w], r, 'dark');
// Volant de pointage, sur le côté
const wheel = (x, y, z, r) => [...Array.from({ length: 12 }, (_, i) => {
  const at = n => [x + r * Math.cos(n * Math.PI / 6), y + r * Math.sin(n * Math.PI / 6), z];
  return s(at(i), at(i + 1), r * .12, 'dark');
}), s([x - r, y, z], [x + r, y, z], r * .08, 'dark'), s([x, y - r, z], [x, y + r, z], r * .08, 'dark')];

export const ARMS3D = {
  // --- Mitrailleuses à refroidissement par eau ---
  vickers: [t(0, 3, 2.2), t(3, 7, 3.4), t(7, 68, 5), t(10, 12, 5.5, 0, 0, 'dark'), t(63, 68, 5.5, 0, 0, 'dark'),
    box(68, 104, -6, 6, 3.8), box(70, 90, 6, 8, 2.5, 0, 'dark'), s([40, 5, 0], [40, 9, 0], 1.2, 'dark'),
    s([88, -3, 4.8], [100, 3, 4.8], 1, 'dark'), s([100, 3, 4.8], [103, -2, 4.8], 1.4), ...spades(104), ...belt(76)],
  maxim1910: [t(0, 9, 1.6), t(9, 11, 3.2), t(11, 62, 5.2), t(14, 16, 5.8, 0, 0, 'dark'), t(57, 62, 5.8, 0, 0, 'dark'), s([36, 5, 0], [36, 8.5, 0], 3, 'dark'),
    box(62, 98, -7, 6, 4), box(66, 86, 6, 8, 3, 0, 'dark'), s([82, -2, 5], [93, 3, 5], 1, 'dark'), ...spades(98), ...belt(70)],
  // Le canon dépasse du manchon légèrement excentré vers le bas, pas dans son axe.
  mg08: [t(0, 5, 1.2, -1), t(5, 9, 3.5, 0, 0, 'dark'), t(9, 70, 5.4), t(30, 33, 5.9, 0, 0, 'dark'), t(66, 72, 6, 0, 0, 'dark'), s([12, 5, 0], [12, 10, 0], .7, 'dark'),
    p([[72, 6], [86, 6], [112, 3], [112, -6], [72, -6]], 4), box(86, 112, -15, -6, 4.2, 0, 'dark'),
    s([68, -6, 0], [73, -14, 0], 1, 'dark'), s([74, 8, 0], [74, 11, 0], 1, 'dark'), ...spades(112), ...belt(78)],
  revelli: [t(0, 11, 1.2), t(11, 62, 4.4), t(11, 14, 4.9, 0, 0, 'dark'), t(58, 62, 4.9, 0, 0, 'dark'), s([55, -4, 0], [55, -9, 0], 1.2, 'dark'),
    box(62, 100, -6, 6, 3.6), box(80, 92, 6, 9, 2.5, 0, 'dark'), s([92, 7, 0], [101, 7, 0], 1.1),
    box(68, 79, -5, 9, 5.5, 9, 'dark'), box(69, 78, -3, 7, .6, 15, 'brass'), ...spades(100)],
  // d'après une photo de profil (Gonzosft) : manchon ajouré, crosse en bois, poignée-pistolet
  mg14: [t(0, 3, 1.7, 0, 0, 'dark'), t(3, 6, 1.1), t(6, 63, 3.2), ...[12, 22, 32, 42, 52].flatMap(x => [-1, 1].map(k => s([x, 1.2, 3.1 * k], [x + 7, 1.2, 3.1 * k], .7, 'dark'))),
    box(63, 107, -5, 4.4, 3), box(72, 77, 4.4, 7.5, .6, 0, 'dark'), s([80, -2, 0], [80, -2, 9], 6, 'dark'), ...grip(104, -5),
    p([[107, 2.5], [115, 1], [115, -4], [107, -4]], 1.8, 0, 'wood'), p([[115, 1], [127.5, 1], [127.5, -12], [115, -4]], 2.3, 0, 'wood')],
  // bombes : ogive, corps, queue et quatre ailettes
  cooper20: [t(0, 5, 2, 0, 0, 'brass'), ...ogive([[5, 3.6], [9, 3.8], [13, 5.6], [20, 6.25], [26, 6], [32, 4.8], [37, 3.2]]), t(37, 61, 2.3, 0, 0, 'wood'), t(61, 62, 1),
    p([[41, 2], [61, 2], [61, 8], [44, 8]], .3), p([[41, -2], [61, -2], [61, -8], [44, -8]], .3), ...[-1, 1].map(k => box(43, 61, -.3, .3, 3, 5 * k))],
  raf112: [...ogive([[0, 3], [6, 8], [14, 11], [26, 11.5], [40, 9], [52, 6], [60, 3.5]]), t(60, 80, 3.5),
    p([[56, 3], [80, 3], [80, 13], [66, 13]], .5), p([[56, -3], [80, -3], [80, -13], [66, -13]], .5), ...[-1, 1].map(k => box(62, 80, -.5, .5, 5, 8 * k))],
  raf1650: [...ogive([[0, 8], [20, 19], [50, 23], [110, 23], [150, 16], [185, 9]]), t(185, 260, 8),
    p([[170, 8], [260, 8], [260, 30], [205, 30]], 1), p([[170, -8], [260, -8], [260, -30], [205, -30]], 1), ...[-1, 1].map(k => box(190, 260, -1, 1, 11, 19 * k))],
  bomb25: [...ogive([[0, 2.5], [6, 6], [14, 8.8], [24, 9.5], [34, 8.8], [46, 6.8], [58, 4.2], [66, 2.5]]), t(66, 90, 2.5),
    p([[64, 2], [90, 2], [90, 10], [72, 10]], .4), p([[64, -2], [90, -2], [90, -10], [72, -10]], .4), ...[-1, 1].map(k => box(70, 90, -.4, .4, 4, 6 * k))],
  mg0815: [t(0, 5, 1.2), t(5, 9, 3.2, 0, 0, 'dark'), t(9, 80, 4.6), t(12, 15, 5.1, 0, 0, 'dark'), t(76, 80, 5.1, 0, 0, 'dark'),
    p([[80, 5], [104, 5], [112, 2], [112, -5], [80, -5]], 3.6), box(84, 100, 5, 7, 2.2, 0, 'dark'), s([82, 7, 0], [82, 10, 0], .8, 'dark'), ...grip(102, -5),
    p([[112, 1], [122, -1], [122, -6], [112, -5]], 2, 0, 'wood'), p([[122, -1], [142, 1], [142, -14], [122, -6]], 2.4, 0, 'wood'),
    ...[-1, 1].map(k => s([72, -3, k * 3], [66, -26, k * 15], 1, 'dark')), ...belt(90)],
  // Schwarzlose d'aviation : sans manchon d'eau (forme déduite de la version terrestre)
  schw16: [t(0, 5, 2.6, 0, 0, 'dark'), t(5, 56, 1.4),
    p([[56, 6], [82, 8], [92, 4], [92, -7], [56, -6]], 4.2), box(62, 76, 7, 11, 3, 0, 'dark'), ...belt(66)],
  kspm14: [t(0, 5, 2.6, 0, 0, 'dark'), t(5, 12, 1.4), t(12, 56, 4.8), t(14, 17, 5.3, 0, 0, 'dark'), t(52, 56, 5.3, 0, 0, 'dark'), s([30, 4, 0], [30, 8, 0], 1.4, 'dark'),
    p([[56, 6], [82, 8], [92, 4], [92, -7], [56, -6]], 4.2), box(62, 76, 7, 11, 3, 0, 'dark'), ...spades(92), ...belt(66)],
  // --- Mitrailleuses à refroidissement par air ---
  marlin: [t(0, 3, 1.9), t(3, 55, 1.3), t(25, 55, 2), s([6, 0, 0], [6, 4, 0], .6, 'dark'), t(14, 40, 1, -4), box(36, 40, -4, 0, 1),
    box(55, 85, -6, 5, 3.2), box(60, 74, 5, 7, 2, 0, 'dark'), s([85, 1, 0], [90, 1, 0], 1.4, 'dark'), ...grip(80, -6, 1.2), ...belt(64, 4.5)],
  m1919: [t(0, 5, 1.2), t(5, 9, 2.6, 0, 0, 'dark'), t(9, 50, 3.9),
    ...[13, 25, 37].flatMap(x => [-3.8, 3.8].flatMap(z => [s([x, 1.6, z], [x + 9, 1.6, z], .8, 'dark'), s([x, -1.6, z], [x + 9, -1.6, z], .8, 'dark')])), // manchon ajouré
    box(50, 85, -6, 6, 3.4), box(54, 72, 6, 8, 2.4, 0, 'dark'), s([62, 8, 0], [62, 11, 0], .7, 'dark'), s([78, 1, 3.5], [82, 1, 7], 1, 'dark'), ...grip(84, -5, 1.3), ...belt(58)],
  lewis: [t(0, 5, 3.5, 0, 0, 'dark'), t(5, 62, 5.4), t(10, 13, 5.9, 0, 0, 'dark'), t(60, 66, 4.5, 0, 0, 'dark'),
    box(66, 98, -5, 4.5, 3.2), s([76, 4.5, 0], [76, 7, 0], 4, 'dark'), s([76, 6.5, 0], [76, 11, 0], 11, 'dark'), s([76, 11, 0], [76, 14, 0], 2),
    s([84, -6, -2], [84, -6, 2], 3.5), ...grip(90, -5),
    p([[98, 2.5], [108, 0], [108, -6], [98, -4.5]], 2.2, 0, 'wood'), p([[108, 0], [128, 2.5], [128, -13], [108, -6]], 2.6, 0, 'wood'), box(128, 129.5, -13, 2.5, 2.8, 0, 'dark')],
  hotchkiss8: [t(0, 3, 2.2), t(3, 45, 1.5), s([22, 0, 0], [22, 5, 0], .8, 'dark'), t(30, 40, 2.4), ...fins(44, 5, 3.8, 4.8), t(44, 63, 2),
    t(14, 22, 2, -5.5, 0, 'dark'), t(22, 62, 1.4, -5.5), box(36, 40, -5.5, 0, 1.5),
    p([[63, 5.5], [90, 5.5], [100, -1], [100, -7], [63, -6]], 4), box(68, 84, 5.5, 8, 2, 0, 'dark'), ...grip(89, -6.5, 1.15),
    s([100, -3, 0], [114, -3, 0], 1.6, 'dark'), p([[113, -2], [120, 6], [123, 6], [118, -4]], 2.6, 0, 'dark'), p([[113, -2], [118, -4], [122, -13], [119, -13]], 2.6, 0, 'dark'), ...strip(72)],
  mac31: [t(0, 5, 2.4, 0, 0, 'dark'), t(5, 45, 2.2), t(45, 55, 3), t(12, 55, 1.2, -4), box(55, 88, -6, 5, 3.4), box(60, 76, 5, 7.5, 2, 0, 'dark'),
    s([68, 1, 3], [68, 1, 12], 11, 'dark'), ...grip(82, -6, 1.2)],
  // d'après les cotes publiées, sans plan : à reprendre si un plan est fourni
  fm2429: [t(0, 6, 1.7, 0, 0, 'dark'), t(6, 50, 1.2), t(30, 50, 1.9), box(50, 76, -5, 3.5, 2.4), p([[54, 3.5], [62, 3.5], [66, 17], [59, 18]], 1.6, 0, 'dark'),
    ...grip(72, -5, 1.1), p([[76, 2], [108, 0], [108, -12], [76, -4]], 2.2, 0, 'wood'), s([16, -1, 0], [24, -22, 6], .7, 'dark'), s([16, -1, 0], [24, -22, -6], .7, 'dark')],
  h132: [t(0, 7, 3.4, 0, 0, 'dark'), t(7, 55, 2.4), ...fins(55, 9, 3.6, 6), t(55, 100, 3.2), box(100, 148, -8, 7, 5), p([[112, 7], [124, 7], [134, 30], [124, 33]], 3, 0, 'dark'),
    ...spades(148)],
  dt: [t(0, 5, 2, 0, 0, 'dark'), t(5, 24, 1.2), t(24, 48, 3), t(10, 48, 1.2, -4), box(48, 72, -5, 4, 3), s([60, 4, 0], [60, 10, 0], 9, 'dark'),
    ...grip(68, -5, 1.2), s([72, 1, 0], [96, 1, 0], 1.2, 'dark'), box(95, 98, -9, 5, 3, 0, 'dark')],
  fedorov: [-4, 4].flatMap(z => [t(0, 5, 1.3, 0, z, 'dark'), t(5, 40, 1, 0, z), t(22, 40, 2, 0, z, 'wood'), box(40, 66, -5, 3.5, 2.4, z),
    p([[46, -5], [53, -5], [50, -19], [44, -18]], 1.4, z, 'dark'), p([[35, -2], [40, -2], [39.5, -13], [35.5, -13]], 1.6, z, 'wood'), // poignée avant, devant le chargeur
    s([55, -5, z], [57, -8.5, z], .5, 'dark'), s([57, -8.5, z], [63, -8.5, z], .5, 'dark'), s([63, -8.5, z], [65, -5, z], .5, 'dark'),
    p([[66, 2], [88, -1], [88, -11], [72, -7], [66, -5]], 2, z, 'wood')]),
  hps: [...gun(74, 2.8, 54, 20), t(28, 54, 4.6), ...recoil(22, 56, 2.2, -8), trunnions(48, 0, 9, 2.2), ...grip(64, -6, 1.1), ...shoulder(70)],
  c76: [t(0, 4, 6.2, 0, 0, 'dark'), ...gun(130, 5.5, 100, 28), ...recoil(30, 106, 4, -14), trunnions(80, 0, 20, 4.5), ...wheel(106, -13, 18, 10)],
  hotchkiss303: [t(0, 3, 2), t(3, 40, 1.3), s([4, 0, 0], [4, 4.5, 0], .7, 'dark'), ...fins(41, 9, 2.4, 3.2), t(41, 63, 1.8),
    t(12, 18, 1.8, -4.5, 0, 'dark'), t(18, 63, 1.2, -4.5), box(33, 37, -4.5, 0, 1.3),
    box(63, 95, -6, 4, 3.2), box(66, 82, 4, 6.5, 1.8, 0, 'dark'), t(95, 101, 2.2, -1, 0, 'dark'), s([90, -1, -3], [90, -1, -7], 1, 'dark'), ...grip(86, -6, 1.15), ...strip(70)],
  // Canon automatique de type Maxim, très agrandi
  pompom: [t(0, 12, 3.4), t(12, 20, 6.5, 0, 0, 'dark'), t(20, 158, 9), t(24, 29, 9.8, 0, 0, 'dark'), t(150, 158, 9.8, 0, 0, 'dark'), s([95, 8, 0], [95, 13, 0], 2.5, 'dark'),
    box(158, 228, -14, 12, 9), box(164, 202, 12, 16, 7, 0, 'dark'), s([190, -6, 11], [218, 6, 11], 2, 'dark'), s([218, 6, 11], [224, -4, 11], 2.8),
    trunnions(165, -6, 16, 4.5), box(228, 232, -10, 8, 8, 0, 'dark'), ...[-9, 9].flatMap(z => [s([231, 4, z], [244, 4, z], 1.6, 'dark'), s([244, -8, z], [244, 10, z], 3, 'wood')]),
    s([172, 1, -12], [172, 1, 12], 2.4, 'brass'), s([172, 1, -12], [172, -22, -20], 4, 'brass'), s([172, -22, -20], [172, -50, -22], 4, 'brass'), box(160, 186, -72, -48, 13, -23, 'wood')],
  // --- Petits canons pointés à l'épaule ---
  trp16: [...gun(86, 2.9, 62, 22), t(34, 62, 4.8), trunnions(55, 0, 9, 2.2), s([30, -6, 0], [64, -6, 0], 2, 'dark'), ...grip(72, -6, 1.1), ...shoulder(78)],
  sa18: [...gun(78, 2.8, 58, 20), t(30, 58, 4.6), t(12, 62, 4, -7.5, 0, 'dark'), t(9, 12, 2.8, -7.5, 0, 'dark'), s([44, 6, -6], [66, 6.5, -6], 1.6, 'dark'), trunnions(52, 0, 9, 2.2), ...grip(68, -6, 1.1), ...shoulder(74)],
  vt37: [...gun(160, 3, 128, 26), t(96, 128, 5), trunnions(112, 0, 11, 2.6), s([80, 8, -7], [140, 9, -7], 1.8, 'dark'), ...grip(140, -6, 1.2), ...shoulder(152, 1.2)],
  sixLong: [...gun(260, 4.2, 220, 36), ...recoil(150, 225, 3.2, -11), trunnions(190, 0, 16, 4), ...grip(238, -9, 1.5), ...shoulder(252, 1.6)],
  sixShort: [...gun(160, 4.6, 120, 36), ...recoil(66, 128, 3.6, -12), trunnions(100, 0, 16, 4), s([70, 11, -8], [130, 12, -8], 2, 'dark'), ...grip(138, -10, 1.5), ...shoulder(150, 1.6)],
  nordenfelt57: [...gun(175, 4.6, 135, 36), ...recoil(80, 143, 3, -11, -5), ...recoil(80, 143, 3, -11, 5), trunnions(115, 0, 17, 4), ...grip(153, -10, 1.5), ...shoulder(166, 1.6)],
  // --- Canons de campagne et de position ---
  kw77: [...gun(210, 6.5, 170, 34), t(120, 170, 8.5), ...recoil(80, 178, 4.5, -15), trunnions(145, 0, 22, 5), p([[118, -20], [170, -20], [160, -46], [132, -46]], 7, 0, 'dark'), ...wheel(176, -16, 20, 11)],
  tsar76: [...gun(125, 7, 92, 30), ...recoil(35, 98, 4.2, -16), trunnions(76, 0, 22, 5), ...wheel(104, -13, 19, 10)],
  bs75: [...gun(105, 7.5, 76, 28), ...recoil(30, 82, 4.5, -17), trunnions(62, 0, 24, 5), ...wheel(88, -14, 20, 10)],
  tr75: [...gun(190, 6, 150, 38), ...recoil(60, 160, 5, -15), trunnions(122, 0, 22, 5), ...wheel(158, -14, 20, 12)],
  c65: [...gun(130, 5.5, 102, 28), box(56, 108, -13, -6, 7, 0, 'dark'), ...recoil(40, 104, 3.6, -15), trunnions(86, -4, 20, 4.5), ...wheel(108, -14, 17, 10)],
  // tube raccourci de 105, dessin estimé (aucun plan de cette version)
  sch105: [...gun(150, 10.5, 120, 34), ...recoil(45, 130, 7, -19), trunnions(95, 0, 28, 6), ...wheel(122, -18, 24, 12)],
  c75: [...gun(290, 6, 255, 34), t(150, 255, 8), box(78, 280, -19, -8, 7), t(70, 78, 5.5, -13.5, 0, 'dark'), box(150, 160, -9, 0, 5, 0, 'dark'), box(236, 246, -9, 0, 5, 0, 'dark'),
    trunnions(205, -15, 24, 5), p([[185, -19], [235, -19], [225, -33], [200, -33]], 3, 0, 'dark'), ...wheel(238, -24, 22, 14), s([215, 4, -12], [262, 10, -12], 2.4, 'dark')],
  // shortcut: 155 S sans plan d'arme (23 calibres, culasse à coin vertical ; le reste supposé), à reprendre si un dessin est trouvé
  ob155: [...gun(357, 11, 302, 55), box(318, 336, -34, 30, 13, 0, 'dark'), s([330, 28, -20], [352, 48, -24], 2.5, 'dark'),
    ...recoil(150, 312, 7, -27, -11), ...recoil(150, 312, 7, -27, 11), trunnions(240, 0, 36, 9), p([[222, -16], [262, -16], [250, -52], [232, -52]], 5, 0, 'dark'), ...wheel(300, -26, 38, 17)],
  // d'après les cotes publiées, sans plan d'arme : tube court de l'obusier, long du 60-pounder
  bl6: [...gun(220, 15, 175, 45), ...recoil(10, 185, 10, -30), trunnions(150, -8, 36, 9), ...wheel(190, -14, 30, 18)],
  bl60: [...gun(430, 9, 350, 70), t(150, 350, 13), ...recoil(110, 370, 7, -22), trunnions(300, -8, 32, 8), ...wheel(370, -16, 32, 20)],
  // shortcut: 220 et 280 reconstitués d'après photos (longueur du 220 estimée), à reprendre si un plan de pièce est trouvé
  ob220: [t(0, 10, 17), t(10, 130, 15), t(130, 215, 20), box(215, 290, -26, 26, 25), t(290, 296, 18, 0, 0, 'dark'),
    box(100, 265, -38, -17, 26, 0, 'dark'), ...recoil(70, 250, 8, -32, -13), ...recoil(70, 250, 8, -32, 13), trunnions(215, -22, 40, 11), p([[195, -30], [245, -30], [232, -62], [208, -62]], 5, 0, 'dark')],
  mo280: [t(0, 12, 21), t(12, 190, 18), t(190, 280, 24), box(280, 335, -30, 30, 29), t(335, 342, 22, 0, 0, 'dark'),
    box(70, 300, -56, -20, 33, 0, 'dark'), ...recoil(45, 285, 10, -44, -17), ...recoil(45, 285, 10, -44, 17), trunnions(240, -28, 48, 13), p([[215, -40], [275, -40], [260, -80], [232, -80]], 6, 0, 'dark')],
  gpf194: [t(0, 12, 16), t(12, 300, 13), t(300, 460, 18), t(460, 600, 24), box(600, 660, -30, 30, 28), t(660, 676, 21, 0, 0, 'dark'), s([668, 0, -21], [668, 0, -40], 4, 'dark'),
    box(300, 610, -50, -24, 28, 0, 'dark'), ...recoil(250, 585, 10, -40, -17), ...recoil(250, 585, 10, -40, 17), t(300, 585, 11, -62),
    trunnions(515, -30, 52, 13), p([[455, -50], [565, -50], [545, -92], [488, -92]], 6, 0, 'dark'), s([600, -48, 20], [600, -48, 44], 5, 'dark'), ...wheel(600, -48, 44, 30)]
};

// Luger : contour de la poignée et du pontet relevé sur la planche 8a des plans DWM (carcasse commençant à 80 mm de la bouche, talon à 219 mm) ; largeurs (boîtier 24 mm, arrière 32 mm, molettes 18 mm sur 36 mm, poignée 29 mm) lues sur les plans DWM de 1906 (plans/historique/luger/plan-*) ; profil de la photo de profil.
// x depuis la bouche, canon de `b` cm (10 sur la P08 ; le reste de l'arme est décalé d'autant), bascule à genouillère, poignée inclinée.
// opts : sight = hausse tangente de la LP 08, safety = sûreté de poignée de la Pistole 1900, drum = tambour « escargot » de 32 cartouches, stock = crosse-étui en planche.
const GRIP_BACK = [[19.4, -2.6], [19.3, -3.2], [19.2, -4.6], [19.6, -5.7], [20, -6.8], [20.6, -7.9], [21.2, -9], [21.8, -9.7]];   // dos de la poignée, concave (superposition sur la photo de profil du P08)
// Raccord entre le bloc arrière et le dos de la poignée : S concave, relevé sur la photo (zoom)
const NECK = [[21.25, -1.15], [21, -1.55], [20.5, -1.78], [20.1, -1.93], [19.76, -2.12], [19.55, -2.33], [19.4, -2.63], [19.3, -3]];
const gripFront = y => 12.7 + (-2 - y) * 5.7 / 9.1;
const gripBack = y => { for (let i = 1; i < GRIP_BACK.length; i++) { const [x0, y0] = GRIP_BACK[i - 1], [x1, y1] = GRIP_BACK[i]; if (y >= y1) return x0 + (x1 - x0) * (y - y0) / (y1 - y0); } return 21.8; };
// Courbe lissée (Catmull-Rom) passant par les points, n pas par tronçon
const smooth = (pts, n = 5) => pts.slice(0, -1).flatMap((_, i) => {
  const [a, b, c, e] = [pts[Math.max(i - 1, 0)], pts[i], pts[i + 1], pts[Math.min(i + 2, pts.length - 1)]];
  return Array.from({ length: n }, (_, j) => { const t = j / n, t2 = t * t, t3 = t2 * t; return [0, 1].map(m => .5 * (2 * b[m] + (-a[m] + c[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - e[m]) * t2 + (-a[m] + 3 * b[m] - 3 * c[m] + e[m]) * t3)); });
}).concat([pts[pts.length - 1]]);
// Bande d'épaisseur w le long d'une courbe : suite de quadrilatères convexes, sans joints visibles
const band = (pts, w, hw, mat) => pts.slice(1).map((q, i) => { const a = pts[i], l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1, nx = -(q[1] - a[1]) / l * w / 2, ny = (q[0] - a[0]) / l * w / 2;
  return p([[a[0] - nx, a[1] - ny], [a[0] + nx, a[1] + ny], [q[0] + nx, q[1] + ny], [q[0] - nx, q[1] - ny]], hw, 0, mat); });
const grid = (k, d) => {   // quadrillage : lignes à ±45° (espacées de 7 mm) coupées au contour de la plaquette, liseré lisse de 5 mm
  const inside = (x, y) => y < -2.7 && y > -10.2 && x > gripFront(y) + .5 && x < gripBack(y) - .5, out = [];
  for (const sgn of [1, -1]) for (let c = -40; c <= 40; c += .7) {   // droite x - sgn*y = c
    let a = null, b = null;
    for (let y = -2.7; y >= -10.2; y -= .1) { const x = c + sgn * y; if (inside(x, y)) { a = a || [x, y]; b = [x, y]; } }
    if (a && Math.hypot(b[0] - a[0], b[1] - a[1]) > .8) out.push(s([a[0] + d, a[1], k * 1.5], [b[0] + d, b[1], k * 1.5], .05, 'dark'));
  }
  return out;
};
// Tambour « escargot » : boîtier d'alimentation qui part du talon vers l'avant et le bas, disque de 9 cm (photo du musée : le tambour pend devant la poignée)
const drum = d => {
  const ax = [-.65, -.76], n0 = [d + 20, -11.5], c = [n0[0] + ax[0] * 9.2, n0[1] + ax[1] * 9.2], R = 4.6;
  const disc = Array.from({ length: 16 }, (_, i) => [c[0] + R * Math.cos(i * Math.PI / 8), c[1] + R * Math.sin(i * Math.PI / 8)]);
  const spiral = k => Array.from({ length: 18 }, (_, i) => { const r = .7 + i * .21, an = i * .55, r2 = r + .21, a2 = an + .55;
    return s([c[0] + r * Math.cos(an), c[1] + r * Math.sin(an), k * 1.75], [c[0] + r2 * Math.cos(a2), c[1] + r2 * Math.sin(a2), k * 1.75], .07, 'steel'); });
  return [s([n0[0], n0[1], 0], [n0[0] + ax[0] * 5, n0[1] + ax[1] * 5, 0], 1.25, 'dark'), p(disc, 1.7, 0, 'dark'), ...spiral(1), ...spiral(-1), s([c[0], c[1], -1.8], [c[0], c[1], 1.8], .5, 'steel')];
};
// Carabine : crosse d'épaule en bois, fixée à l'ergot du talon (profil relevé sur la photo du Luger Karabiner, échelle donnée par la longueur du canon de 298 mm)
const stock = d => { const A = d + 19.2; return [p([[A, -1], [A + 9, -.4], [A + 14.7, 1.46], [A + 18, 1.46], [A + 28.5, -.25], [A + 34.2, -1.9], [A + 33, -13], [A, -3.55]], 1.3, 0, 'wood'), box(A + 33, A + 34.5, -13, -1.7, 1.4, 0, 'dark')]; };
// Garde-main de la carabine : bois entre le boîtier et le milieu du canon, battant de bretelle dessous
const forend = d => [p([[d + 10, 0], [d + 10, -3], [d - 4, -2.4], [d - 6, -1.8], [d - 6, -.4], [d - 5.5, 0]], 1.2, 0, 'wood'), s([d + 1, -2.9, 0], [d + 1, -3.9, 0], .25, 'dark')];
const luger = (b, { sight = false, safety = false, drum: withDrum = false, stock: withStock = false, forend: withForend = false } = {}) => {
  const d = b - 10, X = x => x + d, ring = [[9.35, -1.9], [9.3, -2.8], [9.5, -3.6], [10.1, -4.25], [11, -4.42], [11.9, -4.15], [12.45, -3.45], [12.58, -2.5], [12.4, -1.85]],   // anneau du pontet, tracé médian relevé sur la photo (trou jusque sous le boîtier)
    panel = GRIP_BACK.slice(1).map(([x0, y0], i) => { const ya = i ? GRIP_BACK[i][1] : -2.45; return [[X(gripFront(ya) + .35), ya], [X(GRIP_BACK[i][0] - .45), ya], [X(x0 - .45), y0], [X(gripFront(y0) + .35), y0]]; }),
    toePanel = [[X(21.35), -9.7], [X(21.4), -10.2], [X(20.9), -10.6], [X(19.6), -11.15], [X(18.9), -11.05], [X(18.45), -10.7], [X(18.1), -10.2], [X(gripFront(-9.7) + .35), -9.7]],
    wood = GRIP_BACK.slice(1).map(([x0, y0], i) => [[X(gripFront(GRIP_BACK[i][1])), GRIP_BACK[i][1]], [X(GRIP_BACK[i][0]), GRIP_BACK[i][1]], [X(x0), y0], [X(gripFront(y0)), y0]]);
  return [t(0, X(9.9), .8), t(0, 1.5, .9), box(.3, 1.2, .9, 1.7, .2, 0, 'dark'),
    box(X(7.8), X(19.2), -1.8, 1.2, 1.2), box(X(12.4), X(20.6), .2, 1.4, .55, 0, 'dark'),
    // bloc arrière de la genouillère : coin supérieur arrondi, dos courbe, face avant en biais (contour relevé sur la photo)
    p([[X(19.77), 1.65], [X(20.36), 1.78], [X(21), 1.7], [X(21.3), 1.46], [X(21.5), 1.12], [X(21.6), .75], [X(21.5), .33], [X(21.4), -.22], [X(21.3), -.85], [X(21.2), -1.15], [X(17.8), -1.1], [X(18.3), -.2], [X(19), .65]], 1.6, 0, 'dark'),
    box(X(20.4), X(21), 1.7, 2.1, .12, -.25, 'dark'), box(X(20.4), X(21), 1.7, 2.1, .12, .25, 'dark'),
    ...[-1, 1].map(k => s([X(17.6), .77, k * 1.2], [X(17.6), .77, k * 1.8], .9, 'dark')),   // molettes de la genouillère
    // carcasse en acier (poignée pleine) recouverte de deux plaquettes de bois rapportées, un liseré d'acier restant visible autour
    ...NECK.slice(1).map(([x, y], i) => p([[X(gripFront(NECK[i][1])), NECK[i][1]], [X(NECK[i][0]), NECK[i][1]], [X(x), y], [X(gripFront(y)), y]], 1.4, 0, 'dark')),
    ...wood.map(q => p(q, 1.2, 0, 'dark')), ...[-1, 1].flatMap(k => [...panel.map(q => p(q, .15, k * 1.35, 'wood')), p(toePanel, .15, k * 1.35, 'wood')]), // bas de poignée arrondi (bois et plaque de chargeur, zoom sur la photo) et bouchon rond
    p([[X(21.8), -9.7], [X(21.9), -10.3], [X(21.3), -10.85], [X(19.6), -11.55], [X(18.8), -11.45], [X(18.2), -11.05], [X(17.75), -10.4], [X(gripFront(-9.7)), -9.7]], 1.2, 0, 'dark'),
    p([[X(21.9), -10.3], [X(21.3), -10.85], [X(19.6), -11.6], [X(18.9), -11.5], [X(18.6), -11], [X(19.6), -10.7], [X(21.5), -10.1]], 1.25, 0, 'dark'), s([X(20.25), -11.4, -.8], [X(20.25), -11.4, .8], .7, 'steel'),
    p([[X(12.4), -1.8], [X(gripFront(-1.8) + .6), -1.8], [X(gripFront(-4.9) + .6), -4.9], [X(13), -4.6], [X(12.5), -3.6]], 1.3, 0, 'dark'),   // carcasse en acier devant le bois, support du bouton de chargeur ...GRIP_BACK.slice(1).map((q, i) => s([X(GRIP_BACK[i][0] + .15), GRIP_BACK[i][1], 0], [X(q[0] + .15), q[1], 0], .3, 'dark')),
    box(X(7.9), X(9.6), -2.2, -1.8, 1.2), ...band(smooth(ring, 2).map(([x, y]) => [X(x), y]), .55, .4, 'dark'),
    ...band(smooth([[11.95, -2], [12.05, -3], [11.55, -3.85], [10.8, -4.2]], 3).map(([x, y]) => [X(x), y]), .4, .5, 'steel'),   // détente : lame courbe contre l'arrière de l'anneau
    // plaque latérale, extracteur, bague de canon, levier de démontage et bouton de chargeur (photo de profil du P08)
    box(X(10.1), X(12.8), -1.8, .6, 1.27, 0, 'dark'), box(X(11.5), X(14.5), 1.2, 1.5, .35), t(X(6.2), X(8), .95, 0, 0, 'dark'),
    ...[-1, 1].flatMap(k => [s([X(8.4), -1.5, k * 1.25], [X(10.2), -1.5, k * 1.25], .28, 'dark'), s([X(9.9), -1.5, k * 1.25], [X(9.9), -1.5, k * 1.65], .45, 'dark'),
      s([X(13.3), -3.8, k * 1.25], [X(13.3), -3.8, k * 1.75], .65, 'steel'),
      ...[0, 45, 90, 135].map(a => { const c = Math.cos(a * Math.PI / 180) * .85, v = Math.sin(a * Math.PI / 180) * .85; return s([X(17.6) - c, .77 - v, k * 1.83], [X(17.6) + c, .77 + v, k * 1.83], .06, 'steel'); }),   // stries des molettes
      ...grid(k, d)]),
    ...(sight ? [p([[X(4), .75], [X(8), .75], [X(8), 2], [X(4.8), 1.3]], .4, 0, 'dark')] : []),
    ...(safety ? GRIP_BACK.slice(1, 6).map((q, i) => s([X(GRIP_BACK[i][0] + .3), GRIP_BACK[i][1], 0], [X(q[0] + .3), q[1], 0], .5, 'steel')) : [s([X(20.9), .8, 1.3], [X(19), -.9, 1.3], .35, 'dark')]),
    ...(withDrum ? drum(d) : []), ...(withStock ? stock(d) : []), ...(withForend ? forend(d) : [])];
};
ARMS3D.luger1900 = luger(12, { safety: true });
ARMS3D.luger04 = luger(15);
ARMS3D.p08 = luger(10);
ARMS3D.lp08 = luger(20, { sight: true });
ARMS3D.lp08drum = luger(20, { sight: true, drum: true });
ARMS3D.lugercarbine = luger(30, { sight: true, safety: true, stock: true, forend: true });

// Remet le canon et la longueur aux cotes des fiches : [canon dessiné, canon voulu, longueur dessinée, longueur voulue] en cm
// Variantes : crosse de la M1909 d'origine (d'après le plan) ; bande à la place de la lame rigide sur la 1914 de char
ARMS3D.hotchkiss1909 = [...ARMS3D.hotchkiss303, p([[95, 3], [114, 0], [114, -7], [95, -6]], 2.2, 0, 'wood'),
  p([[114, 0], [140, -2], [140, -9], [114, -7]], 2.4, 0, 'wood'), p([[126, -8], [140, -9], [142, -21], [130, -20]], 2.4, 0, 'wood')];
ARMS3D.hotchkiss8T = [...ARMS3D.hotchkiss8.filter(part => !part.includes('brass')), ...belt(72)];
const FIT = { hotchkiss8: [63, 77, 123, 127], hotchkiss8T: [63, 77, 123, 127], marlin: [55, 71, 90, 104], m1919: [50, 61, 94, 103], maxim1910: [62, 72, 105, 107], revelli: [62, 65, 107, 118], mg0815: [80, 72, 142, 142] };
for (const [id, [b0, b1, l0, l1]] of Object.entries(FIT)) {
  const fit = x => x < b0 ? x * b1 / b0 : b1 + (x - b0) * (l1 - b1) / (l0 - b0);
  ARMS3D[id] = ARMS3D[id].map(([kind, a, b, ...rest]) => kind === 't' ? [kind, fit(a), fit(b), ...rest]
    : kind === 's' ? [kind, [fit(a[0]), a[1], a[2]], [fit(b[0]), b[1], b[2]], ...rest]
    : [kind, a.map(([x, y]) => [fit(x), y]), b, ...rest]);
}
