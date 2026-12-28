// Munitions des armes et des pièces : une famille par cartouche ou calibre, ses types dans `types`.
// Toute arme de `arms` tire tous les types de la famille. Type : [nom, précisions, aspect (balle : couleurs ; obus : forme)].
// Cotes des cartouches en mm, reprises des encadrés techniques de Wikipédia (en). Les obus n’ont pas de cotes sourcées : leur 3D est un schéma au calibre.
import { ARMS3D } from './arms3d.js';

const en = (t, title = t) => [`Wikipedia (en) « ${title} »`, 'https://en.wikipedia.org/wiki/' + encodeURIComponent(t.replace(/ /g, '_'))];
// d = balle, n = collet, s = épaulement (absent : étui droit), b = base, r = bourrelet, c = longueur d’étui, l = longueur totale
const cart = (name, arms, [d, n, s, b, r, c, l], o) => ({ name, arms, kind: 'Cartouche', tag: 'Balle', dims: { d, n, s, b, r, c, l }, ...o });
// d = calibre ; case : obus encartouché (avec douille)
const shell = (name, arms, d, o) => ({ name, arms, kind: o.bomb ? 'Bombe de mortier' : 'Obus', tag: o.bomb ? 'Bombe' : 'Obus', shell: { d, case: o.fixed }, ...o });

export const AMMO = {
  lebel8: cart('8 × 50 mm R Lebel', ['lebel', 'berthier', 'chauchat', 'rsc1917', 'hotchkiss8', 'hotchkiss8T', 'hotchkiss1909'], [8.3, 8.85, 11.42, 13.77, 16, 50.5, 75], { history: 'La Hotchkiss M1909 française est chambrée pour cette cartouche ; les exemplaires britanniques tirent le .303.', designed: '1886', rim: 'à bourrelet', load: 'Balle D (laiton massif) de 12,8 g ; balle N chemisée de 15 g', types: [["Balle M modèle 1886","bout plat, plomb chemisé de maillechort",{round: true}], ["Balle D (1898)","laiton massif, pointue, 12,8 g",{body: "brass"}], ["Traçante T","11,2 g, laiton et composition traçante",{body: "brass"}], ["Perforante P","9,6 g, laiton à noyau d’acier",{body: "brass"}], ["Balle N (1932)","12,5 g, plomb chemisé",{}]], sources: [['Wikipédia (fr) « 8 mm Lebel »', 'https://fr.wikipedia.org/wiki/8_mm_Lebel'], en('8×50mmR Lebel')] }),
  mas75: cart('7,5 × 54 mm MAS', ['fm2429', 'mac31'], [7.84, 8.66, 11.3, 12.25, 12.34, 54, 76], { designed: '1924 (modèle 1929)', rim: 'sans bourrelet', load: 'Balle C chemisée de 9 g', types: [["Balle C (ordinaire)","9 g",{}], ["Balle P (perforante)","",{}], ["Balle T (traçante)","",{}], ["Balle TP (traçante perforante)","",{}], ["Balle I (incendiaire)","",{}]], sources: [en('7.5×54mm French')] }),
  french8: cart('8 mm modèle 1892', ['mas1892'], [8.35, 8.83, 0, 8.96, 10.43, 27.5, 36.7], { rim: 'à bourrelet, étui droit', types: [["Balle ordinaire","",{}]], sources: [en('8mm French Ordnance')] }),
  hotch132: cart('13,2 × 99 mm Hotchkiss', ['h132'], [13.5, 14.48, 18.5, 20.2, 20.3, 99.2, 136.6], { designed: '1925', load: 'balle pleine de 52 g', types: [["Balle pleine","52 g",{}], ["Traçante","",{}], ["Perforante","",{}], ["Perforante traçante","",{}], ["Incendiaire","",{}]], sources: [en('13.2×99mm Hotchkiss Long')] }),
  b303: cart('.303 British', ['smle', 'vickers', 'hotchkiss303', 'lewis'], [7.92, 8.64, 10.19, 11.68, 13.72, 56.44, 78.11], { designed: '1889', rim: 'à bourrelet', types: [["Balle Mk VII","ordinaire (1910)",{}], ["Traçante (série G)","en service à partir de 1915, pointe rouge",{tip: "red"}], ["Perforante (série W)","1915, pointe verte",{tip: "green"}], ["Incendiaire B Mk VII (Brock)","approuvée fin 1916, contre les zeppelins",{}], ["Explosive Pomeroy (VII.Y)","1916",{}]], sources: [en('.303 British')] }),
  webley455: cart('.455 Webley', ['webleyMk6'], [11.53, 12.01, 0, 12.14, 13.46, 19.56, 31.24], { rim: 'à bourrelet, étui droit (version courte Mk II)', types: [["Balle ordinaire","",{}]], sources: [en('.455 Webley')] }),
  m792: cart('7,92 × 57 mm Mauser', ['gewehr88', 'gewehr98', 'kar98a', 'g98scope', 'mg08', 'mg0815', 'lmg0815', 'mg14'], [8.22, 9.08, 10.95, 11.94, 11.95, 57, 82], { designed: '1903 (le Gewehr 88 tire la version M/88)', rim: 'sans bourrelet', types: [["Balle S","ordinaire",{}], ["S.m.K. (perforante)","noyau d’acier, 11,85 g, 785 m/s ; gorge rouge",{ring: "red"}], ["S.m.K. L’spur (perforante traçante)","10 g, 810 m/s ; gorge rouge, pointe noire",{ring: "red",tip: "black"}]], sources: [en('7.92×57mm Mauser')] }),
  tuf132: cart('13,2 × 92 mm SR (TuF)', ['tankgewehr'], [13.2, 14.6, 19.1, 20.9, 23.1, 91.3, 132.6], { designed: '1917', load: 'balle pleine de 51,5 g', types: [["Balle ordinaire","",{}]], sources: [en('13.2×92mmSR')] }),
  par765: cart('7,65 × 21 mm Parabellum', ['luger1900'], [7.85, 8.43, 9.6, 9.93, 9.98, 21.59, 29.85], { designed: '1898', rim: 'sans bourrelet', load: 'balle chemisée de 6 g', noShoulder: true, types: [["Balle ordinaire","",{}]], sources: [en('7.65×21mm Parabellum')] }),
  par9: cart('9 × 19 mm Parabellum', ['luger04', 'p08', 'lp08', 'lp08drum', 'lugercarbine', 'c96red9', 'mp18'], [9.01, 9.65, 0, 9.93, 9.96, 19.15, 29.69], { designed: '1901', rim: 'sans bourrelet', types: [["Balle ordinaire","",{}]], sources: [en('9×19mm Parabellum')] }),
  mauser763: cart('7,63 × 25 mm Mauser', ['c96', 'c96carbine', 'm712'], [7.86, 8.46, 9.6, 9.86, 9.98, 25.15, 34.8], { designed: '1896', rim: 'sans bourrelet', load: 'balle chemisée de 5,6 g', types: [["Balle ordinaire","",{}]], sources: [en('7.63×25mm Mauser')] }),
  mannlicher8: cart('8 × 50 mm R Mannlicher', ['m95', 'schw16'], [8.22, 9.03, 12.01, 12.48, 14.11, 50.38, 76.21], { designed: '1890 (M.90)', rim: 'à bourrelet', load: 'balle ronde de 15,8 g (M.90 et M.93)', round: true, types: [["Balle ordinaire","",{}]], sources: [en('8×50mmR Mannlicher')] }),
  steyr9: cart('9 × 23 mm Steyr', ['steyr1912'], [9.03, 9.62, 0, 9.7, 9.7, 23.2, 32.99], { designed: '1911 (début de production)', rim: 'sans bourrelet, étui droit', types: [["Balle ordinaire","",{}]], sources: [en('9×23mm Steyr')] }),
  carcano65: cart('6,5 × 52 mm Carcano', ['carcano', 'revelli'], [6.8, 7.55, 10.94, 11.41, 11.45, 52.5, 76.5], { designed: '1889–1891', rim: 'sans bourrelet', load: 'balle ronde de 10,5 g', round: true, types: [["Balle ordinaire","",{}]], sources: [en('6.5×52mm Carcano')] }),
  swede65: cart('6,5 × 55 mm suédoise', ['kspm14'], [6.71, 7.6, 11.04, 12.2, 12.2, 55, 80], { designed: '1891', rim: 'sans bourrelet', types: [["Balle ordinaire","",{}], ["Traçante m/39","",{}], ["Perforante","",{}]], sources: [en('6.5×55mm Swedish')] }),
  arisaka65: cart('6,5 × 50 mm SR Arisaka', ['arisaka', 'fedorov'], [6.63, 7.37, 10.4, 11.45, 12.08, 51, 76], { designed: '1897', rim: 'à demi-bourrelet', types: [["Balle ordinaire","",{}], ["Perforante type 92","",{}]], sources: [en('6.5×50mmSR Arisaka')] }),
  r762: cart('7,62 × 54 mm R', ['mosin91', 'maxim1910', 'dt'], [7.92, 8.53, 11.61, 12.37, 14.48, 53.72, 77.16], { designed: '1891 (colonel Rogovtsev)', rim: 'à bourrelet', types: [["Balle L","noyau de plomb",{}], ["T-46 (traçante)","pointe verte",{tip: "green"}], ["B-32 (perforante incendiaire)","pointe noire et rouge",{tip: "black",ring: "red"}]], sources: [en('7.62×54mmR')] }),
  nagant762: cart('7,62 × 38 mm R Nagant', ['nagant1895'], [7.82, 7.26, 8.38, 8.94, 9.86, 38.86, 38.86], { designed: '1895 (Léon Nagant)', rim: 'à bourrelet ; la balle est entièrement logée dans l’étui', load: 'balle chemisée de 7 g', types: [["Balle ordinaire","",{}]], sources: [en('7.62×38mmR')] }),
  sf3006: cart('7,62 × 63 mm (.30-06)', ['springfield03', 'm1917', 'bar', 'marlin', 'm1919'], [7.82, 8.65, 11.24, 11.96, 12.04, 63.35, 84.84], { designed: '1906', rim: 'sans bourrelet', types: [["M1906 Ball","ordinaire",{}], ["Perforante M1917","noyau d’acier, pointe souple apparente",{tip: "bag"}], ["Perforante M2 (1939)","pointe noire",{tip: "black"}], ["Incendiaire M1917","pointe noircie, grande cavité dans le nez",{tip: "black",round: true}], ["Incendiaire M1","pointe bleue",{tip: "blue"}]], sources: [en('.30-06 Springfield')] }),
  acp45: cart('.45 ACP', ['m1911'], [11.48, 12.01, 0, 12.09, 12.19, 22.81, 32.39], { designed: '1904 (John Browning)', rim: 'sans bourrelet, étui droit', load: 'balle chemisée de 14,9 g', types: [["Balle chemisée","14,9 g",{}], ["Traçante M26","pointe rouge, employée comme signal",{tip: "red"}]], sources: [en('.45 ACP')] }),
  acp32: cart('.32 ACP (7,65 × 17 mm)', ['fn1910', 'ruby'], [7.94, 8.55, 0, 8.56, 9.09, 17.27, 24.99], { designed: '1899 (John Browning)', rim: 'à demi-bourrelet, étui droit', types: [["Balle ordinaire","",{}]], sources: [en('.32 ACP')] }),
  acp380: cart('.380 ACP (9 mm court)', ['fn1910'], [9.02, 9.47, 0, 9.5, 9.5, 17.27, 24.99], { designed: '1908 (John Browning)', rim: 'sans bourrelet, étui droit', types: [["Balle ordinaire","",{}]], sources: [en('.380 ACP')] }),

  p37: shell('Obus de 37 × 94 mm R', ['sa18', 'trp16', 'hps'], 37, { fixed: true, history: 'Données du 37 mm français ; la cartouche exacte du canon Hotchkiss-PS soviétique n’est pas précisée.', types: [["Explosif modèle 1916","555 g, 30 g d’explosif","he"], ["De rupture modèle 1892","500 g, non coiffé","ap"], ["De rupture modèle 1935","390 g, coiffé avec fausse ogive","apc"], ["Mark II explosif (États-Unis)","0,67 kg, 27 g de TNT","he+yellow"], ["Boîte à mitraille","emportée par le Renault FT","can"]], sources: [['Wikipédia (fr) « Char Renault FT »', 'https://fr.wikipedia.org/wiki/Char_Renault_FT'], ['Wikipédia (fr) « Canon de 37 mm SA 18 »', 'https://fr.wikipedia.org/wiki/Canon_de_37_mm_SA_18'], en("Canon d'Infanterie de 37 modèle 1916 TRP")] }),
  p37vt: shell('Obus de 37/40 Vickers-Terni', ['vt37'], 37, { fixed: true, types: [["Obus","","he"]], sources: [['Wikipedia (it) « Vickers-Terni 37/40 »', 'https://it.wikipedia.org/wiki/Vickers-Terni_37/40']] }),
  p40: shell('Obus de 2 livres « pom-pom » (40 mm)', ['pompom'], 40, { fixed: true, types: [["Explosif","0,9 kg (2 livres)","he"]], sources: [en('QF 2-pounder naval gun')] }),
  p45: shell('Obus de 45 mm (20-K)', ['k20'], 45, { fixed: true, types: [["BR-240","perforant","ap"], ["UBR-243P","sous-calibré perforant","sub"], ["UBZR-243","perforant incendiaire","ap+red"], ["USsh-243","shrapnel","shr"]], sources: [en('45 mm anti-tank gun M1932 (19-K)')] }),
  p57h: shell('Obus de 6 livres, 57 × 307 mm R', ['sixLong', 'sixShort'], 57, { fixed: true, history: 'Données reprises du canon Hotchkiss long ; rien de propre à la version courte de 6 cwt n’a été trouvé.', types: [["Obus commun","projectile de 2,7 kg (6 livres)","he"], ["Obus d’acier","","ap"], ["Shrapnel","","shr"]], sources: [en('QF 6-pounder Hotchkiss')] }),
  p57n: shell('Obus de 57 × 224 mm R', ['nordenfelt57'], 57, { fixed: true, types: [["Obus","cartouche complète de 2,7 kg","he"]], sources: [en('5.7 cm Maxim-Nordenfelt')] }),
  p65: shell('Obus de 65 mm', ['c65'], 65, { fixed: true, types: [["Obus","cartouche complète de 4,3 kg","he"]], sources: [en('Cannone da 65/17 modello 13')] }),
  p75: shell('Obus de 75 mm français', ['c75', 'bs75', 'tr75'], 75, { fixed: true, history: 'Le canon de casemate du Schneider CA1 le tire avec une charge réduite.', types: [["Explosif (mélinite)","5,3 kg, fusée à retard","he"], ["Shrapnel","7,24 kg, 290 balles de plomb, fusée à temps","shr"]], sources: [en('Canon de 75 modèle 1897')] }),
  p76r: shell('Obus de 76,2 mm régimentaire', ['c76'], 76.2, { fixed: true, types: [["OF-350","explosif à fragmentation, 6,2 kg","he"], ["O-350A","à fragmentation","he+steel"], ["BP-350M","à charge creuse","heat"]], sources: [en('76 mm regimental gun M1927')] }),
  p76t: shell('Obus de 76,2 mm de casemate (char Tsar)', ['tsar76'], 76.2, { fixed: true, history: 'Modèle de pièce incertain ; environ 60 obus par canon étaient prévus.', types: [["Obus","","he"]], sources: [['Wikipedia (ru) « Царь-танк »', 'https://ru.wikipedia.org/wiki/%D0%A6%D0%B0%D1%80%D1%8C-%D1%82%D0%B0%D0%BD%D0%BA']] }),
  p77: shell('Obus de 7,7 cm', ['kw77'], 77, { fixed: true, history: '200 obus par pièce étaient prévus sur le K-Wagen.', types: [["Obus","","he"]], sources: [en('K-Wagen')] }),
  p105: shell('Obus de 105 mm court', ['sch105'], 105, { types: [['Explosif', '4 kg d’explosif']], types: [["Explosif","4 kg d’explosif","he"]], charge: 'case?', sources: [en('Char 2C')] }),
  p127: shell('Obus de 60 livres (127 mm)', ['bl60'], 127, { types: [['Shrapnel', '616 à 992 balles selon la marque ; 70 % de la dotation en 1914'], ['Explosif', '27 kg (60 livres) ; 30 % de la dotation en 1914'], ['Chimique', 'employé']], types: [["Shrapnel","616 à 992 balles ; 70 % de la dotation en 1914","shr"], ["Explosif","27 kg (60 livres) ; 30 % de la dotation","he"], ["Chimique","","chem"]], charge: 'bag', sources: [en('BL 60-pounder gun')] }),
  p152: shell('Obus de 6 pouces (152 mm)', ['bl6'], 152.4, { types: [['Explosif', '45 kg (100 livres)'], ['Chimique Mk VIII', '45 kg'], ['Longue portée', '39 kg (86 livres), arrivé en novembre 1918']], types: [["Explosif Mk XVI","45 kg (100 livres)","he"], ["Chimique Mk VIII","45 kg","chem"], ["Longue portée","39 kg (86 livres), novembre 1918","long+blue"]], charge: 'bag', sources: [en('BL 6-inch 26 cwt howitzer')] }),
  p155: shell('Obus de 155 mm allongé modèle 1914', ['ob155'], 155, { types: [['Allongé modèle 1914', '43 kg, à douille métallique']], types: [["Allongé modèle 1914","43 kg","he"]], charge: 'case', sources: [['Wikipédia (fr) « FCM 2C »', 'https://fr.wikipedia.org/wiki/FCM_2C']] }),
  p194: shell('Obus de 194 mm', ['gpf194'], 194, { types: [['Obus', 'environ 81 kg']], types: [["Obus","environ 81 kg","he"]], charge: 'bag?', sources: [en('Canon de 194 GPF')] }),
  p220: shell('Obus de 220 mm', ['ob220'], 220, { types: [["Obus","","he"]], charge: 'bag?', sources: [] }),
  p280: shell('Obus de 280 mm', ['mo280'], 279.4, { types: [["Obus","","he"]], charge: 'bag?', sources: [en('Mortier de 280 modèle 1914 Schneider')] }),

  stokes: shell('Bombe de mortier Stokes de 3 pouces', ['stokes3'], 81, { bomb: 'cyl', history: 'Le premier projectile est un cylindre sans empennage.', types: [["Explosive","4,8 kg (10 livres 11 onces), dont 1 kg d’explosif","cyl"]], sources: [en('Stokes mortar')] }),
  lemw76: shell('Bombe de 7,58 cm (leichter Minenwerfer)', ['lemw'], 75.8, { bomb: 'rayed', types: [["Lacrymogène","chloroformiate de chlorométhyle","rayed"]], sources: [en('7.58 cm Minenwerfer')] }),
  crap58: shell('Torpille de 58 mm (crapouillot)', ['crapouillot'], 58, { bomb: 'fins', history: 'La queue entre dans le tube de 58 mm ; le corps, plus gros, reste à l’extérieur.', types: [["Torpille","","fins"]], sources: [en('Mortier de 58 mm type 2')] })
};
export const ammoOf = arm => Object.keys(AMMO).filter(id => AMMO[id].arms.includes(arm));

// Modèles 3D : mêmes pièces que les armes (ARMS3D), pointe à gauche ; unité libre, la vue met à l’échelle.
// Chaque modèle montre la munition complète et, dessous, la douille seule retournée : on voit sa capsule d’amorçage.
const cone = (x0, x1, r0, r1, m, y = 0) => ['c', x0, x1, [r0, r1], y, 0, m];
// Bouche d’une douille : tube creux sur [x0, x1], fond sombre au bout
const mouthOf = (x0, x1, r0, r1, y = 0) => [['h', x0, x1, [r0, r1], y, 0, 'brass'], cone(x0 + (x1 - x0) * .02, x0 + (x1 - x0) * .08, r0 * .79, r0 * .79, 'black', y)];
const ogive = (x0, x1, R, m, n = 6, e = .5) => Array.from({ length: n }, (_, i) => cone(x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n, Math.max(R * .12, R * (i / n) ** e), R * ((i + 1) / n) ** e, m));
// Repères quand aucune couleur n’est connue : jaune explosive, rouge traçante, noir perforante (anneau rouge si traçante), bleu incendiaire
const marks = name => /explosive/i.test(name) ? { tip: 'yellow' } : /traçante perforante|perforante traçante/i.test(name) ? { tip: 'black', ring: 'red' }
  : /traçante/i.test(name) ? { tip: 'red' } : /perforante/i.test(name) ? { tip: 'black' } : /incendiaire/i.test(name) ? { tip: 'blue' } : {};
function cartridge({ d, n, s, b, r, c, l }, { round, tip, ring, body: jacket }) {
  const R = d / 2, mouth = l - c, neck = s ? mouth + d : mouth, body = s ? neck + (s - n) * 1.2 : mouth, end = l - 1.5, rim = r / 2;
  const bullet = mouth > .5 ? ogive(0, mouth, R, 'steel', 6, round ? .22 : .5) : [cone(0, 1, n / 2 - .6, n / 2 - .6, 'dark')];   // balle noyée (Nagant)
  if (jacket) bullet.forEach(p => p[6] = jacket);
  if (tip && mouth > .5) bullet.slice(0, 2).forEach(p => p[6] = tip);
  const groove = Math.min(r, b) * .42;
  // open : douille vide, la bouche est creuse
  const deep = s ? neck : mouth + (end - 2.6 - mouth) * .4, mid = s ? n / 2 : n / 2 + (b - n) / 2 * .4;
  const casing = (y, open) => [
    ...(open ? mouthOf(mouth, deep, n / 2, mid, y) : [cone(mouth, deep, n / 2, mid, 'brass', y)]),
    ...(s ? [cone(neck, body, n / 2, s / 2, 'brass', y), cone(body, end - 2.6, s / 2, b / 2, 'brass', y)] : [cone(deep, end - 2.6, mid, b / 2, 'brass', y)]),
    cone(end - 2.6, end, groove, groove, 'brass', y),   // gorge d’extraction
    cone(end, l, rim, rim, 'brass', y)];
  // deux douilles vides : bouche vers l’avant, puis culot vers l’avant avec sa capsule
  const y = -r * 3, x = mouth + 1, flip = casing(y, true).map(([k, x0, x1, [r0, r1], yy, z, m]) => [k, x + l - x1, x + l - x0, [r1, r0], yy, z, m]);
  return [...bullet, ...(ring ? [cone(mouth - d * .12, mouth + d * .18, n / 2 * 1.06, n / 2 * 1.06, ring)] : []), ...casing(0),
    ...casing(-r * 1.5, true),
    ...flip, cone(x - .5, x, rim * .42, rim * .42, 'steel', y), cone(x - .9, x - .5, rim * .14, rim * .14, 'black', y)];
}
// Ogive tronquée : part exactement du rayon de la fusée (r0) pour s’y raccorder sans creux ni rebord
const nose = (x0, x1, r0, R, m, n = 6) => Array.from({ length: n }, (_, i) => cone(x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n, r0 + (R - r0) * Math.sin(i / n * Math.PI / 2), r0 + (R - r0) * Math.sin((i + 1) / n * Math.PI / 2), m));
// Projectile d’une pièce selon son type ; renvoie ses pièces et sa longueur
function projectile(type, d) {
  const R = d / 2, h = 3.6 * d;
  const tail = (m, from, ring) => [cone(from, h - .5 * d, R, R, m), ...(ring ? [cone(h - 1.3 * d, h - 1.05 * d, R * 1.02, R * 1.02, ring)] : []), cone(h - .5 * d, h - .32 * d, R * 1.06, R * 1.06, 'brass'), cone(h - .32 * d, h, R, R * .92, m)];
  const fuse = [cone(0, .4 * d, .07 * d, .21 * d, 'brass')];
  if (type === 'ap') return [[...ogive(0, 1.6 * d, R, 'black', 6, .8), ...tail('black', 1.6 * d)], h];
  if (type === 'apc') return [[...ogive(0, .9 * d, .8 * R, 'steel', 4, .9), cone(.9 * d, 1.05 * d, .84 * R, .84 * R, 'brass'), cone(1.05 * d, 1.6 * d, .84 * R, R, 'dark'), ...tail('black', 1.6 * d)], h];
  if (type === 'sub') return [[...ogive(0, 1.2 * d, R * .9, 'steel', 5), cone(1.2 * d, 1.45 * d, R, R, 'brass'), cone(1.45 * d, 1.9 * d, R, R * .55, 'dark'), cone(1.9 * d, 2.6 * d, R * .55, R * .55, 'dark'), cone(2.6 * d, 3 * d, R * .55, R, 'dark'), cone(3 * d, h, R, R, 'dark')], h];
  if (type === 'can') return [[cone(0, .12 * d, R * .9, R * .9, 'brass'), cone(.12 * d, h - 1.2 * d, R * .97, R * .97, 'steel')], h - 1.2 * d];
  if (type === 'shr') return [[cone(0, .7 * d, .08 * d, .3 * d, 'brass'), ...nose(.7 * d, 1.7 * d, .3 * d, R, 'steel'), ...tail('steel', 1.7 * d, 'red')], h];
  if (type === 'heat') return [[cone(0, .25 * d, .14 * d, .14 * d, 'brass'), cone(.25 * d, .9 * d, .1 * d, .1 * d, 'steel'), cone(.9 * d, 1.1 * d, .7 * R, R, 'olive'), ...tail('olive', 1.1 * d, 'red')], h];
  const m = type === 'chem' ? 'dark' : 'olive', parts = [...fuse, ...nose(.4 * d, 1.7 * d, .21 * d, R, m), ...tail(m, 1.7 * d, type === 'chem' ? 'yellow' : '')];
  if (type === 'long') parts[parts.length - 1] = cone(h - .32 * d, h + .3 * d, R, R * .65, m);
  return [parts, type === 'long' ? h + .3 * d : h];
}
function shellParts({ d, case: fixed }, type, band, charge) {
  charge ??= fixed ? 'fixed' : '';
  const R = d / 2;
  if (type === 'cyl') return [cone(0, .3 * d, .25 * d, .25 * d, 'brass'), cone(.3 * d, 2.8 * d, R * .97, R * .97, 'dark'), cone(2.8 * d, 3.1 * d, R * .6, R * .6, 'steel'), cone(3.1 * d, 3.5 * d, R * .3, R * .3, 'brass')];
  if (type === 'rayed') return [cone(0, .25 * d, .2 * d, .25 * d, 'brass'), ...nose(.25 * d, 1.1 * d, .25 * d, R, 'dark'), cone(1.1 * d, 2 * d, R, R, 'dark'), cone(2 * d, 2.15 * d, R * 1.04, R * 1.04, 'brass'), cone(2.15 * d, 2.5 * d, R * .85, R * .85, 'dark')];
  if (type === 'fins') return [...ogive(0, 1.4 * d, 1.3 * d, 'dark'), cone(1.4 * d, 2.8 * d, 1.3 * d, .4 * d, 'dark'), cone(2.8 * d, 5.5 * d, R * .9, R * .9, 'steel'),
    ...[1, -1].map(k => ['p', [[2.6 * d, 0], [4 * d, k * 1.25 * d], [4.4 * d, k * 1.25 * d], [4.4 * d, 0]], .04 * d, 0, 'steel'])];
  const [head, h] = projectile(type, d), y = -1.8 * d;
  if (band) head.push(cone(h - 1.5 * d, h - 1.25 * d, R * 1.04, R * 1.04, band));   // bande qui distingue deux obus de même forme
  // douille seule : culot vers l’avant, avec sa capsule
  const casing = (x, len) => [...mouthOf(x, x + len * .5, R * 1.03, R * 1.06, y), cone(x + len * .5, x + len - .15 * d, R * 1.06, R * 1.1, 'brass', y), cone(x + len - .15 * d, x + len, R * 1.22, R * 1.22, 'brass', y),   // bouche vers l’avant
    ...[cone(x - .1 * d, x, R * .34, R * .34, 'steel', y - 1.5 * d), cone(x - .16 * d, x - .1 * d, R * .12, R * .12, 'black', y - 1.5 * d),
      cone(x, x + .15 * d, R * 1.22, R * 1.22, 'brass', y - 1.5 * d), cone(x + .15 * d, x + len, R * 1.1, R * 1.03, 'brass', y - 1.5 * d)]];   // culot vers l’avant
  if (charge === 'fixed') return [...head, cone(h - .32 * d, h + 2.6 * d, R * 1.03, R * 1.1, 'brass'), cone(h + 2.6 * d, h + 2.75 * d, R * 1.22, R * 1.22, 'brass'), ...casing(h - .32 * d, 3 * d)];
  if (charge.startsWith('case')) return [...head, ...casing(h - 1.6 * d, 1.6 * d)];
  if (charge.startsWith('bag')) { const x = h - 2 * d; return [...head, cone(x, x + 2 * d, R * .9, R * .9, 'bag', y), ...[.35, 1.55].map(k => cone(x + k * d, x + (k + .12) * d, R * .94, R * .94, 'red', y))]; }
  return head;
}
// ammo-<famille> : le premier type ; ammo-<famille>-<rang> : chaque type
for (const [id, a] of Object.entries(AMMO)) a.types.forEach(([name, , look], i) => {
  const parts = a.dims ? cartridge(a.dims, { round: a.round, ...(look.tip || look.ring ? {} : marks(name)), ...look }) : shellParts(a.shell, look.split('+')[0], look.split('+')[1], a.charge);
  ARMS3D[`ammo-${id}-${i}`] = parts;
  if (!i) ARMS3D['ammo-' + id] = parts;
});
