// Icônes des types et des générations, pour les boutons de filtre (le nom reste au survol). Dessin dans un cadre 30 × 20, avant à gauche.
const path = d => `<path d="${d}"/>`;
const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
const stroke = (d, w = 1.6) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Char : chenille, caisse, tourelle, canon ; les points disent la classe de poids
const tank = pips => path('M3 15q0-3 4-3h17q4 0 4 3t-4 3H7q-4 0-4-3zM8 11l2-3h13l2 3zM13 7V5h7v2zM4 5h9v1.5H4z')
  + Array.from({ length: pips }, (_, i) => `<circle cx="${28 - i * 3}" cy="2" r="1.2"/>`).join('');

// Soldat debout, face à gauche : corps, jambes ; la tête et la coiffure changent selon le rôle
const man = head => head + path('M11.500 11.500h7l1.200 6h-9.400zM12 17.500h2.600V20H12zM15.400 17.500H18V20h-2.600z');
const ICONS = {
  'Char léger': tank(1),
  'Char moyen': tank(2),
  'Char lourd': tank(3),
  'Char super-lourd': tank(4),
  'Char radio': path('M3 15q0-3 4-3h17q4 0 4 3t-4 3H7q-4 0-4-3zM8 11l2-3h13l2 3z') + stroke('M21 8V2') + stroke('M17 1q-2 2 0 4M25 1q2 2 0 4', 1.2),
  'Automitrailleuse': path('M2 14v-3l7-1 3-3h14l2 3v4zM15 7V4h8v3zM8 4.5h7V6H8z') + wheel(8, 15, 3) + wheel(23, 15, 3),
  'Canon automoteur': path('M3 15q0-3 4-3h17q4 0 4 3t-4 3H7q-4 0-4-3zM15 11l1-3h7l2 3z') + stroke('M20 9L5 2', 2.6),
  'Semi-chenillé': path('M3 12v-3h7l3-4h14v7zM12 13h13q3 0 3 2.5T25 18H12q-3 0-3-2.5t3-2.5z') + wheel(5, 15, 2.6),
  'Transporteur': path('M3 15q0-3 4-3h17q4 0 4 3t-4 3H7q-4 0-4-3zM5 11V7h5v4zM11 11V3h16v8z'),
  // un plan : feuille au coin replié, un char coté dessus
  'Projet': stroke('M3 2h19l5 5v11H3zM22 2v5h5', 1.4) + stroke('M10 8q0-3 4-3t4 3q0 2-4 3v2M14 15.500v.500', 1.4),
  'Prototype': stroke('M3 2h19l5 5v11H3zM22 2v5h5', 1.4) + stroke('M7 14h15M9 11h11l-2-2h-7zM14 9V7h4v2M9 8H6M7 16.500h15M7 15.500v2M22 15.500v2', 1),
  'Canon': stroke('M13 11L3 5', 3) + path('M12 9l8 2 8 6h-3l-9-4z') + wheel(15, 13, 4.5),
  'Pistolet': path('M3 6h21v5H3zM15 11h7l3 12h-7z') + stroke('M10 11v4h5'),
  // Fusil à verrou : long canon, crosse, levier à boule ; mortier : tube dressé, bipied, plaque d'appui
  'Fusil': path('M1 8h13v1.300H1zM13 8h8v3h-8zM21 8.500l8 3v4l-9-4.500z') + stroke('M17 8l2-3') + '<circle cx="19.300" cy="4.600" r="1.400"/>',
  'Mortier': stroke('M9 3l10 13', 4) + stroke('M12.500 7.500L5 18M12.500 7.500l1 10.500', 1.400) + path('M15 17h10v2H15z'),
  // Balle : deux cartouches debout ; obus : un seul, avec sa ceinture et sa douille
  'Balle': path('M6 19V9q0-5 3.500-8 3.500 3 3.500 8v10zM17 19V9q0-5 3.500-8 3.500 3 3.500 8v10z'),
  'Obus': path('M10.500 10q0-6 4.500-9 4.500 3 4.500 9v1.500h-9zM10 12.500h10V14H10zM10.500 14.800h9V19h-9z'),
  'Arme automatique': path('M9 7h16v4H9zM2 8h7v2H2zM24 7h6l1 8h-5zM15 11h4l1 8h-4z'),
  'Mitrailleuse': path('M11 6h13v5H11zM3 7.500h8V9H3zM24 7h4v6h-2l-2-3z') + stroke('M17 11l-6 7M18 11l6 7M18 11v7'),
  // Infanterie : la coiffure dit le rôle
  'Tankiste': man('<circle cx="15" cy="8" r="3.300"/>' + stroke('M11.700 7.500h6.600', 1.100).replace('currentColor', 'var(--btn, #fff)') + '<circle cx="13.400" cy="7.700" r="1.100" fill="var(--btn, #fff)"/><circle cx="16.600" cy="7.700" r="1.100" fill="var(--btn, #fff)"/>') + stroke('M5 14l3-1.500', 1.600),
  'Fantassin': man(path('M10.500 6q0-4.500 4.500-4.500T19.500 6zM9.500 6h11v1.200h-11z') + '<circle cx="15" cy="9" r="2.200"/>') + stroke('M3 15l22-7', 1.700),
  'Aviateur': man('<circle cx="15" cy="8" r="3"/>' + path('M18 10.500q5 .5 9-2.500-2 5.500-9 6z')) + stroke('M12.400 6.800h5.200', 1.300).replace('currentColor', 'var(--btn, #fff)'),
  'Officier': man(path('M11.500 6.500V3.500h7v3zM9.500 6.500h11v1.300h-11z') + '<circle cx="15" cy="9.500" r="2.100"/>') + stroke('M21 11l4 8', 1.500) + path('M12.500 12.500l2 1.500h1.500l2-1.500'),
  // Armes : fusil, puis pièce d'artillerie à tube haut, bouclier et flèche
  // Avion : triplan vu de côté, hélice à gauche
  'Avion de chasse': stroke('M2.500 3v14', 1.400) + path('M4.500 8h9l13 1.500-.5 2-13 .5h-8.500zM7 2h10v1.600H7zM8 5.500h9v1.500H8zM8 13h9v1.500H8zM24.500 4.500L27 9.500h-2.500z') + stroke('M10 3.500v10.500M15.500 3.500v10.500M9 14l1.500 3', 1) + wheel(11, 17.400, 2),
  'Bombe': path('M4 10q4-5 11-5t9 5q-2 5-9 5t-11-5zM22 10l6-5v10z'),
  'Bombardier': path('M2 9h24v3H2zM11 2h4v17h-4zM24 6h3v9h-3z'),
  'Arme': path('M2 8.500h18v1.600H2zM20 8h4.500l3.500 5.500h-3L22.500 11H20zM9 10l-1 5.500h2l1-5.500z'),
  'Artillerie': stroke('M4 3l12 8', 3.300) + wheel(18, 14.500, 4.200) + path('M20 15l8 4h-3.500l-6-2.200zM14.500 9h2v7h-2z'),
  // Conception : feuille cochée, image, feuille barrée, feuille datée, appareil photo, caisse ouverte (tirets : estimé)
  "Modélisé avec plan": stroke("M17 9V2H5v16h9") + stroke("M8 6h6M8 10h4") + stroke("M16 14l3 3 7-8", 2.400),
  "Reconstruction image": stroke("M4 3h22v14H4z") + path("M6 15l6-7 4 5 3-3 5 5z") + '<circle cx="20" cy="7" r="1.800"/>',
  "Sans plan": stroke("M8 2h14v16H8z") + stroke("M4 18L26 2", 2.200),
  "Plan historique": stroke("M14 17H3V3h13v3") + stroke("M6 7h6M6 11h5") + wheel(21, 12.500, 6) + stroke("M21 9.500v3l2.500 1.500", 1.400),
  "Photo historique": stroke("M3 6h5l2-3h9l2 3h6v12H3z") + wheel(14.500, 11.500, 3.600),
  "Intérieur": stroke("M3 3h24v14H3z") + path("M6 9h6v6H6zM15 12h9v3h-9zM17 6h5v4h-5z"),
  "Intérieur estimé": stroke("M3 3h24v14H3z").replace("/>", ' stroke-dasharray="3 3"/>') + stroke("M12.500 8q0-2 2.500-2t2.500 2-2.500 3v1") + '<circle cx="15" cy="14.500" r="1.200"/>',
  // trois cartes empilées
  'Grouper par famille': stroke('M11 7h16v12H11zM8 16V4h16M5 13V1h16'),
  // Générations : la silhouette de char typique de chacune (avant à gauche)
  // losange à chenilles enveloppantes et sponson
  '1re Guerre mondiale': stroke('M1.500 8L9 3.500h13l6.500 7.500-3 6.500H10z', 2) + path('M11 8h7v5h-7zM6 9.500h5V11H6z'),
  // caisse basse, tourelle principale et petite tourelle
  'Entre-deux-guerres': path('M3 16q0-2.500 3-2.500h19q3 0 3 2.500t-3 2.500H6q-3 0-3-2.500zM4 12.500V10h23v2.500zM6 9V6.500h5V9zM15 9V3.500h8V9zM1 7h5v1H1zM9 4.500h6V6H9z'),
  // caisse haute et anguleuse, tourelle massive, long canon à frein de bouche
  '2de Guerre mondiale': path('M2 15q0-2.500 3-2.500h21q3 0 3 2.500t-3 3H5q-3 0-3-3zM3 11.500V8h24v3.500zM13 7V2h12v5zM2 3.500h11V5H2zM0 2.800h3v3H0z'),
  // glacis très incliné, tourelle en dôme, canon à évacuateur
  'Guerre froide': path('M2 15.500q0-2 3-2h21q3 0 3 2t-3 2.500H5q-3 0-3-2.500zM2 12.500L10 10h18v2.500zM12 9q1-5 7-5t7 5zM0 6.500h13V8H0zM5 5.800h4v3H5z'),
  // facettes, tourelle en coin, jupes et mât de visée
  'Moderne': path('M2 13h27v3.500L26 18H6l-4-3zM2 12l7-3h20v3zM8 8.500L15 4.500h13l-2 4zM0 6h11v1.400H0zM20 4.500V1h4v3.500zM26.500 4.500V0h1v4.500z')
};

// Rien pour un type sans dessin : le bouton garde alors son nom
export const typeIcon = type => ICONS[type] && `<svg class="icon" viewBox="0 0 30 20" fill="currentColor" aria-hidden="true">${ICONS[type]}</svg>`;

// Ordre des boutons : celui des icônes (les chars du plus léger au plus lourd)
export const typeRank = type => Object.keys(ICONS).indexOf(type);

// Types regroupés dans la rangée de filtres : les chars (par défaut), l’infanterie, les armes personnelles, les pièces (servies ou montées)
const GROUPS = [['Véhicules', null], ['Infanterie', ['Tankiste', 'Fantassin', 'Aviateur', 'Officier']], ['Aérien', ['Avion de chasse', 'Bombardier']], ['Armes personnelles', ['Arme', 'Pistolet', 'Fusil', 'Arme automatique']], ['Pièces', ['Artillerie', 'Canon', 'Mortier', 'Mitrailleuse']], ['Munitions', ['Balle', 'Obus', 'Bombe']]];
export const typeGroups = types => GROUPS.map(([name, members]) => [name, (members ? types.filter(t => members.includes(t)).sort((a, b) => members.indexOf(a) - members.indexOf(b))
  : types.filter(t => !GROUPS.some(([, m]) => m?.includes(t))).sort((a, b) => typeRank(a) - typeRank(b)))]).filter(([, list]) => list.length);
