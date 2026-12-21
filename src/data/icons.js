// Icônes des types et des générations, pour les boutons de filtre (le nom reste au survol). Dessin dans un cadre 30 × 20, avant à gauche.
const path = d => `<path d="${d}"/>`;
const wheel = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="currentColor" stroke-width="1.8"/>`;
const stroke = (d, w = 1.6) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// Char : chenille, caisse, tourelle, canon ; les points disent la classe de poids
const tank = pips => path('M3 15q0-3 4-3h17q4 0 4 3t-4 3H7q-4 0-4-3zM8 11l2-3h13l2 3zM13 7V5h7v2zM4 5h9v1.5H4z')
  + Array.from({ length: pips }, (_, i) => `<circle cx="${28 - i * 3}" cy="2" r="1.2"/>`).join('');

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
  'Prototype': stroke('M3 2h19l5 5v11H3zM22 2v5h5', 1.4) + stroke('M7 14h15M9 11h11l-2-2h-7zM14 9V7h4v2M9 8H6M7 16.500h15M7 15.500v2M22 15.500v2', 1),
  'Canon': stroke('M13 11L3 5', 3) + path('M12 9l8 2 8 6h-3l-9-4z') + wheel(15, 13, 4.5),
  'Mitrailleuse': path('M11 6h13v5H11zM3 7.500h8V9H3zM24 7h4v6h-2l-2-3z') + stroke('M17 11l-6 7M18 11l6 7M18 11v7'),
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
