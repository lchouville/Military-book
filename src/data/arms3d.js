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
// Barillet de revolver : tube épais et n cannelures sombres
const cylinder = (x0, x1, y, r, n) => [t(x0, x1, r, y, 0, 'steel'), ...Array.from({ length: n }, (_, i) => { const a = (i + .5) * 2 * Math.PI / n, v = y + .9 * r * Math.cos(a), w = .9 * r * Math.sin(a);
  return s([x0, v, w], [x0 + (x1 - x0) * .65, v, w], r * .14, 'dark'); })];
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
  // LMG 08/15 d'aviation : manchon ajouré (air), sans crosse, poignée, bipied ni bande visible
  lmg0815: [t(0, 5, 1.2), t(5, 9, 3.2, 0, 0, 'dark'), t(9, 80, 4.6), ...[16, 26, 36, 46, 56, 66].flatMap(x => [-1, 1].map(k => s([x, 0, 4.4 * k], [x + 6, 0, 4.4 * k], 1, 'dark'))), t(12, 15, 5.1, 0, 0, 'dark'), t(76, 80, 5.1, 0, 0, 'dark'),
    p([[80, 5], [104, 5], [112, 2], [112, -5], [80, -5]], 3.6), box(84, 100, 5, 7, 2.2, 0, 'dark'), box(112, 116, -6, 3, 2, 0, 'dark')],
  // Schwarzlose d'aviation : sans manchon d'eau (forme déduite de la version terrestre)
  schw16: [t(0, 5, 2.6, 0, 0, 'dark'), t(5, 56, 1.4),
    p([[56, 6], [82, 8], [92, 4], [92, -7], [56, -6]], 4.2), box(62, 76, 7, 11, 3, 0, 'dark'), ...belt(66)],
  kspm14: [t(0, 5, 2.6, 0, 0, 'dark'), t(5, 12, 1.4), t(12, 56, 4.8), t(14, 17, 5.3, 0, 0, 'dark'), t(52, 56, 5.3, 0, 0, 'dark'), s([30, 4, 0], [30, 8, 0], 1.4, 'dark'),
    p([[56, 6], [82, 8], [92, 4], [92, -7], [56, -6]], 4.2), box(62, 76, 7, 11, 3, 0, 'dark'), ...spades(92), ...belt(66)],
  // --- Mitrailleuses à refroidissement par air ---
  // radiateur en aluminium à ailettes longitudinales, de la culasse à la bouche, sur la partie haute du canon (Marlin Rockwell M1917/M1918)
  marlin: [t(0, 3, 1.9), t(3, 55, 1.3), t(25, 55, 2), s([6, 0, 0], [6, 4, 0], .6, 'dark'), t(14, 40, 1, -4), box(36, 40, -4, 0, 1),
    ...[-1.2, 0, 1.2].map(z => box(5, 53, 1.3, 1.65, .25, z, 'dark')),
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
  // canon de char de 45 mm 20-K : dessin estimé (aucun plan de l’arme)
  k20: [...gun(120, 3, 88, 24), ...recoil(22, 62, 2.6, -9), trunnions(52, 0, 10, 2.4), ...grip(92, -7, 1.1), ...shoulder(112)],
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
  // pointé par deux manivelles (site et direction de la tourelle), pas d'épaulement (tanks-encyclopedia.com, Fiat 3000 modèle 30)
  vt37: [...gun(160, 3, 128, 26), t(96, 128, 5), trunnions(112, 0, 11, 2.6), s([80, 8, -7], [140, 9, -7], 1.8, 'dark'), ...wheel(142, -8, -10, 7), ...wheel(142, -8, 10, 7)],
  sixLong: [...gun(260, 4.2, 220, 36), ...recoil(150, 225, 3.2, -11), trunnions(190, 0, 16, 4), ...grip(238, -9, 1.5), ...shoulder(252, 1.6)],
  sixShort: [...gun(160, 4.6, 120, 36), ...recoil(66, 128, 3.6, -12), trunnions(100, 0, 16, 4), s([70, 11, -8], [130, 12, -8], 2, 'dark'), ...grip(138, -10, 1.5), ...shoulder(150, 1.6)],
  nordenfelt57: [...gun(175, 4.6, 135, 36), ...recoil(80, 143, 3, -11, -5), ...recoil(80, 143, 3, -11, 5), trunnions(115, 0, 17, 4), ...grip(153, -10, 1.5), ...shoulder(166, 1.6)],
  // --- Canons de campagne et de position ---
  // Sockel-Panzerwagengeschütz : affût-piédestal fixe en nacelle, pas de flèche ni de roue d'affût de campagne (ZBiAM, tanks-encyclopedia.com)
  kw77: [...gun(210, 6.5, 170, 34), t(120, 170, 8.5), ...recoil(80, 178, 4.5, -15), trunnions(145, 0, 22, 5), s([145, -8, 0], [145, -42, 0], 7, 'dark'), box(132, 158, -48, -42, 16, 0, 'dark')],
  tsar76: [...gun(125, 7, 92, 30), ...recoil(35, 98, 4.2, -16), trunnions(76, 0, 22, 5), ...wheel(104, -13, 19, 10)],
  // mortier de fortification en barbette fixe (pas d'affût à roues) : pointé à la main, bouclier au lieu d'une roue (secretprojects.co.uk)
  bs75: [...gun(105, 7.5, 76, 28), ...recoil(30, 82, 4.5, -17), trunnions(62, 0, 24, 5), ...grip(88, -14, 1.1), ...shoulder(94)],
  tr75: [...gun(190, 6, 150, 38), ...recoil(60, 160, 5, -15), trunnions(122, 0, 22, 5), ...wheel(158, -14, 20, 12)],
  c65: [...gun(130, 5.5, 102, 28), box(56, 108, -13, -6, 7, 0, 'dark'), ...recoil(40, 104, 3.6, -15), trunnions(86, -4, 20, 4.5), ...wheel(108, -14, 17, 10)],
  // tube raccourci de 105, dessin estimé (aucun plan de cette version)
  sch105: [...gun(150, 10.5, 120, 34), ...recoil(45, 130, 7, -19), trunnions(95, 0, 28, 6), ...wheel(122, -18, 24, 12)],
  c75: [...gun(290, 6, 255, 34), t(150, 255, 8), box(78, 280, -19, -8, 7), t(70, 78, 5.5, -13.5, 0, 'dark'), box(150, 160, -9, 0, 5, 0, 'dark'), box(236, 246, -9, 0, 5, 0, 'dark'),
    trunnions(205, -15, 24, 5), p([[185, -19], [235, -19], [225, -33], [200, -33]], 3, 0, 'dark'), ...wheel(238, -24, 22, 14), ...wheel(238, -24, -22, 14), s([215, 4, -12], [262, 10, -12], 2.4, 'dark')],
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
  const ax = [-.65, -.76], n0 = [d + 20, -10.3], c = [n0[0] + ax[0] * 6.3, n0[1] + ax[1] * 6.3], R = 4.6;
  const disc = Array.from({ length: 16 }, (_, i) => [c[0] + R * Math.cos(i * Math.PI / 8), c[1] + R * Math.sin(i * Math.PI / 8)]);
  const spiral = k => Array.from({ length: 18 }, (_, i) => { const r = .7 + i * .21, an = i * .55, r2 = r + .21, a2 = an + .55;
    return s([c[0] + r * Math.cos(an), c[1] + r * Math.sin(an), k * 1.75], [c[0] + r2 * Math.cos(a2), c[1] + r2 * Math.sin(a2), k * 1.75], .07, 'steel'); });
  return [s([n0[0], n0[1], 0], [n0[0] + ax[0] * 3.4, n0[1] + ax[1] * 3.4, 0], 1.25, 'dark'), p(disc, 1.7, 0, 'dark'), ...spiral(1), ...spiral(-1), s([c[0], c[1], -1.8], [c[0], c[1], 1.8], .5, 'steel')];
};
// Carabine : crosse d'épaule en bois, fixée à l'ergot du talon (profil relevé sur la photo du Luger Karabiner, échelle donnée par la longueur du canon de 298 mm)
const stock = d => { const A = d + 19.2; return [p([[A, -1], [A + 9, -.4], [A + 14.7, 1.46], [A + 18, 1.46], [A + 28.5, -.25], [A + 34.2, -1.9], [A + 33, -13], [A, -3.55]], 1.3, 0, 'wood'), box(A + 33, A + 34.5, -13, -1.7, 1.4, 0, 'dark')]; };
// Garde-main de la carabine : bois entre le boîtier et le milieu du canon, battant de bretelle dessous
const forend = d => [p([[d + 10, 0], [d + 10, -3], [d - 4, -2.4], [d - 6, -1.8], [d - 6, -.4], [d - 5.5, 0]], 1.2, 0, 'wood'), s([d + 1, -2.9, 0], [d + 1, -3.9, 0], .25, 'dark')];
const luger = (b, { sight = false, navalSight = false, safety = false, drum: withDrum = false, stock: withStock = false, forend: withForend = false, guard = true } = {}) => {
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
    box(X(7.9), X(9.6), -2.2, -1.8, 1.2), ...(guard ? band(smooth(ring, 2).map(([x, y]) => [X(x), y]), .55, .4, 'dark') : []),
    ...band(smooth([[11.95, -2], [12.05, -3], [11.55, -3.85], [10.8, -4.2]], 3).map(([x, y]) => [X(x), y]), .4, .5, 'steel'),   // détente : lame courbe contre l'arrière de l'anneau
    // plaque latérale, extracteur, bague de canon, levier de démontage et bouton de chargeur (photo de profil du P08)
    box(X(10.1), X(12.8), -1.8, .6, 1.27, 0, 'dark'), box(X(11.5), X(14.5), 1.2, 1.5, .35), t(X(6.2), X(8), .95, 0, 0, 'dark'),
    ...[-1, 1].flatMap(k => [s([X(8.4), -1.5, k * 1.25], [X(10.2), -1.5, k * 1.25], .28, 'dark'), s([X(9.9), -1.5, k * 1.25], [X(9.9), -1.5, k * 1.65], .45, 'dark'),
      s([X(13.3), -3.8, k * 1.25], [X(13.3), -3.8, k * 1.75], .65, 'steel'),
      ...[0, 45, 90, 135].map(a => { const c = Math.cos(a * Math.PI / 180) * .85, v = Math.sin(a * Math.PI / 180) * .85; return s([X(17.6) - c, .77 - v, k * 1.83], [X(17.6) + c, .77 + v, k * 1.83], .06, 'steel'); }),   // stries des molettes
      ...grid(k, d)]),
    ...(sight ? [p([[X(4), .75], [X(8), .75], [X(8), 2], [X(4.8), 1.3]], .4, 0, 'dark')] : []),
    // hausse Marine à deux crans (100/200 m), petit taquet sur le canon près de la bouche
    ...(navalSight ? [box(X(4), X(6), .75, 1.6, .4, 0, 'dark')] : []),
    ...(safety ? GRIP_BACK.slice(1, 6).map((q, i) => s([X(GRIP_BACK[i][0] + .3), GRIP_BACK[i][1], 0], [X(q[0] + .3), q[1], 0], .5, 'steel')) : [s([X(20.9), .8, 1.3], [X(19), -.9, 1.3], .35, 'dark')]),
    ...(withDrum ? drum(d) : []), ...(withStock ? stock(d) : []), ...(withForend ? forend(d) : [])];
};
// Pistole 1900 d'origine : pas de pontet de détente (dessin-coupe-brevet-1900.png)
ARMS3D.luger1900 = luger(12, { safety: true, guard: false });
ARMS3D.luger04 = luger(15, { navalSight: true });
ARMS3D.p08 = luger(10);
ARMS3D.lp08 = luger(20, { sight: true });
ARMS3D.lp08drum = luger(20, { sight: true, drum: true });
ARMS3D.lugercarbine = luger(30, { sight: true, safety: true, stock: true, forend: true });

// --- Mortiers de tranchée ---
// Pas de photo de profil : géométrie reconstruite d'après des vues de trois quarts, cotes en cm estimées hors longueur du tube. Bouche vers -x.
// Axe incliné de a degrés partant de (0, y) : point à t cm le long du tube, décalé de o cm vers le dessus
const inclined = (deg, y) => { const c = Math.cos(deg * Math.PI / 180), d = Math.sin(deg * Math.PI / 180); return (u, o = 0, z = 0) => [-u * c + o * d, y + u * d + o * c, z]; };
// Stokes : tube lisse de 128 cm, plaque de base rectangulaire, bipied à vis centrale et étrier de pointage (photos Stokes_Mortar_3-inch_001/002.jpg)
ARMS3D.stokes3 = (() => {
  const at = inclined(50, 5), c = at(76), hub = [c[0] - 3, 38, 0], foot = k => [c[0] - 14, 1.5, 28 * k], on = (k, u) => hub.map((v, i) => v + (foot(k)[i] - v) * u);
  return [s(at(0), at(128), 4.6, 'dark'), s(at(127.6), at(128.3), 4, 'black'), s(at(76, -3, -7.5), at(76, -3, 7.5), 1.3, 'steel'), s(at(-3), at(5), 3.4, 'steel'),
    s(at(73), at(79), 5.8, 'steel'), s(at(76, -5), [c[0], c[1] - 10, 0], 2.2, 'steel'),   // collier
    s([c[0] - 2, c[1] - 10, -10], [c[0] - 2, c[1] - 10, 10], 1.6, 'steel'), ...[-9, 9].map(z => s([c[0] - 2, c[1] - 14, z], [c[0] - 2, c[1] - 8, z], 2, 'dark')),   // étrier et vis de direction
    s([c[0] - 2, c[1] - 14, -10], [c[0] - 2, c[1] - 14, 10], 2, 'dark'), s([c[0] - 2, c[1] - 10, 10], [c[0] - 2, c[1] - 10, 15], .8, 'steel'), s([c[0] - 2, c[1] - 10, 15], [c[0] + 4, c[1] - 13, 15], .8, 'steel'),
    s([c[0] - 3, c[1] - 14, 0], hub, 1.6, 'steel'), s([c[0] - 3, 35, 0], [c[0] - 3, 39, 0], 5, 'dark'), s([c[0] - 3, 40.5, 0], [c[0] - 3, 45, 0], 3.5, 'dark'), s([c[0] - 3, 43, 3], [c[0] - 3, 43, 12], .8, 'steel'), s([c[0] - 3, 43, 12], [c[0] + 2, 42, 15], .8, 'steel'),
    ...[-1, 1].flatMap(k => [s(hub, foot(k), 1.8, 'dark'), s(foot(k), [foot(k)[0], 0, foot(k)[2]], 2.6, 'steel')]),
    s(on(-1, .62), on(1, .62), 1.1, 'steel'), s(hub, [hub[0] - 9.9, 5, 0], 1.7, 'steel'), s([hub[0] - 6.8, 15.4, -2.5], [hub[0] - 6.8, 15.4, 2.5], 2.4, 'dark'),   // entretoise et vis de site
    box(-16, 30, 0, 3, 21, 0, 'dark'), box(-16, -13, 3, 5, 21, 0, 'steel'), box(27, 30, 3, 5, 21, 0, 'steel'), ...[-20, 20].map(z => box(-16, 30, 3, 5, 1, z, 'steel')),
    box(-6, 9, 3, 5, 6, 0, 'steel'), ...[0, 12].map(x => s([x, 2, 21], [x, 2, 27], 1, 'steel')), s([0, 2, 27], [12, 2, 27], 1, 'steel')];
})();
// leMW n.A. : plateau tournant à pan avant droit, tube court entre deux freins de recul, grosse vis de site sous le tube (photos AWM-7,58-cm-Minenwerfer-1/2.jpg)
ARMS3D.lemw = (() => {
  const at = inclined(58, 14);
  return [s([0, 0, 0], [0, 7, 0], 44, 'dark'), box(-50, -26, 0, 7, 36, 0, 'dark'), s([0, 7, 0], [0, 8.5, 0], 35, 'steel'), s([0, 8.5, 0], [0, 9.5, 0], 30, 'dark'),
    ...[-1, 1].flatMap(k => [s([4, 4, 43 * k], [4, 4, 56 * k], 2.4, 'steel'),   // tenons de portage
      s([-20, 9, 8 * k], [-20, 11, 8 * k], 1, 'steel'), box(-6, 8, 8, 18, 1.5, 11 * k, 'dark'),   // paliers des tourillons
      s(at(0, 0, 8 * k), at(24, 0, 9.5 * k), 2.6, 'steel'), s(at(20, 0, 10.5 * k), at(62, 0, 10.5 * k), 4.3, 'dark'), s(at(62, 0, 10.5 * k), at(66, 0, 10.5 * k), 3, 'steel'), s(at(66, 0, 10.5 * k), at(68, 0, 10.5 * k), 1.4, 'steel')]),
    s([1, 14, -15], [1, 14, 15], 2.8, 'steel'),
    s(at(18), at(62), 6.6, 'dark'), s(at(62), at(72), 5.6, 'dark'), s(at(72), at(75), 6.2, 'dark'), s(at(75), at(75.4), 3.8, 'black'),
    ...[22, 48].flatMap(u => [s(at(u), at(u + 4), 7.6, 'steel'), ...[-1, 1].map(k => s(at(u, 0, 10.5 * k), at(u + 4, 0, 10.5 * k), 5.2, 'steel')), s(at(u + 2, 0, -16), at(u + 2, 0, 16), 2, 'steel')]),   // brides du tube et des freins
    ...[-1, 1].map(k => s([1, 11, 11 * k], [-34, 11, 8 * k], 2.2, 'dark')), s([-35, 12, -9], [-35, 12, 9], 2.6, 'dark'),   // châssis de la vis de site
    s([-36, 9, 0], [-30, 22, 0], 4.5, 'dark'), s([-30, 22, 0], at(36, -8), 2, 'steel'), s(at(33, -10), at(36, -5), 3.2, 'dark'),   // vis de site
    s([-36, 14, -11.5], [-36, 14, 9], 1.6, 'steel'), ...wheel(-36, 14, -11, 5),
    ...[-1, 1].flatMap(k => [s([22, 7.6, 30 * k], [32, 7.6, 24 * k], .8, 'steel'), s([-34, 7.6, 30 * k], [-44, 7.6, 24 * k], .8, 'steel')])];   // poignées
})();
// Crapouillot : tube dans un berceau à deux flasques en demi-lune percés d'une rainure, sur un socle à barres de portage (photo 58mmMortarDinanBrittany31July2006.jpg)
ARMS3D.crapouillot = (() => {
  const at = inclined(55, 20), side = (z, hw, pts, m = 'dark') => ['p', pts, hw, z, m];
  const arc = (r, n = 8) => Array.from({ length: n + 1 }, (_, i) => [-5 + r * Math.cos(i * Math.PI / n), 14 + r * Math.sin(i * Math.PI / n)]);
  const ring = (x, y, z, r, w) => Array.from({ length: 12 }, (_, i) => { const a0 = i * Math.PI / 6, a1 = (i + 1) * Math.PI / 6;
    return s([x + r * Math.cos(a0), y, z + r * Math.sin(a0)], [x + r * Math.cos(a1), y, z + r * Math.sin(a1)], w, 'steel'); });
  return [box(-28, 46, 0, 14, 13, 0, 'dark'), ...[20, 33].map(x => box(x, x + 10, 14, 15, 8, 0, 'steel')),
    ...[-13.5, 13.5].flatMap(z => [side(z, 1.6, [[-28, 0], [18, 0], [15, 22], [4, 26], [-14, 26], [-25, 22]]),   // plaque basse portant le tourillon
      ...band(arc(21), 5, 1.6, 'dark').map(part => side(z, 1.6, part[1])),   // arceau à coulisse
      s([-20, 6, z], [-20, 6, z * 1.25], 2.5, 'steel'), s([-5, 30, z], [-5, 30, z * 1.75], 1.3, 'steel')]),   // écrous et manettes de serrage
    ...[30, 40].flatMap(x => [-1, 1].map(k => s([x, 8, 12.9 * k], [x, 8, 13.1 * k], 5, 'steel'))),
    s(at(-4), at(10), 7.5, 'steel'), s(at(10), at(30), 6.6, 'dark'), s(at(30), at(52), 5.6, 'dark'), s(at(52), at(58), 7, 'dark'), s(at(58), at(58.5), 2.9, 'black'),   // tube à bourrelet
    s([0, 20, -19], [0, 20, 19], 3, 'steel'),   // tourillons
    s([30, 8, -28], [30, 8, 28], 3.4, 'steel'), ...[-1, 1].map(k => s([30, 8, 24 * k], [30, 8, 29 * k], 4.2, 'steel')),
    box(-36, -28, 4, 7, 3, 0, 'dark'), ...ring(-36, 7, 0, 7, 1.8), s([-43, 7, 0], [-29, 7, 0], .8, 'steel'),   // patte et volant
    s([-34, 7, 0], [-26, 22, 0], 2.4, 'steel'), s([-26, 22, 0], at(24, -6), 1.5, 'steel'), s(at(22, -6), at(26, -6), 2.5, 'dark')];   // vis de pointage
})();

// --- Fusils ---
// Contours relevés en pixels sur une photo de profil, bouche à gauche : (u0, v0) = bouche sur l'axe du canon, k = px par cm
const traced = (u0, v0, k, m = 0, d = 1) => pts => pts.map(([u, v]) => [d * (u - u0) / k, (v0 + m * (u - u0) - v) / k]);   // m : pente de l'axe sur la photo   // d = -1 : bouche à droite sur la photo
// Pièces en pixels de la photo : profil (P), tube (S), rivet traversant (pin), tige courbe (curve) ; z et rayons en cm
const tracing = (u0, v0, k, m, d) => {
  const T = traced(u0, v0, k, m, d), at = (u, v, z = 0) => [...T([[u, v]])[0], z];
  return { side: (u, v, z, u2, v2, z2, r, m) => s(at(u, v, z), at(u2, v2, z2), r, m), P: (pts, w, m) => p(T(pts), w, 0, m), S: (a, b, c, d, r, m) => s(at(a, b), at(c, d), r, m),
    pin: (u, v, z, r = .45) => s(at(u, v, -z), at(u, v, z), r, 'steel'), curve: (pts, r, w, m) => band(smooth(pts, 3).map(([u, v]) => T([[u, v]])[0]), r, w, m) };
};
// Profil droit de Lebel Mle. 1886.JPG (Armémuseum), 130 cm ; le magasin tubulaire est noyé dans le fût
ARMS3D.lebel = (() => {
  const { P, S, pin, side, curve } = tracing(6, 264, 9.03);
  return [t(0, 80, .65), P([[18, 260], [20, 247], [29, 247], [31, 260]], .3, 'dark'), P([[54, 267], [77, 267], [77, 272], [54, 272]], .4, 'dark'),
    S(80, 290, 110, 290, .25, 'dark'), S(79, 290, 83, 290, .55, 'dark'),   // baguette-quillon sous la bouche
    P([[128, 263], [505, 263], [505, 299], [128, 294]], 1.6, 'wood'), P([[505, 263], [705, 264], [720, 276], [721, 305], [505, 299]], 1.75, 'wood'),
    P([[106, 256], [130, 256], [130, 293], [106, 293]], 1.85, 'dark'), P([[512, 256], [527, 256], [527, 301], [512, 301]], 2, 'dark'), S(518, 307, 524, 307, .7, 'dark'),   // embouchoir, grenadière et battant
    P([[590, 262], [595, 253], [660, 250], [662, 262]], 1, 'dark'), P([[640, 250], [654, 245], [662, 250]], .8, 'dark'),   // hausse
    P([[705, 253], [862, 253], [862, 262], [705, 262]], 1.3, 'steel'), P([[705, 258], [720, 258], [720, 276], [705, 264]], 1.6, 'steel'),   // dessus et avant de la boîte
    P([[718, 261], [862, 262], [848, 314], [720, 307]], 1.8, 'steel'), pin(833, 299, 2),   // boîte de culasse
    P([[862, 262], [876, 258], [879, 252], [888, 252], [890, 260], [896, 264], [896, 276], [862, 284]], 1.1, 'steel'),   // chien
    side(806, 262, -1, 806, 263, -5.5, .5, 'steel'), side(803, 263, -6, 809, 263, -6, 1.15, 'steel'),   // levier d'armement, culasse fermée : à l'horizontale, à droite
    // crosse : poignée inclinée, busc, plaque de couche
    P([[862, 267], [890, 274], [957, 299], [957, 340], [890, 319], [848, 313]], 1.7, 'wood'), P([[957, 299], [981, 302], [981, 348], [957, 340]], 1.9, 'wood'),
    P([[981, 302], [998, 297], [1023, 296], [1100, 301], [1180, 309], [1167, 412], [1123, 405], [981, 348]], 2.1, 'wood'),
    P([[1180, 309], [1185, 310], [1172, 413], [1167, 412]], 2.15, 'dark'), pin(890, 293, 1.85), S(1077, 389, 1090, 392, .7, 'dark'),
    ...curve([[830, 313], [835, 331], [848, 341], [866, 343], [881, 337], [888, 326], [884, 317]], .35, .5, 'steel'),
    ...curve([[868, 315], [866, 324], [861, 335]], .35, .3, 'dark')];
})();
// Profil gauche de Gewehr 98 noBG.jpg (Armémuseum), 125 cm ; magasin interne, poignée-pistolet, levier droit à boule
ARMS3D.gewehr98 = (() => {
  const { P, S, pin, side, curve } = tracing(49, 299, 8.87);
  return [t(0, 75, .7), P([[60, 294], [63, 283], [74, 282], [82, 294]], .35, 'dark'),
    P([[70, 314], [166, 314], [166, 318], [70, 318]], .3, 'steel'), P([[130, 305], [166, 305], [166, 315], [130, 315]], .5, 'steel'),   // baguette et tenon de baïonnette
    P([[166, 292], [208, 292], [208, 325], [166, 325]], 1.85, 'dark'), S(198, 328, 204, 331, .4, 'dark'),   // embouchoir
    P([[208, 298], [400, 298], [400, 325], [208, 323]], 1.6, 'wood'), P([[389, 299], [391, 291], [400, 290], [400, 299]], 1.6, 'wood'), P([[400, 290], [416, 290], [416, 327], [400, 327]], 1.95, 'dark'), S(409, 331, 416, 331, .6, 'dark'),   // fût et grenadière
    P([[416, 289], [558, 285], [558, 331], [416, 326]], 1.7, 'wood'), P([[558, 299], [700, 299], [700, 337], [558, 331]], 1.75, 'wood'),
    P([[557, 299], [559, 282], [622, 279], [636, 284], [636, 299]], 1, 'dark'), P([[613, 281], [620, 271], [635, 275], [629, 283]], .7, 'dark'),   // hausse
    P([[685, 286], [724, 286], [724, 299], [685, 299]], 1.5, 'steel'), P([[697, 279], [721, 279], [721, 287], [697, 287]], 1.1, 'steel'),   // pontage avant
    P([[724, 290], [800, 290], [800, 301], [724, 301]], 1.2, 'steel'), P([[798, 282], [840, 282], [840, 304], [798, 304]], 1.5, 'steel'),   // boîte de culasse
    P([[840, 285], [868, 286], [878, 294], [878, 306], [840, 306]], 1.2, 'steel'),   // manchon et chien
    side(828, 293, -1, 828, 294, -5.5, .5, 'steel'), side(825, 294, -6, 831, 294, -6, 1.05, 'steel'),   // levier d'armement, culasse fermée : à droite
    pin(710, 315, 1.85, .7),
    P([[700, 299], [840, 303], [880, 310], [880, 348], [820, 345], [700, 337]], 1.8, 'wood'),
    P([[880, 310], [940, 332], [917, 361], [880, 348]], 1.7, 'wood'), P([[940, 332], [953, 383], [933, 383], [917, 361]], 1.7, 'wood'),
    P([[940, 332], [967, 323], [984, 324], [984, 382], [953, 383]], 1.95, 'wood'), P([[984, 324], [1020, 327], [1157, 343], [1147, 447], [1033, 402], [984, 382]], 2.15, 'wood'),
    P([[1157, 343], [1162, 345], [1152, 449], [1147, 447]], 2.2, 'dark'), pin(987, 387, 1, .6),
    ...curve([[822, 345], [825, 366], [838, 375], [860, 375], [872, 366], [873, 355], [867, 347]], .35, .5, 'steel'),
    ...curve([[856, 347], [855, 362], [849, 372]], .35, .3, 'dark')];
})();
// Profil gauche du Gewehr 88 (Armémuseum, vue du bas), 124,5 cm ; canon dans son manchon, chargeur saillant à lame-chargeur
ARMS3D.gewehr88 = (() => {
  const { P, S, pin, side, curve } = tracing(83, 302, 9.13);
  return [S(83, 302, 100, 302, .75, 'dark'), S(92, 302, 162, 302, 1.05, 'dark'), S(160, 302, 723, 302, 1.2, 'dark'), P([[103, 293], [104, 285], [114, 284], [116, 293]], .35, 'dark'),
    S(88, 323, 164, 323, .25, 'steel'),   // baguette
    P([[159, 290], [178, 291], [178, 325], [164, 324], [159, 315]], 1.7, 'dark'),
    P([[178, 302], [437, 302], [437, 327], [178, 325]], 1.6, 'wood'), P([[437, 290], [450, 290], [450, 329], [437, 329]], 1.9, 'dark'), S(444, 329, 460, 341, .35, 'steel'),   // fût et grenadière
    P([[450, 301], [720, 301], [720, 339], [450, 329]], 1.7, 'wood'),
    P([[584, 295], [586, 284], [640, 281], [654, 281], [662, 295]], .9, 'dark'),   // hausse
    P([[721, 290], [777, 289], [777, 302], [721, 302]], 1.5, 'dark'),   // tonnerre
    P([[775, 293], [900, 292], [900, 303], [775, 303]], 1.25, 'steel'), P([[852, 288], [900, 288], [900, 297], [852, 297]], 1.1, 'steel'),   // boîte de culasse
    P([[898, 290], [912, 290], [914, 286], [927, 287], [928, 312], [898, 310]], 1.3, 'steel'),   // manchon et chien
    side(831, 298, -1, 831, 299, -5, .45, 'steel'), side(828, 299, -5.5, 834, 299, -5.5, 1, 'steel'),   // levier d'armement, culasse fermée : à droite
    P([[720, 301], [860, 302], [898, 306], [912, 308], [928, 312], [928, 351], [860, 345], [720, 339]], 1.8, 'wood'),
    P([[928, 312], [1000, 330], [970, 367], [928, 351]], 1.7, 'wood'), P([[1000, 330], [1020, 326], [1040, 388], [970, 367]], 1.95, 'wood'),
    P([[1020, 326], [1215, 346], [1208, 457], [1120, 422], [1040, 388]], 2.15, 'wood'), P([[1215, 346], [1221, 348], [1213, 459], [1208, 457]], 2.2, 'dark'),
    P([[860, 297], [872, 296], [880, 307], [866, 307]], 1.5, 'steel'), pin(895, 302, 1.6, .45),   // arrêtoir de culasse
    pin(746, 320, 1.8, 1), S(1037, 386, 1043, 396, .55, 'steel'),
    P([[739, 339], [860, 343], [860, 372], [836, 369], [765, 359], [750, 355]], .9, 'steel'),   // chargeur
    ...curve([[858, 372], [885, 376], [908, 373], [921, 362], [924, 346]], .35, .5, 'steel'),
    ...curve([[898, 345], [897, 361], [890, 371]], .35, .3, 'dark')];
})();
// Profil gauche du Karabiner 98a (Armémuseum, vue du bas), 109 cm ; fût jusqu'à la bouche, faisceau sous l'embouchoir, levier rabattu
ARMS3D.kar98a = (() => {
  const { P, S, pin, side, curve } = tracing(13, 249.5, 9.74, .005);
  return [S(13, 249.5, 72, 249.5, .65, 'dark'), P([[25, 255], [27, 232], [34, 228], [46, 229], [51, 240], [51, 255]], 1, 'steel'), P([[28, 256], [68, 256], [68, 266], [28, 266]], .5, 'steel'),   // guidon protégé, tenon
    P([[68, 243], [80, 241], [109, 240], [109, 274], [80, 274], [68, 268]], 1.8, 'dark'),   // embouchoir
    ...curve([[143, 274], [142, 283], [135, 287], [73, 284]], .25, .25, 'steel'),   // tige de faisceau
    P([[109, 240], [306, 239], [306, 278], [109, 275]], 1.7, 'wood'), P([[306, 238], [325, 238], [325, 279], [306, 279]], 1.95, 'dark'),   // fût et grenadière
    P([[325, 238], [562, 234], [562, 292], [325, 280]], 1.8, 'wood'), P([[562, 252], [720, 254], [720, 298], [562, 292]], 1.8, 'wood'),
    ...[[446, 256, 559, 256], [446, 271, 559, 271], [446, 256, 441, 263.5], [441, 263.5, 446, 271], [559, 256, 564, 263.5], [564, 263.5, 559, 271]].flatMap(([a, b, c, d]) => [1.85, -1.85].map(z => side(a, b, z, c, d, z, .12, 'dark'))),   // prise de doigts
    ...[1.82, -1.82].flatMap(z => [side(109, 249.5, z, 306, 249.5, z, .1, 'dark'), side(325, 249.5, z, 562, 249.5, z, .1, 'dark')]),   // joint du garde-main
    P([[572, 292.5], [612, 295], [718, 298], [718, 303], [612, 299], [572, 294.5]], 1.2, 'steel'), pin(87, 267.5, 1.85, .6), S(72, 284, 76, 284, .45, 'steel'),
    P([[454, 236], [455, 229], [463, 230], [463, 236]], .8, 'dark'), P([[463, 232], [517, 232], [517, 236], [463, 236]], .8, 'dark'), P([[517, 236], [517, 228.5], [531, 228.5], [533, 235]], .8, 'dark'),   // hausse
    P([[562, 235], [610, 235], [610, 253], [562, 253]], 1.6, 'dark'), P([[610, 241], [690, 241], [690, 255], [610, 255]], 1.25, 'steel'),
    P([[689, 236], [740, 236], [740, 256], [689, 256]], 1.5, 'steel'), P([[739, 238], [765, 236], [773, 244], [782, 246], [782, 265], [739, 258]], 1.2, 'steel'),
    side(726, 249, -1.2, 726, 263, -3, .5, 'steel'), side(726, 263, -3, 726, 275, -3.4, .45, 'steel'), side(724, 277, -3.4, 730, 277, -3.5, 1.1, 'steel'),   // levier rabattu
    pin(593, 268, 1.9, .7),
    P([[720, 256], [780, 264], [800, 269], [800, 318], [780, 305], [720, 298]], 1.8, 'wood'),
    P([[800, 269], [843, 286], [843, 340], [815, 332], [800, 318]], 1.7, 'wood'), P([[843, 286], [858, 285], [870, 338], [843, 340]], 1.75, 'wood'),
    P([[858, 285], [890, 276], [1000, 284], [1076, 296], [1062, 410], [950, 375], [870, 338]], 2.15, 'wood'), P([[1076, 296], [1081, 298], [1068, 412], [1062, 410]], 2.2, 'dark'),
    pin(955, 324, 2.2, 1.1), P([[893, 303], [901, 297], [916, 297], [916, 320], [901, 320], [893, 314]], 2.2, 'steel'), P([[915, 297], [922, 298], [920, 321], [914, 320]], 2.25, 'dark'),   // passage de bretelle
    ...curve([[716, 300], [713, 314], [716, 326], [726, 333], [748, 333], [759, 323], [762, 307], [757, 301]], .35, .5, 'steel'),
    ...curve([[744, 303], [743, 318], [737, 326]], .35, .3, 'dark')];
})();
// Gewehr 98 de tireur d'élite : lunette sur deux montures, au-dessus de la boîte de culasse ; levier coudé vers le bas
ARMS3D.g98scope = (() => {
  const { S, P, side } = tracing(49, 299, 8.87);
  const g98 = ARMS3D.gewehr98.filter(part => !(part[0] === 's' && part[2][2] <= -5));   // sans le levier droit, qui heurterait la lunette
  return [...g98, side(828, 293, -1, 828, 296, -3.5, .5, 'steel'), side(828, 296, -3.5, 834, 318, -4.5, .5, 'steel'), side(834, 318, -4.5, 835, 323, -4.6, 1.05, 'steel'),
    S(642, 258, 690, 258, 1.8, 'dark'), S(686, 258, 852, 258, 1.3, 'dark'), S(848, 258, 890, 258, 1.6, 'dark'), S(762, 258, 762, 244, .9, 'dark'),
    P([[704, 262], [716, 262], [716, 288], [704, 288]], .6, 'steel'), P([[810, 262], [822, 262], [822, 283], [810, 283]], .6, 'steel'),
    S(704, 258, 716, 258, 1.55, 'steel'), S(810, 258, 822, 258, 1.55, 'steel')];
})();
// Mauser Tankgewehr M1918 : d'après le côté droit (musée Batey ha-Osef, photo en perspective redressée) et le trois quarts de Rama, calé sur les cotes : 169 cm, canon de 98 cm
ARMS3D.tankgewehr = (() => {
  const leg = z => [s([72, -5.5, z * 2.5], [70.5, -16, z * 8], 1, 'dark'), s([70.5, -16, z * 8], [70.2, -18.5, z * 9], 1.3, 'dark'), s([70.2, -18.5, z * 9], [70.1, -19.5, z * 9.3], 3.4, 'steel'), s([70.1, -19.5, z * 9.3], [70, -21.5, z * 9.8], .8, 'dark')];
  return [t(0, 80, 1.6, 0, 0, 'dark'), t(80, 98, 2.2, 0, 0, 'dark'), p([[5, 1.4], [6.5, 4.3], [8.5, 4.3], [11, 1.4]], .5, 0, 'dark'),
    p([[69, 2], [74, 2], [74, -5.5], [69, -5.5]], 2.6, 0, 'steel'), ...leg(1), ...leg(-1),   // collier et bipied
    p([[74, 0], [136, 0], [136, -6.5], [74, -4.2]], 2.4, 0, 'wood'),
    p([[82, 2], [93, 2], [93, 2.8], [82, 2.8]], 1.2, 0, 'dark'), p([[82, 2.8], [93, 2.8], [93, 4.5], [82, 3.2]], .8, 0, 'dark'), box(91.5, 93, 4.3, 5.2, .5, 1, 'dark'), box(91.5, 93, 4.3, 5.2, -1, -.5, 'dark'),   // hausse
    t(98, 110, 3.2, 0, 0, 'steel'), p([[110, 2.8], [136, 2.8], [136, -1], [110, -1]], 2.2, 0, 'steel'),   // boîte de culasse
    box(112, 130, 0, 2.4, -2.3, -2.1, 'dark'), t(112, 130, 1.1, 1.2, -1.6, 'dark'), p([[136, 2.4], [142, 2], [142, -1.5], [136, -1.5]], 2, 0, 'steel'),   // fenêtre d'éjection, culasse et chien
    s([138, 1, -2], [139, -1, -6], .7, 'dark'), s([139, -1.2, -6.3], [139.3, -2, -7.4], 1.7, 'dark'),   // levier et boule, à droite
    p([[136, 0], [142, -.5], [148, -8], [136, -6.5]], 2.4, 0, 'wood'), p([[142, -.5], [169, -1.5], [168, -8], [169.3, -14.5], [148, -8]], 2.6, 0, 'wood'),
    p([[169, -1.5], [169.8, -1.6], [168.8, -8], [170.1, -14.6], [169.3, -14.5], [168, -8]], 2.7, 0, 'dark'),
    p([[136, -5.8], [141, -6.2], [145, -15.5], [143.5, -17], [140, -16.5]], 1.6, 0, 'wood'),   // poignée-pistolet
    s([126, -5, 0], [126.5, -9, 0], .3, 'steel'), s([126.5, -9, 0], [135, -9.5, 0], .3, 'steel'), s([135, -9.5, 0], [137, -6.5, 0], .3, 'steel'), s([131, -5.5, 0], [130, -8, 0], .3, 'dark')];
})();
// Profil gauche de Lee-Enfield Mk III AM032056 (Armémuseum), 113 cm ; canon entièrement habillé de bois, chargeur saillant, bouche camuse
ARMS3D.smle = (() => {
  const { P, S, pin, curve } = tracing(57, 550, 17.55), X = u => (u - 57) / 17.55, Y = v => (550 - v) / 17.55;
  return [t(X(72), X(1200), .55), P([[74, 532], [137, 532], [137, 598], [74, 598]], 1.9, 'dark'), P([[90, 534], [92, 502], [112, 500], [135, 508], [135, 534]], 1, 'dark'),   // embouchoir et oreilles du guidon
    P([[58, 575], [74, 575], [74, 600], [58, 600]], .7, 'dark'), P([[74, 576], [288, 576], [288, 597], [74, 597]], 1.5, 'dark'), P([[218, 597], [248, 597], [248, 621], [218, 621]], .8, 'dark'),   // tenon de baïonnette
    S(270, 605, 325, 612, .35, 'steel'),
    P([[137, 525], [288, 525], [288, 576], [137, 576]], 1.7, 'wood'), P([[288, 525], [600, 525], [600, 604], [288, 603]], 1.7, 'wood'),
    P([[268, 590], [288, 590], [288, 612], [270, 612]], .6, 'dark'), P([[1197, 622], [1215, 622], [1215, 642], [1197, 640]], .6, 'dark'), P([[594, 524], [620, 524], [620, 606], [594, 606]], 1.95, 'dark'), S(604, 608, 636, 632, .4, 'steel'),   // fût, grenadière
    P([[620, 521], [880, 521], [880, 619], [620, 605]], 1.8, 'wood'), P([[880, 521], [1160, 521], [1190, 540], [1218, 630], [880, 619]], 1.9, 'wood'),
    P([[1190, 545], [1445, 553], [1445, 637], [1218, 630]], 1.9, 'wood'),
    P([[807, 525], [812, 505], [835, 505], [930, 521]], .8, 'dark'), P([[942, 548], [948, 496], [962, 490], [980, 494], [985, 548]], 1.95, 'dark'),   // hausse et ses oreilles
    s([X(741), Y(570), 1.75], [X(741), Y(570), 2], 1.4, 'dark'), s([X(741), Y(570), 2], [X(793), Y(568), 2], .25, 'steel'),   // cadran de la hausse de tir en volée, flanc gauche
    s([X(1432), Y(535), 2], [X(1455), Y(548), 2], .45, 'dark'), s([X(1462), Y(548), 2], [X(1468), Y(598), 2], .35, 'dark'),   // sûreté
    P([[1159, 519], [1200, 519], [1200, 543], [1159, 543]], 1.5, 'dark'), P([[1200, 524], [1447, 524], [1447, 557], [1200, 557]], 1.3, 'steel'),   // boîte de culasse
    P([[1320, 535], [1322, 511], [1360, 511], [1362, 535]], 1.45, 'dark'), P([[1443, 527], [1450, 505], [1470, 505], [1480, 527]], .9, 'dark'),
    P([[1447, 523], [1487, 523], [1487, 560], [1447, 560]], 1.4, 'steel'), P([[1487, 533], [1520, 533], [1520, 563], [1487, 563]], .9, 'dark'),   // manchon et chien
    s([X(1420), .4, -1.2], [X(1432), -2.2, -3.4], .5, 'steel'), s([X(1432) - .2, -2.3, -3.5], [X(1432) + .2, -2.3, -3.5], 1.05, 'dark'),   // levier d'armement rabattu à droite
    P([[1441, 553], [1475, 565], [1475, 640], [1441, 640]], 2, 'dark'), pin(1459, 593, 2.05),   // douille de crosse
    P([[1218, 623], [1362, 623], [1372, 705], [1355, 712], [1240, 678], [1222, 655]], 1.3, 'dark'),   // chargeur 10 cartouches
    P([[1475, 567], [1560, 592], [1560, 663], [1475, 637]], 1.7, 'wood'), P([[1560, 592], [1605, 604], [1605, 707], [1580, 670], [1560, 663]], 1.8, 'wood'),
    P([[1605, 604], [1627, 609], [1627, 709], [1605, 707]], 1.95, 'wood'),
    P([[1627, 609], [1693, 610], [2040, 623], [2035, 693], [2040, 800], [2033, 828], [1920, 793], [1780, 742], [1677, 715], [1627, 709]], 2.2, 'wood'),
    P([[2040, 623], [2047, 625], [2042, 693], [2047, 800], [2040, 829], [2033, 828], [2040, 800], [2035, 693]], 2.25, 'dark'), S(1928, 805, 1955, 815, .6, 'dark'),
    ...curve([[1370, 637], [1372, 668], [1387, 694], [1413, 703], [1447, 697], [1468, 675], [1470, 640]], .35, .5, 'dark'),
    ...curve([[1420, 638], [1438, 662], [1442, 683], [1433, 692]], .3, .3, 'steel')];
})();
// Profil gauche de Mosin-Nagant M1891 AM.032971.jpg (Armémuseum), 130 cm ; gorge de préhension dans le fût, chargeur fixe saillant, levier droit à boule
ARMS3D.mosin91 = (() => {
  const { P, S, pin, curve } = tracing(57, 544, 17.85), X = u => (u - 57) / 17.85, Y = v => (544 - v) / 17.85;
  return [t(0, X(1330), .72), P([[102, 532], [104, 516], [125, 512], [129, 532]], .35, 'dark'),
    S(110, 581, 300, 581, .3, 'steel'), S(104, 582, 116, 582, .5, 'dark'),   // baguette
    P([[218, 545], [260, 545], [260, 578], [218, 578]], .95, 'dark'), P([[258, 543], [300, 543], [300, 578], [258, 578]], 1.2, 'wood'),
    P([[298, 525], [314, 525], [314, 589], [298, 589]], 1.85, 'dark'), S(306, 588, 318, 604, .5, 'dark'),   // embouchoir
    P([[314, 521], [1087, 521], [1087, 599], [314, 589]], 1.65, 'wood'),
    P([[1087, 525], [1103, 525], [1103, 603], [1087, 603]], 2, 'dark'), S(1096, 601, 1096, 620, .5, 'dark'),   // grenadière
    P([[1103, 543], [1420, 545], [1420, 633], [1203, 627], [1103, 605]], 1.85, 'wood'), P([[1420, 545], [1757, 548], [1757, 660], [1680, 643], [1420, 633]], 1.9, 'wood'),
    ...[-1.88, 1.88].flatMap(z => [[1248, 566, 1455, 566], [1248, 589, 1455, 589], [1248, 566, 1243, 578], [1243, 578, 1248, 589], [1455, 566, 1460, 578], [1460, 578, 1455, 589]]
      .map(([u0, v0, u1, v1]) => s([X(u0), Y(v0), z], [X(u1), Y(v1), z], .1, 'dark'))),   // gorge de préhension
    P([[1177, 540], [1179, 516], [1188, 512], [1295, 515], [1300, 540]], 1, 'dark'), P([[1283, 516], [1301, 507], [1310, 517]], .8, 'dark'),   // hausse
    P([[1330, 524], [1526, 521], [1526, 547], [1330, 547]], 1.4, 'dark'), P([[1526, 529], [1647, 529], [1647, 547], [1526, 547]], 1.3, 'dark'),   // boîte de culasse
    P([[1647, 547], [1650, 523], [1672, 522], [1680, 547]], 1.45, 'dark'), P([[1672, 525], [1740, 525], [1757, 538], [1757, 548], [1672, 548]], 1.1, 'steel'),
    S(1745, 542, 1770, 542, .5, 'steel'), P([[1771, 525], [1782, 527], [1786, 545], [1782, 560], [1771, 558]], .9, 'steel'),   // manchon et bouton de chien
    s([X(1607), Y(539), -1], [X(1607), Y(539), -5], .45, 'steel'), s([X(1607), Y(539), -5], [X(1607), Y(539), -6.8], 1, 'steel'),
    s([X(1527), Y(537), -1.35], [X(1662), Y(537), -1.35], .5, 'steel'),   // corps de culasse visible à droite   // levier droit à boule, à droite
    P([[1480, 636], [1677, 643], [1673, 696], [1640, 691], [1520, 668], [1483, 652]], 1.3, 'dark'), S(1495, 643, 1512, 665, .45, 'dark'),   // chargeur fixe et battant
    P([[1757, 548], [1860, 597], [1860, 685], [1757, 660]], 1.75, 'wood'), P([[1860, 597], [1945, 617], [1945, 718], [1860, 685]], 1.75, 'wood'),
    P([[1945, 617], [2000, 600], [2010, 600], [2010, 740], [1945, 718]], 1.95, 'wood'),
    P([[2000, 600], [2110, 602], [2260, 620], [2357, 637], [2378, 660], [2348, 832], [2335, 835], [2160, 790], [2010, 740]], 2.2, 'wood'),
    P([[2357, 637], [2382, 658], [2352, 832], [2335, 835], [2348, 832], [2378, 660]], 2.25, 'dark'),
    ...curve([[1677, 678], [1705, 700], [1740, 707], [1770, 697], [1777, 673], [1768, 655]], .35, .5, 'dark'),
    ...curve([[1738, 648], [1755, 668], [1757, 683], [1750, 692]], .3, .3, 'steel')];
})();
// Profil gauche de Springfield-remove-bg.png (Armémuseum), 110 cm ; bois remonté en bosse devant la hausse, gorge de préhension
ARMS3D.springfield03 = (() => {
  const { P, S, pin, side, curve } = tracing(16.5, 224, 6.05, -.019);
  return [t(0, 63, .7), P([[22, 220], [23, 208], [27, 206], [34, 207], [38, 220]], .45, 'dark'),
    P([[64, 217], [76, 217], [76, 240], [64, 240]], .9, 'steel'), P([[76, 219], [85, 219], [85, 236], [76, 236]], .8, 'dark'),   // tenon de baïonnette
    P([[85, 218], [93, 217], [93, 238], [85, 238]], 1.8, 'dark'), S(89, 238, 95, 250, .5, 'dark'),   // embouchoir et battant
    P([[93, 216], [231, 213], [231, 240], [93, 238]], 1.6, 'wood'), P([[231, 212], [237, 212], [237, 241], [231, 241]], 1.95, 'dark'), S(232, 244, 237, 244, .45, 'dark'),
    P([[237, 213], [300, 206], [317, 204], [323, 214], [323, 243], [237, 240]], 1.7, 'wood'), P([[323, 213], [397, 213], [397, 240], [323, 243]], 1.75, 'wood'),
    P([[323, 214], [324, 204], [370, 203], [373, 214]], 1, 'dark'), pin(354, 202, 1.1, .5),   // hausse
    ...[-1.78, 1.78].flatMap(z => [218, 225].map(v => side(272, v, z, 370, v, z, .12, 'dark'))),   // gorge de préhension
    P([[373, 209], [397, 209], [397, 214], [373, 214]], .9, 'dark'), P([[397, 211], [440, 210], [448, 207], [462, 207], [462, 218], [397, 215]], 1.3, 'steel'),
    P([[462, 207], [482, 209], [482, 221], [462, 219]], 1.3, 'dark'),   // pontage arrière
    P([[456, 214], [470, 215], [469, 223], [463, 226], [457, 222]], 1.9, 'dark'), pin(464, 230, 1.9),   // coupe-chargeur, flanc gauche
    P([[482, 205], [490, 205], [490, 220], [482, 220]], 1, 'dark'), S(490, 216, 500, 217, .45, 'steel'), P([[499, 213], [506, 212], [508, 222], [500, 223]], .9, 'dark'),   // chien
    side(465, 214, -1, 468, 228, -4.3, .5, 'steel'), side(466, 230, -4.7, 472, 230, -4.7, 1.05, 'steel'),   // levier d'armement rabattu à droite
    P([[397, 213], [440, 212], [465, 218], [500, 223], [500, 249], [465, 242], [397, 240]], 1.85, 'wood'),
    P([[380, 240], [465, 242], [465, 248], [380, 243]], 1, 'dark'), P([[492, 246], [506, 248], [506, 252], [492, 250]], .8, 'dark'), S(624, 290, 643, 297, .4, 'dark'),   // fond de magasin affleurant
    P([[500, 223], [540, 237], [540, 262], [500, 249]], 1.7, 'wood'), P([[540, 237], [552, 239], [560, 236], [560, 270], [540, 262]], 1.85, 'wood'),
    P([[560, 236], [673, 241], [679, 256], [682, 287], [680, 304], [673, 308], [637, 297], [600, 283], [560, 270]], 2.15, 'wood'),
    P([[673, 241], [677, 242], [682, 287], [678, 308], [673, 308], [678, 304], [680, 287], [677, 256]], 2.2, 'dark'),
    ...curve([[465, 247], [466, 258], [472, 262], [482, 262], [490, 259], [494, 252], [492, 247]], .35, .5, 'dark'),
    ...curve([[486, 248], [485, 256], [482, 260]], .3, .3, 'steel')];
})();

// --- Mauser C96 : profil gauche du « 9 rouge » (culasse refermée), 31,2 cm ; carabine et M712 reprennent la même carcasse ---
const c96 = (o = {}) => {
  const { P, S, pin, side, curve } = tracing(36, 495, 47.5);
  const barrel = o.carbine ? [t(-23, 12.5, .65, 0, 0, 'steel'), p([[-22.4, .6], [-22, 1.6], [-21.2, 1.6], [-20.8, .6]], .2, 0, 'dark')]
    : [S(36, 495, 600, 495, .65, 'steel'), S(590, 495, 640, 495, .85, 'steel'), P([[48, 466], [56, 422], [96, 420], [98, 466]], .25, 'dark')];
  return [...barrel,
    ...[[[595, 473], [640, 448], [778, 448], [778, 528], [600, 528]], [[778, 480], [805, 492], [805, 528], [778, 528]], [[805, 492], [845, 488], [845, 528], [805, 528]], [[845, 488], [900, 447], [900, 528], [845, 528]], [[900, 447], [1285, 447], [1285, 528], [900, 528]]].map(pts => P(pts, 1.15, 'steel')),   // canon carré et prolongement, fenêtre de chargement
    P([[960, 447], [985, 412], [1025, 410], [1035, 425], [1270, 425], [1270, 447]], .75, 'dark'), P([[1172, 425], [1175, 415], [1225, 415], [1228, 425]], .8, 'steel'), P([[1238, 447], [1255, 412], [1268, 410], [1256, 447]], .6, 'steel'),   // curseur et ergot
    P([[975, 447], [1280, 447], [1280, 525], [975, 525]], 1.35, 'dark'), P([[1255, 437], [1288, 437], [1288, 567], [1255, 567]], 1.4, 'steel'),
    P([[1288, 462], [1335, 462], [1335, 528], [1288, 528]], .8, 'dark'),   // arrière de la culasse fermée
    P([[715, 530], [1287, 530], [1287, 572], [715, 572]], 1.45, 'dark'), side(740, 551, 1.5, 1220, 551, 1.5, .18, 'steel'), side(740, 551, -1.5, 1220, 551, -1.5, .18, 'steel'),
    P([[725, 572], [1300, 572], [1345, 620], [1355, 700], [725, 700]], 1.4, 'dark'), P([[725, 700], [960, 700], [960, 850], [725, 850]], 1.4, 'dark'), P([[1135, 700], [1355, 700], [1345, 758], [1215, 775], [1150, 752]], 1.4, 'dark'),   // carcasse et magasin
    ...[1.45, -1.45].flatMap(z => [side(940, 590, z, 1140, 590, z, .12, 'steel'), side(940, 590, z, 940, 688, z, .12, 'steel'), side(1140, 590, z, 1140, 688, z, .12, 'steel'),
      side(1180, 600, z, 1320, 600, z, .12, 'steel'), side(1180, 688, z, 1320, 688, z, .12, 'steel'), side(1180, 600, z, 1180, 688, z, .12, 'steel'), side(1320, 600, z, 1320, 688, z, .12, 'steel')]),
    ...curve([[960, 844], [1020, 850], [1085, 848], [1125, 815], [1148, 755], [1150, 700]], .2, .45, 'dark'),   // pontet
    ...curve([[1060, 700], [1090, 730], [1092, 770], [1070, 800], [1040, 815]], .2, .5, 'steel'),   // détente
    P([[1305, 575], [1345, 590], [1380, 660], [1320, 665]], .55, 'steel'), P([[1340, 625], [1478, 575], [1500, 578], [1495, 628], [1385, 662]], .6, 'steel'), pin(1495, 600, .75, .55), pin(1420, 628, 1.5, .4),   // chien
    ...[[[1218, 770], [1353, 755], [1377, 812], [1233, 835]], [[1233, 835], [1377, 812], [1422, 912], [1244, 928]], [[1244, 928], [1422, 912], [1470, 1008], [1257, 1018]],
      [[1257, 1018], [1470, 1008], [1482, 1045], [1470, 1092], [1420, 1137], [1362, 1150], [1300, 1128], [1272, 1084]]].map(pts => P(pts, 1.65, 'wood')),   // plaquettes
    pin(1345, 932, 1.7, .45),
    ...[[840, 1228, 1381], [862, 1236, 1399], [884, 1239, 1409], [906, 1242, 1419], [928, 1244, 1429], [950, 1247, 1439], [972, 1250, 1450], [994, 1253, 1461], [1016, 1256, 1470], [1038, 1261, 1478], [1060, 1266, 1479]]
      .flatMap(([v, u0, u1]) => [1.66, -1.66].map(z => side(u0, v, z, u1, v, z, .06, 'dark'))),   // stries
    ...(o.nine ? [1.7, -1.7].flatMap(z => { const pts = [[1400, 935], [1385, 892], [1345, 870], [1305, 888], [1290, 935], [1305, 975], [1345, 998], [1385, 980], [1400, 935], [1415, 990], [1400, 1035], [1355, 1058], [1320, 1038]];
      return pts.slice(1).map(([u, v], i) => side(pts[i][0], pts[i][1], z, u, v, z, .16, 'red')); }) : []),
    ...(o.m712 ? [P([[745, 850], [950, 850], [947, 1085], [748, 1085]], 1.25, 'steel'), P([[738, 1085], [955, 1085], [955, 1105], [738, 1105]], 1.4, 'dark'),
      pin(1300, 655, 1.65, .45), side(1300, 655, 1.65, 1235, 668, 1.65, .25, 'steel')] : []),   // chargeur de 20 et sélecteur de tir
    ...(o.carbine ? [p([[-4, .8], [7, .5], [7, -2.8], [-4, -1.6]], 1.6, 0, 'wood'), p([[7, .5], [13, -.2], [13, -6], [7, -2.8]], 1.6, 0, 'wood'), p([[-4.5, .9], [-4, .9], [-4, -1.7], [-4.5, -1.7]], 1.7, 0, 'dark'),
      p([[13, -1.6], [19.8, -1.6], [19.8, -6.5], [18.5, -8], [15, -8], [13, -6]], 1.8, 0, 'wood'),   // fût et bois du magasin
      p([[27.7, -5.4], [34, -4], [36, -9], [30.6, -11.6]], 1.8, 0, 'wood'), p([[34, -4], [44, -3], [62, -3.5], [62, -15], [44, -11], [36, -9]], 2.2, 0, 'wood'),
      p([[62, -3.5], [62.6, -3.6], [62.6, -15.2], [62, -15]], 2.3, 0, 'dark')]
      : [P([[1395, 1135], [1430, 1128], [1430, 1160], [1400, 1164]], .35, 'steel'), ...curve([[1405, 1140], [1420, 1165], [1340, 1225], [1320, 1205], [1390, 1140]], .18, .2, 'steel')])];   // anneau de dragonne
};
ARMS3D.c96 = c96();
ARMS3D.c96red9 = c96({ nine: true });
ARMS3D.c96carbine = c96({ carbine: true });
ARMS3D.m712 = c96({ m712: true });

// --- Armes automatiques ---
// Chauchat : profil gauche (musée de la Garde nationale, photo en léger biais), 114 cm ; chargeur en demi-lune, bipied
ARMS3D.chauchat = (() => {
  const { P, S, side, curve } = tracing(18, 72, 17, .131);
  const c = [935, 232], at = (r, a) => [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)];
  const drum = Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 8, b = a + Math.PI / 8; return P([at(85, a), at(212, a), at(212, b), at(85, b)], 1, 'dark'); });
  const ring = r => Array.from({ length: 12 }, (_, i) => [1.05, -1.05].map(z => side(...at(r, i * Math.PI / 12), z, ...at(r, (i + 1) * Math.PI / 12), z, .22, 'steel'))).flat();
  const leg = z => [side(630, 200, z, 450, 858, z * 11, .55, 'steel'), side(450, 858, z * 11, 443, 885, z * 11.4, .8, 'dark')];
  return [S(18, 72, 70, 78, 1.7, 'dark'), S(68, 78, 130, 85, 1.35, 'dark'), S(128, 85, 190, 93, .95, 'dark'), P([[198, 35], [214, 32], [224, 80], [248, 88], [240, 132], [202, 122]], .9, 'dark'),
    S(232, 99, 690, 167, 1.75, 'dark'),
    ...[[508, 133, 1.6], [540, 162, 1.35], [572, 142, 1.6], [603, 172, 1.35], [637, 151, 1.6], [665, 182, 1.35], [475, 140, 1.6], [470, 119, 1.05], [537, 126, 1], [603, 136, 1.35]].flatMap(([u, v, w]) => [1, -1].map(z => side(u, v, z * w, u, v, z * (w + .1), .55, 'black'))),   // trous du manchon
    S(682, 166, 1692, 312, 2.3, 'dark'), S(1665, 308, 1700, 313, 2.6, 'steel'), S(1735, 318, 1768, 323, 2.5, 'steel'), S(1700, 313, 1880, 339, 1.45, 'steel'), S(1855, 335, 1890, 340, 1.7, 'dark'),
    P([[695, 200], [1360, 295], [1360, 362], [695, 242]], 1.5, 'steel'), P([[1360, 295], [1700, 345], [1680, 395], [1360, 362]], 1.5, 'steel'),   // plaques sous le tube
    ...drum, ...ring(150), ...ring(212),
    P([[1062, 210], [1072, 155], [1096, 157], [1105, 214]], .8, 'steel'), P([[1096, 170], [1192, 188], [1190, 230], [1105, 214]], .8, 'steel'), P([[1170, 185], [1232, 160], [1248, 172], [1192, 195]], .7, 'dark'),   // hausse
    S(1196, 335, 1190, 385, .85, 'wood'), S(1190, 385, 1180, 452, 1.6, 'wood'), S(1180, 452, 1178, 466, 1.35, 'wood'),   // poignée avant
    ...curve([[1283, 345], [1290, 390], [1335, 400], [1365, 408]], .35, .6, 'steel'), ...curve([[1340, 355], [1322, 386]], .3, .4, 'dark'),
    P([[1364, 362], [1445, 372], [1434, 521], [1360, 512]], 1.5, 'steel'),   // poignée-pistolet
    P([[1530, 372], [1715, 348], [1720, 432], [1622, 420]], 1.6, 'wood'), P([[1715, 348], [1944, 378], [1886, 562], [1720, 432]], 2.1, 'wood'), P([[1944, 378], [1955, 380], [1897, 566], [1886, 562]], 2.2, 'dark'),
    ...leg(1), ...leg(-1), P([[618, 190], [648, 195], [640, 235], [612, 230]], 1.6, 'steel')];
})();
// MP 18 : côté droit (Bergmann MP18.1, E. Huet), 83 cm ; chargeur-tambour TM 08 engagé à gauche
ARMS3D.mp18 = (() => {
  const { P, S, side, curve } = tracing(1813, 348, 21.36, .0145, -1);
  const x = (1813 - 1335) / 21.36;
  return [S(1808, 349, 1395, 346, 1.85, 'dark'),
    ...Array.from({ length: 8 }, (_, i) => 1486 + 40.5 * i).flatMap(u => [[u, 331], [u - 18, 364]]).flatMap(([u, v]) => [1, -1].map(z => side(u, v, z * 1.55, u, v, z * 1.66, .45, 'black'))),   // trous du manchon
    P([[1776, 312], [1780, 296], [1794, 295], [1798, 315]], .4, 'dark'), ...curve([[1490, 385], [1470, 418], [1486, 448], [1500, 440], [1492, 400]], .2, .25, 'steel'),
    S(1396, 345, 1280, 343, 2.05, 'dark'), S(1282, 336, 800, 330, 1.2, 'dark'), S(808, 334, 775, 334, 1.65, 'steel'),
    P([[776, 318], [740, 315], [700, 334], [700, 360], [776, 362]], 1.1, 'steel'), P([[972, 308], [1104, 306], [1108, 294], [972, 294]], .7, 'dark'), P([[995, 294], [1012, 294], [1006, 276], [996, 278]], .7, 'steel'),
    side(925, 334, -1.42, 972, 334, -1.42, .5, 'steel'),   // fenêtre
    side(1190, 362, -1.4, 1214, 380, -2.6, .5, 'dark'), side(1214, 380, -2.6, 1236, 402, -2.8, .5, 'dark'),   // levier d'armement
    S(1300, 390, 1290, 420, .8, 'steel'), P([[1282, 310], [1380, 312], [1380, 392], [1282, 396]], 1.9, 'dark'),
    s([x, 0, 1.5], [x + 3.2, 0, 10], 1.3, 'dark'), s([x + 4.6, -2.2, 12.5], [x + 4.6, 2.2, 12.5], 6.3, 'dark'), s([x + 4.6, 2.2, 12.5], [x + 4.6, 2.5, 12.5], 2, 'steel'),   // tambour
    P([[720, 362], [1280, 368], [1262, 458], [720, 464]], 1.95, 'wood'),
    ...[1.97, -1.97].flatMap(z => [side(895, 400, z, 1180, 402, z, .14, 'dark'), side(895, 436, z, 1180, 436, z, .14, 'dark'), side(895, 400, z, 882, 418, z, .14, 'dark'), side(882, 418, z, 895, 436, z, .14, 'dark'), side(1180, 402, z, 1192, 419, z, .14, 'dark'), side(1192, 419, z, 1180, 436, z, .14, 'dark')]),
    P([[700, 353], [720, 362], [720, 464], [640, 478], [612, 408]], 1.8, 'wood'), P([[612, 408], [640, 478], [560, 552], [536, 412]], 1.8, 'wood'),
    P([[536, 412], [560, 552], [100, 682], [40, 452], [460, 401]], 2.2, 'wood'), P([[40, 452], [100, 682], [88, 684], [32, 454]], 2.3, 'dark'),
    ...curve([[748, 462], [752, 495], [770, 518], [805, 527], [842, 518], [862, 494], [866, 462]], .3, .55, 'steel'), ...curve([[792, 464], [778, 495], [790, 514]], .3, .4, 'dark'),
    ...curve([[462, 574], [455, 598], [470, 598], [474, 572]], .2, .25, 'steel')];
})();
// BAR M1918 : côté droit (vitrine, photo sombre), 119 cm
ARMS3D.bar = (() => {
  const { P, S, side, curve } = tracing(1795, 97, 14.8, -.06, -1);
  return [S(1795, 97, 1668, 105, 1.1, 'dark'), P([[1628, 100], [1634, 68], [1656, 66], [1668, 98]], .35, 'dark'), S(1672, 104, 850, 154, .95, 'dark'),
    S(1510, 155, 1190, 175, .75, 'steel'), P([[1456, 115], [1502, 112], [1505, 165], [1460, 168]], 1.1, 'steel'),   // emprunt de gaz
    P([[850, 138], [1180, 132], [1215, 156], [1205, 226], [1100, 233], [850, 243]], 2.2, 'wood'),
    ...[2.22, -2.22].flatMap(z => [185, 195, 205, 215].map(v => side(935, v + 3, z, 1105, v - 7, z, .12, 'dark'))),   // quadrillage
    ...curve([[1205, 208], [1220, 232], [1208, 236], [1200, 222]], .2, .25, 'steel'),
    P([[480, 158], [850, 128], [856, 243], [480, 264]], 1.75, 'steel'), P([[636, 124], [694, 118], [704, 140], [640, 146]], 1.4, 'steel'),
    ...[[708, 152, 826, 144], [708, 164, 826, 156]].map(([a, b, c, d]) => side(a, b, -1.78, c, d, -1.78, .35, 'dark')),   // fenêtre d'éjection
    P([[488, 158], [498, 112], [524, 104], [580, 122], [584, 152]], .9, 'dark'),   // hausse
    ...curve([[532, 258], [530, 286], [546, 298], [600, 294], [612, 256]], .35, .6, 'steel'), ...curve([[578, 260], [566, 280], [574, 290]], .3, .4, 'dark'),
    P([[678, 246], [815, 238], [815, 356], [678, 392]], 1.25, 'dark'),   // chargeur de 20
    P([[400, 196], [482, 158], [482, 264], [420, 302], [384, 312]], 1.8, 'steel'),
    P([[24, 232], [200, 208], [200, 356], [46, 418]], 2.3, 'wood'), P([[200, 208], [370, 183], [400, 196], [400, 215], [384, 314], [200, 356]], 2.2, 'wood'), P([[24, 232], [46, 418], [36, 419], [15, 234]], 2.4, 'dark'),
    ...curve([[205, 355], [208, 395], [218, 395], [216, 352]], .2, .25, 'steel')];
})();
// Fusil automatique RSC 1917 : côté droit (Quickload), 133 cm
ARMS3D.rsc1917 = (() => {
  const { P, S, side, curve } = tracing(1856, 95, 13.8, .0148, -1);
  return [S(1856, 94, 1180, 84, .85, 'dark'), P([[1815, 88], [1818, 60], [1837, 62], [1842, 90]], .35, 'dark'), S(1800, 101, 1810, 108, .4, 'dark'),
    ...curve([[1600, 147], [1712, 147]], .25, .3, 'steel'), S(1704, 147, 1714, 147, .45, 'dark'), P([[1592, 75], [1634, 76], [1634, 150], [1592, 146]], 1.9, 'dark'),
    P([[870, 98], [1592, 96], [1592, 140], [870, 140]], 1.75, 'wood'),
    P([[760, 76], [860, 61], [1172, 63], [1174, 96], [760, 100]], 1.6, 'wood'),
    P([[862, 90], [890, 90], [893, 142], [866, 142]], 1.95, 'dark'), ...curve([[884, 142], [896, 152], [884, 178], [876, 172], [884, 148]], .2, .25, 'steel'),
    P([[590, 92], [866, 92], [866, 118], [590, 118]], 1.7, 'wood'), P([[590, 118], [866, 118], [866, 142], [590, 146]], 1.55, 'wood'),
    side(590, 118, 1.72, 866, 118, 1.72, .2, 'dark'), side(590, 118, -1.72, 866, 118, -1.72, .2, 'dark'),
    P([[300, 66], [760, 61], [760, 101], [300, 101]], 1.6, 'steel'), S(300, 82, 330, 82, 1.6, 'steel'),
    P([[658, 72], [665, 50], [690, 52], [757, 58], [757, 72]], .8, 'dark'),   // hausse
    P([[420, 100], [596, 100], [596, 155], [420, 155]], 1.65, 'steel'), P([[355, 100], [421, 100], [421, 155], [355, 148]], 1.55, 'steel'),
    side(440, 103, -1.5, 440, 103, -3.8, .55, 'steel'), side(440, 103, -3.6, 440, 103, -4.6, 1.25, 'dark'),   // levier d'armement
    P([[466, 154], [652, 150], [600, 196], [560, 214], [514, 212], [472, 176]], 1.4, 'steel'),   // chargeur
    ...curve([[353, 150], [354, 182], [378, 196], [412, 190], [425, 154]], .3, .55, 'steel'), ...curve([[384, 154], [372, 176], [382, 186]], .3, .4, 'dark'),
    P([[596, 100], [760, 101], [760, 150], [596, 154]], 1.55, 'steel'),
    P([[22, 130], [92, 122], [110, 256], [76, 258]], 2.15, 'wood'), P([[92, 122], [200, 130], [180, 236], [110, 256]], 2.05, 'wood'), P([[200, 130], [292, 124], [300, 188], [180, 236]], 1.8, 'wood'), P([[292, 124], [360, 100], [360, 160], [300, 188]], 1.75, 'wood'),
    P([[22, 130], [76, 258], [68, 258], [14, 132]], 2.25, 'dark'), ...curve([[140, 244], [132, 262], [146, 264], [172, 244]], .2, .25, 'steel')];
})();

// --- Fusils de la Grande Guerre : Berthier, Carcano, Mannlicher, Arisaka, Enfield M1917 ; culasse fermée, levier à droite ---
const boltRight = (side, u, v) => [side(u, v, -1, u, v, -4.6, .5, 'steel'), side(u - 3, v, -5.2, u + 3, v, -5.2, 1, 'steel')];
// Berthier 07/15 M16 : côté droit, 130,6 cm, chargeur de 5 saillant
ARMS3D.berthier = (() => {
  const { P, S, side, pin, curve } = tracing(1870, 55, 14.07, .0093, -1);
  return [S(1870, 55, 1690, 54, .75, 'dark'), P([[1848, 49], [1852, 30], [1866, 31], [1868, 49]], .35, 'dark'), S(1715, 89, 1775, 83, .3, 'steel'), S(1772, 83, 1778, 82, .5, 'steel'),
    P([[1686, 42], [1716, 43], [1718, 96], [1688, 94]], 1.8, 'dark'),
    P([[1105, 40], [1690, 47], [1690, 93], [1105, 95]], 1.65, 'wood'), P([[1093, 30], [1116, 31], [1116, 97], [1093, 96]], 1.95, 'dark'),
    P([[795, 36], [1095, 33], [1095, 95], [795, 108]], 1.75, 'wood'), P([[770, 24], [945, 22], [945, 40], [770, 40]], 1.4, 'wood'), P([[1093, 32], [1195, 36], [1195, 46], [1093, 45]], 1.3, 'wood'),
    P([[845, 26], [850, 15], [940, 20], [940, 27]], .8, 'dark'),   // hausse
    P([[500, 34], [712, 34], [712, 56], [500, 56]], 1.2, 'steel'), P([[708, 27], [800, 27], [800, 56], [708, 56]], 1.55, 'steel'), S(492, 45, 510, 45, .9, 'steel'),
    ...boltRight(side, 590, 45),
    P([[600, 54], [800, 54], [800, 108], [600, 108]], 1.75, 'wood'), P([[495, 50], [600, 54], [600, 138], [560, 140], [480, 130]], 1.75, 'wood'), P([[600, 108], [750, 108], [600, 138]], 1.75, 'wood'),
    P([[580, 136], [748, 108], [730, 130], [650, 181], [600, 184], [584, 166]], 1.1, 'dark'),
    ...curve([[562, 130], [560, 160], [537, 172], [496, 167], [479, 150], [479, 130]], .35, .55, 'dark'), ...curve([[522, 133], [514, 150], [522, 160]], .3, .4, 'steel'), pin(718, 75, 1.85, .7),
    P([[470, 62], [496, 50], [482, 132], [430, 126]], 1.75, 'wood'), P([[350, 102], [470, 62], [430, 126]], 1.75, 'wood'),
    P([[300, 92], [352, 102], [430, 126], [52, 268], [30, 106]], 2.15, 'wood'), P([[30, 106], [52, 268], [44, 269], [22, 108]], 2.25, 'dark'),
    ...curve([[200, 210], [192, 248], [212, 250], [222, 202]], .25, .3, 'steel')];
})();
// Carcano M91 : profil gauche (Armémuseum), 128,9 cm
ARMS3D.carcano = (() => {
  const { P, S, side, curve } = tracing(10, 415, 14.43, -.006);
  return [S(10, 415, 118, 415, .7, 'dark'), P([[42, 410], [48, 395], [60, 395], [64, 410]], .35, 'dark'), S(33, 443, 118, 445, .25, 'steel'),
    P([[115, 408], [160, 408], [160, 450], [115, 450]], 1.8, 'dark'), P([[121, 448], [155, 448], [152, 463], [124, 463]], .8, 'dark'),
    P([[160, 409], [640, 404], [640, 462], [160, 452]], 1.6, 'wood'), P([[638, 401], [662, 401], [662, 463], [638, 462]], 1.9, 'dark'), ...curve([[650, 462], [656, 478], [678, 488]], .3, .35, 'steel'),
    P([[660, 401], [935, 402], [935, 476], [660, 463]], 1.7, 'wood'), P([[935, 404], [1127, 416], [1127, 490], [935, 476]], 1.75, 'wood'),
    P([[933, 384], [950, 381], [1048, 398], [1050, 410], [935, 408]], .9, 'steel'),
    P([[1095, 398], [1340, 399], [1340, 420], [1095, 418]], 1.2, 'steel'), P([[1340, 408], [1402, 410], [1405, 432], [1340, 430]], 1.1, 'dark'),
    ...boltRight(side, 1262, 410),
    P([[1125, 416], [1400, 430], [1400, 500], [1125, 490]], 1.75, 'wood'),
    P([[1125, 486], [1300, 494], [1292, 548], [1215, 540], [1135, 515]], .9, 'steel'),
    ...curve([[1297, 498], [1291, 546], [1330, 553], [1372, 548], [1386, 522], [1384, 500]], .35, .55, 'steel'), ...curve([[1336, 497], [1346, 522], [1332, 540]], .3, .4, 'dark'),
    P([[1400, 430], [1460, 452], [1440, 522], [1380, 500]], 1.75, 'wood'), P([[1460, 452], [1522, 474], [1528, 556], [1440, 522]], 1.75, 'wood'),
    P([[1520, 475], [1560, 462], [1868, 492], [1862, 668], [1528, 556]], 2.15, 'wood'), P([[1868, 492], [1874, 494], [1868, 670], [1862, 668]], 2.25, 'dark'),
    ...curve([[1680, 610], [1686, 626], [1702, 622], [1700, 612]], .25, .3, 'steel')];
})();
// Mannlicher M1895 : profil gauche (Armémuseum), 127,2 cm
ARMS3D.m95 = (() => {
  const { P, S, side, curve } = tracing(100, 462, 13.36, .003);
  return [S(100, 462, 188, 462, .75, 'dark'), P([[124, 457], [128, 440], [142, 440], [146, 457]], .35, 'dark'),
    P([[186, 451], [224, 449], [224, 486], [186, 482]], 1.7, 'dark'),
    P([[222, 448], [605, 446], [605, 499], [222, 486]], 1.6, 'wood'), P([[603, 445], [628, 445], [628, 500], [603, 500]], 1.9, 'dark'), ...curve([[615, 500], [616, 520], [628, 532], [634, 520], [624, 505]], .25, .3, 'steel'),
    P([[628, 446], [1032, 446], [1032, 520], [628, 500]], 1.75, 'wood'),
    ...[1.77, -1.77].flatMap(z => [side(925, 472, z, 1095, 474, z, .14, 'dark'), side(925, 490, z, 1095, 490, z, .14, 'dark'), side(925, 472, z, 920, 481, z, .14, 'dark'), side(920, 481, z, 925, 490, z, .14, 'dark'), side(1095, 474, z, 1100, 482, z, .14, 'dark'), side(1100, 482, z, 1095, 490, z, .14, 'dark')]),
    P([[922, 446], [922, 438], [1005, 434], [1020, 434], [1020, 447]], .8, 'dark'),
    P([[1030, 447], [1290, 448], [1290, 468], [1030, 468]], 1.25, 'steel'), P([[1080, 446], [1180, 446], [1180, 456], [1080, 456]], 1.3, 'dark'),
    P([[1290, 456], [1375, 457], [1375, 471], [1290, 470]], .9, 'dark'), P([[1375, 458], [1398, 448], [1406, 450], [1398, 477], [1375, 475]], 1.1, 'steel'),
    ...boltRight(side, 1375, 463),
    P([[1030, 466], [1380, 470], [1380, 540], [1030, 521]], 1.75, 'wood'),
    P([[1165, 527], [1302, 537], [1296, 578], [1235, 577], [1170, 565]], .9, 'steel'),
    ...curve([[1298, 540], [1295, 575], [1322, 587], [1358, 584], [1366, 562], [1350, 536]], .35, .55, 'steel'), ...curve([[1330, 534], [1340, 560], [1330, 578]], .3, .4, 'dark'),
    P([[1380, 470], [1470, 515], [1460, 598], [1380, 540]], 1.75, 'wood'),
    P([[1470, 515], [1495, 508], [1800, 545], [1795, 700], [1640, 660], [1460, 598]], 2.15, 'wood'), P([[1800, 545], [1806, 547], [1801, 702], [1795, 700]], 2.25, 'dark'),
    ...curve([[1640, 648], [1622, 674], [1636, 678], [1655, 652]], .25, .3, 'steel')];
})();
// Arisaka type 38 : profil gauche (Armémuseum), 127,5 cm
ARMS3D.arisaka = (() => {
  const { P, S, side, curve } = tracing(12, 455, 14.59, -.0054);
  return [S(12, 455, 180, 456, .75, 'dark'), P([[58, 449], [62, 430], [74, 430], [78, 449]], .35, 'dark'), S(48, 478, 148, 479, .25, 'steel'),
    P([[145, 442], [178, 442], [178, 490], [145, 490]], 1.75, 'dark'), P([[150, 488], [174, 488], [170, 499], [153, 499]], .8, 'dark'),
    P([[178, 447], [606, 449], [606, 498], [178, 488]], 1.6, 'wood'), P([[603, 436], [625, 436], [625, 503], [603, 502]], 1.9, 'dark'), ...curve([[614, 500], [618, 514], [636, 512], [630, 500]], .25, .3, 'steel'),
    P([[625, 437], [940, 434], [975, 446], [975, 521], [625, 500]], 1.7, 'wood'),
    ...[1.72, -1.72].flatMap(z => [side(830, 456, z, 1110, 456, z, .14, 'dark'), side(830, 473, z, 1110, 473, z, .14, 'dark'), side(830, 456, z, 830, 473, z, .14, 'dark'), side(1110, 456, z, 1110, 473, z, .14, 'dark')]),
    P([[940, 436], [942, 428], [1040, 426], [1066, 426], [1070, 447], [975, 447]], .8, 'dark'),
    P([[975, 440], [1130, 438], [1130, 452], [975, 452]], 1.3, 'dark'), P([[1128, 435], [1192, 435], [1192, 455], [1128, 455]], 1.4, 'dark'), P([[1190, 437], [1400, 437], [1400, 466], [1190, 462]], 1.2, 'steel'), S(1398, 456, 1438, 457, 1.2, 'steel'),
    ...boltRight(side, 1362, 453),
    P([[975, 449], [1300, 450], [1300, 530], [975, 521]], 1.75, 'wood'), P([[1300, 450], [1420, 466], [1400, 535], [1300, 530]], 1.75, 'wood'),
    P([[1140, 519], [1310, 523], [1310, 536], [1190, 532]], .9, 'steel'),
    ...curve([[1318, 533], [1324, 560], [1356, 575], [1392, 570], [1402, 548], [1398, 532]], .35, .55, 'steel'), ...curve([[1362, 532], [1374, 548], [1364, 564]], .3, .4, 'dark'),
    P([[1420, 466], [1478, 498], [1500, 586], [1392, 540]], 1.75, 'wood'),
    P([[1475, 497], [1575, 500], [1600, 600], [1500, 586]], 2, 'wood'), P([[1575, 500], [1868, 516], [1870, 690], [1600, 600]], 2.15, 'wood'), P([[1868, 516], [1874, 518], [1876, 690], [1870, 690]], 2.25, 'dark'),
    ...curve([[1598, 602], [1600, 616], [1622, 618], [1620, 606]], .25, .3, 'steel')];
})();
// Enfield M1917 : profil gauche (Armémuseum), 117,6 cm
ARMS3D.m1917 = (() => {
  const { P, S, side, pin, curve } = tracing(52, 530, 15.17, -.012);
  return [S(52, 530, 182, 530, .8, 'dark'), ...[.75, -.75].flatMap(z => curve([[64, 522], [66, 488], [82, 480], [100, 488], [108, 522]], .5, .25, 'dark').map(f => f)), P([[78, 522], [80, 495], [88, 495], [90, 522]], .25, 'dark'),   // guidon entre ses oreilles
    P([[180, 516], [245, 512], [245, 562], [182, 560]], 1.85, 'dark'), P([[186, 560], [211, 560], [208, 577], [189, 577]], .8, 'dark'), ...curve([[245, 564], [258, 590], [285, 586], [262, 565]], .3, .35, 'steel'),
    P([[244, 511], [608, 505], [608, 576], [244, 566]], 1.65, 'wood'), P([[604, 503], [627, 503], [627, 579], [604, 578]], 1.95, 'dark'), ...curve([[622, 578], [598, 604], [610, 612], [628, 590]], .3, .35, 'steel'),
    P([[625, 505], [1022, 490], [1022, 590], [625, 578]], 1.8, 'wood'),
    ...[1.82, -1.82].flatMap(z => [side(700, 535, z, 952, 532, z, .15, 'dark'), side(700, 558, z, 952, 558, z, .15, 'dark'), side(700, 535, z, 694, 547, z, .15, 'dark'), side(694, 547, z, 700, 558, z, .15, 'dark'), side(952, 532, z, 960, 545, z, .15, 'dark'), side(960, 545, z, 952, 558, z, .15, 'dark')]),
    P([[1020, 505], [1330, 506], [1330, 532], [1020, 532]], 1.35, 'steel'),
    P([[1192, 507], [1198, 484], [1300, 478], [1312, 510]], 1.2, 'dark'), P([[1215, 508], [1330, 510], [1334, 532], [1215, 532]], 1.45, 'steel'),
    side(1290, 518, -1.4, 1296, 535, -3.6, .55, 'steel'), side(1296, 535, -3.6, 1296, 546, -4.2, .5, 'steel'), side(1293, 549, -4.3, 1299, 549, -4.3, 1.1, 'dark'),   // levier coudé
    P([[1022, 520], [1350, 530], [1350, 614], [1022, 592]], 1.85, 'wood'), pin(1050, 556, 1.95, .7),
    P([[1070, 594], [1330, 610], [1330, 618], [1070, 600]], .9, 'dark'), ...curve([[1247, 614], [1249, 650], [1276, 662], [1312, 654], [1324, 632], [1322, 614]], .35, .55, 'steel'), ...curve([[1286, 614], [1297, 634], [1288, 655]], .3, .4, 'dark'),
    P([[1350, 530], [1442, 570], [1450, 672], [1400, 645], [1350, 614]], 1.8, 'wood'),
    P([[1440, 570], [1832, 616], [1826, 702], [1806, 782], [1450, 672]], 2.15, 'wood'), P([[1832, 616], [1838, 618], [1812, 783], [1806, 782]], 2.25, 'dark'),
    ...curve([[1680, 740], [1690, 768], [1712, 766], [1702, 747]], .25, .3, 'steel')];
})();

// --- Pistolets de la Grande Guerre : Colt M1911, FN 1910, Steyr M1912, Ruby ---
// Stries de prise de la culasse, des deux côtés
const grooves = (side, u0, u1, step, v0, v1, z) => Array.from({ length: Math.floor((u1 - u0) / step) + 1 }, (_, i) => u0 + i * step).flatMap(u => [z, -z].map(w => side(u, v0, w, u, v1, w, .07, 'steel')));
// Colt M1911 : côté gauche, 21,6 cm
ARMS3D.m1911 = (() => {
  const { P, S, side, curve } = tracing(95, 225, 78, 0);
  return [S(95, 225, 125, 225, .92, 'steel'), P([[118, 320], [452, 320], [450, 410], [125, 412]], .9, 'dark'),
    P([[115, 135], [1560, 133], [1600, 170], [1620, 250], [1622, 330], [115, 322]], 1.15, 'dark'),
    P([[145, 134], [162, 114], [205, 114], [222, 134]], .18, 'steel'), P([[1440, 134], [1458, 116], [1495, 116], [1512, 134]], .6, 'steel'),
    ...grooves(side, 1262, 1498, 22, 190, 325, 1.17),
    P([[450, 322], [1640, 330], [1640, 440], [450, 432]], .9, 'dark'),
    P([[1540, 330], [1700, 390], [1778, 425], [1770, 448], [1660, 470], [1560, 430]], .9, 'dark'),
    P([[1608, 240], [1640, 200], [1650, 330], [1608, 330]], .4, 'steel'), P([[1640, 200], [1712, 175], [1726, 192], [1648, 238]], .4, 'steel'),
    ...curve([[862, 432], [866, 560], [895, 625], [950, 655], [1060, 662], [1185, 645]], .35, .55, 'dark'), P([[832, 430], [925, 432], [868, 505]], .9, 'dark'),
    ...curve([[1038, 440], [1070, 500], [1072, 580], [1042, 635]], .42, .42, 'steel'),
    P([[1170, 430], [1620, 430], [1590, 600], [1280, 700], [1170, 650]], .9, 'dark'), P([[1240, 600], [1590, 600], [1815, 1125], [1790, 1140], [1395, 1180]], .9, 'dark'),
    P([[1590, 720], [1690, 740], [1815, 1125], [1740, 1140]], .9, 'dark'),
    P([[1362, 1170], [1470, 1162], [1470, 1186], [1372, 1192]], .9, 'steel'),
    P([[1228, 395], [1420, 365], [1480, 390], [1755, 1085], [1740, 1140], [1465, 1170], [1228, 430]], 1.55, 'wood'),
    ...[1, -1].flatMap(z => [[1382, 465], [1598, 1058]].map(([u, v]) => side(u, v, z * 1.45, u, v, z * 1.68, .36, 'steel'))),
    side(965, 375, 1.02, 1108, 372, 1.02, .32, 'steel'), side(1228, 600, .9, 1228, 600, 1.2, .38, 'steel'), side(1525, 375, 1.05, 1640, 465, 1.15, .45, 'steel')];
})();
// FN Browning 1910 : côté droit, 15,3 cm
ARMS3D.fn1910 = (() => {
  const { P, S, side, curve } = tracing(1800, 385, 89.9, 0, -1);
  return [S(1800, 390, 1755, 390, .78, 'steel'),
    P([[425, 455], [432, 350], [470, 285], [525, 272], [1762, 306], [1766, 478]], 1.05, 'dark'),
    P([[1700, 306], [1722, 288], [1745, 307]], .15, 'steel'), P([[528, 273], [545, 258], [575, 275]], .45, 'steel'),
    ...grooves(side, 492, 696, 17, 325, 452, 1.07),
    side(1025, 343, -1.07, 1215, 345, -1.07, .48, 'steel'), side(800, 362, -1.07, 1020, 363, -1.07, .1, 'steel'),
    P([[420, 455], [1455, 470], [1455, 530], [420, 520]], .88, 'dark'), P([[1455, 450], [1760, 434], [1755, 490], [1480, 515]], .88, 'dark'),
    ...curve([[1375, 530], [1320, 580], [1288, 660], [1250, 722], [1185, 752], [1050, 750], [975, 725]], .35, .6, 'dark'), P([[1250, 515], [1420, 525], [1300, 590]], .85, 'dark'),
    P([[905, 500], [1110, 525], [1000, 720], [905, 730]], .85, 'dark'),
    ...curve([[1105, 540], [1070, 590], [1065, 650], [1100, 720]], .4, .4, 'steel'),
    P([[420, 455], [935, 480], [915, 590], [565, 600], [430, 550]], .88, 'dark'), P([[575, 575], [915, 560], [915, 780], [830, 1165], [575, 1155]], .88, 'dark'), P([[575, 720], [575, 1155], [465, 1150], [465, 1085]], .88, 'dark'),
    ...curve([[488, 566], [538, 598], [572, 655], [578, 720]], .4, .45, 'steel'),
    P([[640, 500], [905, 505], [905, 660], [780, 1135], [495, 1130], [495, 1095], [603, 645]], 1.3, 'steel'),
    ...[1.32, -1.32].flatMap(z => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6, b = a + Math.PI / 6; return side(770 + 135 * Math.cos(a), 570 + 88 * Math.sin(a), z, 770 + 135 * Math.cos(b), 570 + 88 * Math.sin(b), z, .09, 'dark'); })),
    ...[1, -1].map(z => side(602, 825, z * 1.2, 602, 825, z * 1.4, .3, 'dark')),
    P([[470, 1148], [860, 1150], [860, 1175], [485, 1180]], .8, 'steel')];
})();
// Steyr M1912 : côté gauche, 21,6 cm, chargé par lame-chargeur
ARMS3D.steyr1912 = (() => {
  const { P, S, side, curve } = tracing(222, 520, 67, 0);
  return [S(222, 520, 290, 520, .62, 'steel'),
    P([[272, 480], [292, 447], [835, 432], [862, 470], [862, 600], [272, 610]], .95, 'dark'),
    P([[860, 466], [1030, 464], [1030, 600], [860, 600]], .95, 'dark'),
    P([[1025, 420], [1045, 398], [1120, 398], [1132, 470], [1025, 470]], .95, 'dark'),
    P([[1030, 468], [1130, 440], [1560, 435], [1592, 500], [1590, 590], [1030, 600]], .95, 'dark'),
    P([[335, 448], [347, 428], [400, 425], [406, 446]], .2, 'steel'),
    P([[1415, 396], [1428, 386], [1490, 385], [1500, 500], [1420, 500]], 1.05, 'dark'), ...grooves(side, 1438, 1482, 11, 394, 494, 1.07),
    P([[1575, 462], [1600, 466], [1625, 500], [1600, 558], [1578, 540]], .42, 'steel'), P([[1608, 484], [1680, 495], [1622, 518]], .42, 'steel'),
    P([[276, 600], [1580, 590], [1600, 640], [940, 651], [286, 662]], .9, 'dark'),
    P([[325, 570], [350, 548], [470, 548], [485, 645], [325, 645]], 1.05, 'dark'), ...[1, -1].map(z => side(360, 598, z * 1.15, 432, 598, z * 1.15, .28, 'steel')),
    ...curve([[945, 645], [932, 725], [950, 805], [995, 852], [1080, 862], [1180, 848], [1250, 838]], .35, .6, 'dark'),
    ...curve([[1090, 648], [1140, 715], [1145, 785], [1095, 845]], .42, .42, 'steel'),
    P([[1170, 640], [1285, 640], [1300, 860], [1245, 858]], .9, 'dark'),
    P([[1260, 630], [1590, 630], [1650, 1285], [1325, 1300], [1250, 860]], .9, 'dark'),
    P([[1575, 615], [1640, 625], [1668, 660], [1615, 710], [1575, 720]], .9, 'dark'),
    P([[1265, 715], [1292, 700], [1525, 698], [1545, 722], [1625, 1282], [1382, 1296]], 1.4, 'wood'),
    ...[1, -1].map(z => side(1500, 1262, z * 1.3, 1500, 1262, z * 1.52, .33, 'steel')),
    side(1355, 662, 1.0, 1418, 662, 1.0, .32, 'steel'), ...curve([[1595, 1285], [1650, 1330], [1690, 1310], [1645, 1270]], .2, .3, 'steel')];
})();
// Ruby : côté gauche, 17 cm
ARMS3D.ruby = (() => {
  const { P, S, side, curve } = tracing(257, 480, 83, 0);
  return [S(268, 638, 420, 638, .62, 'dark'),
    P([[257, 440], [274, 413], [1575, 412], [1612, 440], [1652, 520], [1668, 600], [1662, 616], [262, 586]], 1.1, 'dark'),
    P([[368, 413], [388, 390], [440, 390], [462, 413]], .18, 'steel'), P([[1480, 413], [1486, 381], [1515, 381], [1522, 413]], .5, 'steel'),
    ...grooves(side, 1355, 1580, 25, 468, 608, 1.12),
    P([[415, 586], [1662, 612], [1660, 698], [415, 690]], .9, 'dark'), P([[1520, 690], [1662, 695], [1645, 730], [1545, 800]], .9, 'dark'),
    ...curve([[690, 692], [738, 775], [762, 880], [805, 925], [900, 935], [1030, 940], [1100, 968], [1145, 1012]], .35, .6, 'dark'),
    ...curve([[922, 720], [958, 800], [952, 870], [915, 925]], .42, .42, 'steel'),
    P([[940, 690], [1150, 690], [1150, 1000], [1040, 938]], .9, 'dark'), P([[650, 688], [800, 692], [735, 775]], .85, 'dark'),
    P([[1120, 690], [1550, 690], [1590, 1500], [1200, 1505]], .9, 'dark'),
    P([[1135, 672], [1155, 660], [1440, 660], [1500, 872], [1545, 1496], [1212, 1494]], 1.3, 'steel'),
    ...[1, -1].flatMap(z => [[1300, 725], [1383, 1445]].map(([u, v]) => side(u, v, z * 1.2, u, v, z * 1.42, .45, 'dark'))),
    side(1035, 662, 1.1, 1150, 600, 1.25, .42, 'steel'),
    P([[1122, 1465], [1205, 1462], [1205, 1500], [1128, 1500]], .8, 'steel'),
    ...curve([[1500, 1505], [1545, 1548], [1602, 1528], [1618, 1475], [1578, 1448]], .3, .35, 'steel')];
})();

// --- Revolvers ---
// Contours relevés sur des photos de profil, comme les fusils
ARMS3D.mas1892 = (() => {
  const { P, S, pin, curve } = tracing(110, 178, 70), X = u => (u - 110) / 70;
  return [P([[108, 140], [670, 133], [670, 222], [112, 222]], .65, 'steel'), P([[670, 128], [800, 125], [800, 225], [670, 222]], .85, 'steel'),
    P([[140, 138], [158, 78], [208, 70], [220, 136]], .22, 'steel'), P([[582, 228], [648, 228], [648, 293], [582, 293]], .5, 'steel'), S(648, 262, 800, 262, .22, 'steel'),
    P([[798, 115], [915, 112], [915, 395], [800, 395]], .9, 'dark'), P([[800, 395], [915, 395], [915, 485], [828, 470]], .9, 'dark'),
    P([[915, 100], [1195, 88], [1245, 102], [1255, 135], [915, 135]], .65, 'dark'), P([[915, 394], [1215, 394], [1215, 469], [915, 469]], .9, 'dark'), P([[1230, 505], [1390, 585], [1325, 598], [1285, 640], [1272, 560]], .6, 'dark'), ...cylinder(X(925), X(1215), (178 - 265) / 70, 1.85, 6),
    P([[1215, 135], [1260, 135], [1285, 215], [1215, 300]], .9, 'dark'), P([[1215, 240], [1290, 215], [1450, 325], [1215, 470]], .95, 'dark'),
    P([[1215, 470], [1450, 325], [1575, 320], [1575, 440], [1410, 545]], .95, 'dark'),
    P([[825, 465], [1215, 468], [1215, 505], [830, 512]], .85, 'dark'), P([[1215, 468], [1410, 540], [1390, 585], [1215, 505]], .85, 'dark'), P([[830, 505], [975, 505], [955, 580], [850, 535]], .7, 'dark'),
    P([[1270, 122], [1450, 135], [1465, 155], [1380, 215], [1285, 200]], .35, 'dark'), P([[1285, 200], [1380, 215], [1375, 250], [1445, 322], [1360, 300], [1290, 230]], .35, 'dark'),   // chien
    P([[1410, 545], [1450, 480], [1520, 445], [1575, 450], [1640, 560], [1440, 620]], 1.5, 'wood'), P([[1440, 620], [1640, 560], [1700, 720], [1490, 750]], 1.55, 'wood'),
    P([[1490, 750], [1700, 720], [1760, 880], [1520, 900]], 1.55, 'wood'), P([[1520, 900], [1760, 880], [1785, 1040], [1690, 1070], [1560, 1080], [1545, 1050]], 1.55, 'wood'),
    S(1668, 1075, 1665, 1095, .28, 'steel'), S(1665, 1095, 1655, 1130, .5, 'steel'), ...curve([[1650, 1130], [1680, 1150], [1650, 1190], [1605, 1215], [1590, 1200], [1615, 1150], [1650, 1130]], .15, .25, 'steel'),
    ...curve([[920, 510], [962, 580], [978, 660], [1040, 712], [1130, 732], [1220, 710], [1275, 655], [1288, 590], [1270, 535], [1230, 505]], .2, .4, 'steel'),
    ...curve([[1150, 505], [1165, 580], [1135, 645], [1070, 682]], .17, .25, 'steel'),
    pin(880, 398, .95, .35), pin(1145, 427, .98, .22), pin(1358, 363, 1, .22), pin(1525, 358, 1, .28)];
})();
// Culasse basculante vers l'avant, bande supérieure, guidon haut, poignée noire quadrillée (photo Webley-Mk-VI-p1030100.jpg, Rama)
ARMS3D.webleyMk6 = (() => {
  const { P, S, pin, side, curve } = tracing(180, 395, 55.7), X = u => (u - 180) / 55.7;
  return [P([[180, 355], [760, 355], [760, 445], [185, 445]], .75, 'dark'), P([[190, 340], [900, 335], [900, 356], [190, 356]], .4, 'dark'),
    P([[195, 341], [255, 300], [330, 300], [440, 342]], .22, 'dark'),
    P([[700, 355], [900, 355], [900, 480], [790, 470], [725, 445]], .85, 'dark'), P([[880, 340], [1000, 325], [1000, 625], [890, 610], [880, 470]], .95, 'dark'),
    P([[990, 322], [1215, 310], [1215, 345], [990, 345]], .75, 'dark'), P([[1225, 608], [1375, 645], [1395, 690], [1380, 712], [1330, 715], [1302, 735], [1295, 680], [1260, 640]], .6, 'dark'), P([[1115, 608], [1240, 608], [1238, 648], [1200, 668], [1150, 632]], .6, 'dark'),
    P([[725, 440], [765, 450], [785, 492], [850, 502], [885, 540], [890, 470]], .8, 'dark'), side(895, 455, 1, 992, 412, 1, .14, 'steel'), S(1655, 1028, 1655, 1052, .4, 'dark'), ...cylinder(X(1000), X(1212), (395 - 447) / 55.7, 1.85, 6),
    P([[1210, 310], [1250, 290], [1265, 322], [1282, 440], [1210, 440]], .95, 'dark'), P([[1228, 310], [1235, 285], [1265, 300], [1262, 322]], .5, 'dark'),
    P([[1210, 440], [1282, 440], [1345, 490], [1400, 512], [1375, 645], [1210, 600]], 1, 'dark'),
    P([[940, 550], [1215, 552], [1215, 606], [940, 612]], .95, 'dark'), P([[940, 610], [1050, 612], [1040, 660], [995, 640]], .8, 'dark'),
    P([[1270, 345], [1292, 340], [1305, 420], [1280, 440]], .35, 'steel'), P([[1290, 405], [1345, 420], [1345, 442], [1290, 442]], .35, 'steel'), P([[1340, 420], [1402, 384], [1408, 396], [1345, 442]], .35, 'steel'),   // chien
    P([[1388, 513], [1519, 519], [1556, 585], [1450, 700], [1362, 672], [1369, 610]], 1.45, 'dark'), P([[1362, 672], [1450, 700], [1556, 585], [1650, 716], [1450, 797], [1400, 722]], 1.55, 'dark'),
    P([[1450, 797], [1650, 716], [1712, 822], [1769, 947], [1487, 916]], 1.55, 'dark'), P([[1487, 916], [1769, 947], [1775, 979], [1737, 1010], [1509, 1007]], 1.65, 'dark'),
    P([[1440, 562], [1520, 562], [1722, 900], [1715, 920], [1522, 935], [1462, 690]], 1.62, 'steel'), pin(1578, 737, 1.68, .3),   // plaquette
    S(1640, 1010, 1645, 1045, .25, 'steel'), ...curve([[1645, 1045], [1615, 1062], [1575, 1055], [1578, 1040], [1630, 1032]], .15, .25, 'steel'),
    ...curve([[1042, 625], [1038, 710], [1064, 766], [1120, 804], [1188, 818], [1252, 802], [1294, 758], [1300, 708], [1275, 660], [1235, 625]], .45, .45, 'dark'),
    ...curve([[1150, 610], [1190, 660], [1205, 715], [1192, 765], [1150, 792]], .35, .25, 'dark'),
    pin(945, 535, .98, .4), pin(988, 576, .98, .35), pin(903, 460, .98, .25), pin(1163, 578, .98, .2)];
})();
// Canon à baguette d'éjection, barillet de 7 coups, chien dégagé, poignée de bois « tête d'oiseau » (photo Nagant Revolver.jpg, Mascamon)
ARMS3D.nagant1895 = (() => {
  const { P, S, pin, curve } = tracing(95, 207, 73), X = u => (u - 95) / 73;
  return [P([[95, 165], [630, 165], [630, 250], [100, 250]], .6, 'steel'), P([[630, 150], [800, 145], [800, 268], [630, 262]], .8, 'steel'),
    P([[128, 166], [140, 110], [186, 96], [262, 166]], .22, 'steel'), P([[630, 262], [810, 268], [810, 335], [630, 325]], .6, 'dark'),
    P([[415, 275], [482, 278], [482, 328], [415, 328]], .5, 'steel'), S(482, 302, 630, 302, .22, 'steel'),   // baguette d'éjection
    P([[800, 140], [915, 135], [915, 320], [800, 330]], .85, 'dark'), P([[800, 300], [915, 300], [950, 440], [875, 480]], .85, 'dark'),
    P([[915, 130], [1270, 130], [1270, 154], [915, 156]], .6, 'dark'), S(915, 310, 945, 310, .3, 'steel'), ...cylinder(X(945), X(1228), (207 - 298) / 73, 1.9, 7),
    P([[1225, 130], [1340, 135], [1345, 250], [1300, 372], [1225, 365]], .9, 'dark'),
    P([[875, 438], [1230, 438], [1230, 525], [915, 505]], .85, 'dark'), P([[1225, 360], [1350, 372], [1340, 625], [1225, 525]], .9, 'dark'),
    P([[1350, 372], [1520, 390], [1610, 480], [1490, 545], [1465, 645], [1340, 625]], .9, 'dark'),
    P([[1345, 125], [1375, 128], [1398, 240], [1450, 372], [1300, 378]], .35, 'steel'), P([[1390, 222], [1510, 170], [1525, 190], [1398, 265]], .35, 'dark'),   // chien
    P([[1480, 540], [1540, 495], [1612, 490], [1662, 512], [1722, 600], [1460, 640]], 1.25, 'wood'), P([[1460, 640], [1722, 600], [1762, 760], [1520, 820], [1470, 725]], 1.3, 'wood'),
    P([[1520, 820], [1762, 760], [1815, 900], [1815, 990], [1562, 920]], 1.3, 'wood'), P([[1562, 920], [1815, 990], [1780, 1000], [1575, 1000]], 1.3, 'wood'),
    P([[1575, 998], [1815, 990], [1762, 1032], [1600, 1050]], 1.2, 'steel'), pin(1652, 740, 1.38, .4),
    ...curve([[1680, 1035], [1650, 1060], [1592, 1100], [1590, 1125], [1625, 1122], [1690, 1070], [1680, 1035]], .15, .25, 'steel'),
    ...curve([[928, 505], [948, 600], [980, 690], [1050, 745], [1135, 760], [1225, 742], [1290, 690], [1308, 620], [1295, 550]], .35, .4, 'dark'),
    ...curve([[1085, 515], [1132, 580], [1143, 650], [1115, 700], [1052, 715]], .45, .25, 'dark'),
    pin(898, 345, .9, .2), pin(1500, 490, .95, .22)];
})();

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
