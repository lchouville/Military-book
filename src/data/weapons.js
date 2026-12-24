// Fiches d'armement (valeurs lues dans les sources citées ; un champ absent n'y a pas été trouvé).
// « year » : conception ou mise en service, sert au filtre par période.
// designed / produced / served / users : conception, production, service, pays (mode d'acquisition seulement s'il est sourcé).
// et armes portées par chaque version.
const en = page => ['Wikipédia (en)', 'https://en.wikipedia.org/wiki/' + encodeURI(page.replaceAll(' ', '_'))];

export const WEAPONS = {
  sixLong: { family: 'Canon de 6 livres Hotchkiss', name: 'Canon de 6 livres Hotchkiss (long)', kind: 'canon', year: 1883, designed: '1883', produced: 'à partir de 1884', served: '1885–1990', users: 'Royaume-Uni, France, Italie, Espagne, Portugal, Grèce, Danemark, Islande, Finlande, Russie, Japon, Chine, Thaïlande, États-Unis, Mexique, Cuba, Argentine, Brésil, Chili, Pérou, Uruguay, Venezuela', nation: 'Royaume-Uni', calibre: '57 mm', mass: '372 à 385 kg (tube et culasse)', length: '2,5 m', barrel: '40 calibres (2,26 m)', velocity: '554 m/s', rate: '25 coups/min', range: '3 660 m',
    history: 'Canon naval introduit en 1885, devenu l’un des premiers canons de char sur les mâles des Mark I à III. Trop long, son tube risquait de heurter le sol : il est remplacé en 1917 par une version courte.',
    sources: [en('QF 6-pounder Hotchkiss')] },
  sixShort: { family: 'Canon de 6 livres Hotchkiss', name: 'Canon de 6 livres 6 cwt (court)', kind: 'canon', year: 1917, served: '1917–1944', users: 'Royaume-Uni', nation: 'Royaume-Uni', calibre: '57 mm', length: '1,52 m', barrel: '23 calibres (1,32 m)', velocity: '411 m/s', range: '6 675 m',
    history: 'Version raccourcie du 6 livres naval, mise au point pour les sponsons à partir du Mark IV (janvier 1917).',
    sources: [en('QF 6-pounder 6 cwt Hotchkiss')] },
  vickers: { name: 'Mitrailleuse Vickers', kind: 'mg', year: 1912, designed: '1912', served: '1912–1968', users: 'Royaume-Uni et son empire, France (commande de 2 000 en 1914), Italie (commande), États-Unis (12 125 reçues en France), Russie, Pays-Bas (achat en 1918), Portugal (production locale), Roumanie, Belgique, Pologne, Grèce, Finlande (dont livraisons britanniques), Lettonie, URSS (capture sur la Lettonie, 1940), Allemagne (capture, 1918), République espagnole (fournies par l’URSS, la Bolivie et le Paraguay), Éthiopie (achat), Paraguay (dont captures sur la Bolivie), Bolivie, Chine, Turquie et d’autres', nation: 'Royaume-Uni', calibre: '.303 (7,7 mm)', mass: '15 à 23 kg (ensemble complet)', length: '1,12 m', barrel: '71 cm', velocity: '744 à 770 m/s selon la munition', rate: '450 à 500 coups/min', range: '2 000 m pratique, 4 115 m au maximum (tir indirect)', feed: 'bandes de 250 cartouches', cooling: 'eau',
    history: 'Mitrailleuse à refroidissement par eau en service dans l’armée britannique d’avant la Première Guerre mondiale aux années 1960, aussi montée sur des chars.',
    sources: [en('Vickers machine gun')] },
  // Arme d'origine, montée sur aucun véhicule du catalogue : sert de tête de famille
  hotchkiss1909: { family: 'Hotchkiss M1909', name: 'Mitrailleuse légère Hotchkiss M1909 (à crosse)', kind: 'mg', year: 1901, designed: '1901', produced: '1909–1918 (Saint-Denis, Lyon, Coventry)', served: '1909–1945', nation: 'France', cooling: 'air', feed: 'bandes rigides de 30 ou bandes souples',
    history: 'Mitrailleuse légère à crosse de bois. Pour leurs chars, les Britanniques en tirent la Mk I*, à poignée-pistolet au lieu de la crosse.',
    sources: [en('Hotchkiss M1909 Benét–Mercié machine gun')] },
  hotchkiss303: { family: 'Hotchkiss M1909', name: 'Mitrailleuse Hotchkiss Mk I* (.303)', kind: 'mg', year: 1901, designed: '1901', produced: '1909–1918 (Saint-Denis, Lyon, Coventry)', served: '1909–1945', users: 'France, Royaume-Uni, Australie, Nouvelle-Zélande, Inde britannique, Irlande, Belgique, Italie, Espagne, Grèce, Suède, Russie, Empire ottoman, Perse, Chine, États-Unis, Mexique, Brésil', nation: 'Royaume-Uni', calibre: '.303 (7,7 mm)', mass: '12 kg', length: '1,23 m', barrel: '64 cm', rate: '400 à 600 coups/min', range: '3 800 m au maximum', feed: 'bandes rigides de 30 ou bandes souples', cooling: 'air',
    history: 'Mitrailleuse légère française M1909. La variante Mk I*, à poignée-pistolet au lieu de la crosse, est largement utilisée dans les chars britanniques.',
    sources: [en('Hotchkiss M1909 Benét–Mercié machine gun')] },
  lewis: { name: 'Mitrailleuse Lewis', kind: 'mg', year: 1911, designed: '1911', produced: '1913–1942', served: '1914–1953', users: 'Royaume-Uni et son empire, Belgique, France, Italie, Pays-Bas, Norvège, Portugal, Pologne, Roumanie, Russie puis URSS, Japon (production locale), États-Unis, Finlande (capture sur la Russie), Allemagne (plus de 10 000 capturées en 14-18, d’autres en 1940), Chine (achat), Irlande, Estonie, Lettonie, Lituanie, Tchécoslovaquie, Mexique, Israël et d’autres', nation: 'Royaume-Uni', calibre: '.303 (7,7 mm)', mass: '12,7 kg', length: '1,28 m', barrel: '67 cm', velocity: '744 m/s', rate: '500 à 600 coups/min', range: '805 m pratique, 3 200 m au maximum', feed: 'chargeur tambour de 47 ou 97 cartouches', cooling: 'air, sous un large manchon',
    history: 'Retenue sur le Mark IV pour ses chargeurs compacts. La ventilation du char inversait le flux d’air dans son manchon et renvoyait chaleur et fumées au visage du tireur ; la Hotchkiss l’a ensuite remplacée.',
    sources: [en('Lewis gun')] },
  hotchkiss8: { family: 'Hotchkiss modèle 1914', name: 'Mitrailleuse Hotchkiss modèle 1914', kind: 'mg', year: 1914, designed: '1914 (famille Hotchkiss : 1897)', produced: '1914–1920', served: '1914 – années 1960', users: 'France, Belgique, Italie, Espagne, Portugal, Grèce, Pologne, Roumanie, Tchécoslovaquie, Yougoslavie, Finlande, Norvège, Suède, Turquie, URSS, États-Unis, Japon, Chine, Éthiopie, Allemagne (capture), Mexique, Brésil, Chili, Pérou, Uruguay, Venezuela, Salvador', nation: 'France', calibre: '8 mm Lebel', mass: '23,6 kg', length: '1,27 m', barrel: '77 cm', velocity: '724 m/s', rate: '450 à 600 coups/min', range: '3 800 m au maximum', feed: 'bandes rigides de 24 ou 30 cartouches, bande articulée de 249 (250 à partir de 1917)', cooling: 'air, ailettes sur le canon',
    history: 'Mitrailleuse standard de l’armée française dans la seconde moitié de la Grande Guerre, montée sur les chars et automitrailleuses français de l’époque.',
    sources: [en('Hotchkiss Mle 1914 machine gun')] },
  hotchkiss8T: { family: 'Hotchkiss modèle 1914', name: 'Hotchkiss modèle 1914 de char (bande de 250)', kind: 'mg', year: 1917, designed: '1917 (bande articulée)', users: 'France', nation: 'France', calibre: '8 mm Lebel', barrel: '77 cm', feed: 'bande articulée de 250 cartouches', cooling: 'air, ailettes sur le canon',
    history: 'La bande rigide de 24 cartouches était trop petite pour un tireur seul à l’intérieur d’un char. Une bande articulée de 250 cartouches, adoptée en 1917, équipe les chars français de l’époque.',
    sources: [en('Hotchkiss Mle 1914 machine gun')] },
  sa18: { name: 'Canon de 37 mm SA 18 Puteaux', kind: 'canon', year: 1917, designed: '1917 (1918 selon Wikipédia en français)', served: '1917 – années 1980', users: 'France, Pologne', nation: 'France', calibre: '37 mm', mass: '88 à 110 kg', length: '0,88 m', barrel: '21 calibres (0,78 m)', velocity: '367 à 600 m/s', rate: '10 coups/min (15 au maximum)', range: '400 m pratique, 2 500 m maximum',
    history: 'Canon à culasse semi-automatique, dérivé du SA 16. Armement des chars légers et automitrailleuses français, dont le Renault FT.',
    sources: [en('Puteaux SA 18'), ['Wikipédia (fr)', 'https://fr.wikipedia.org/wiki/Canon_de_37_mm_SA_18']] },
  fm2429: { family: 'FM 24/29 et Reibel MAC 31', name: 'Fusil-mitrailleur FM 24/29', kind: 'mg', year: 1924, designed: '1920–1924', produced: '1925 – années 1960', served: '1925 – années 1960 (gendarmerie jusqu’en 2006)', users: 'France, Finlande (livraison), Allemagne (capture), Pologne, Liban', nation: 'France', calibre: '7,5 × 54 mm', mass: '8,9 kg', length: '1,08 m', barrel: '50 cm', velocity: '830 m/s', rate: '450 coups/min', feed: 'chargeur de 25 cartouches par le dessus', range: '1 250 m pratique',
    history: 'Fusil-mitrailleur de la manufacture de Châtellerault, étudié sous la direction du lieutenant-colonel Reibel pour remplacer le Chauchat. Il connaît le feu au Rif en 1926 et passe à la cartouche de 7,5 × 54 mm en 1929.',
    sources: [en('FM 24/29 light machine gun')] },
  h132: { name: 'Mitrailleuse Hotchkiss de 13,2 mm modèle 1929', kind: 'mg', year: 1929, designed: '1929 (projet commencé en 1922)', users: 'France, Belgique, Pologne, Grèce, Roumanie, Espagne, Yougoslavie, Allemagne (capture)', nation: 'France', calibre: '13,2 mm', mass: '37,5 kg', length: '1,67 m', barrel: '1 m', velocity: '800 m/s', rate: '450 coups/min', feed: 'chargeur courbe de 30 cartouches ou bande rigide de 15', range: '7 200 m au maximum',
    history: 'Version agrandie de la mitrailleuse Hotchkiss à emprunt de gaz. Surtout employée contre les avions et sur les navires, elle arme aussi des blindés de la cavalerie française ; l’Italie et le Japon la produisent sous licence.',
    sources: [en('Hotchkiss 13.2 mm machine gun')] },
  bl6: { name: 'Obusier BL de 6 pouces 26 cwt', kind: 'canon', year: 1915, designed: '1915', produced: 'à partir de 1915 (3 633 pièces)', served: '1915–1945', users: 'Royaume-Uni, Australie, Canada, Nouvelle-Zélande, Afrique du Sud (don), Belgique, Pays-Bas, Italie, Portugal, Grèce, Estonie, Russie, URSS, Allemagne (capture, 1940)', nation: 'Royaume-Uni', calibre: '152,4 mm', mass: '3 693 kg', barrel: '2,21 m', velocity: '430 m/s au maximum', rate: '2 coups/min', range: '8 700 à 10 400 m',
    history: 'Étudié à partir de janvier 1915 pour remplacer des obusiers de 6 pouces surclassés par l’artillerie allemande. C’est l’une des pièces les plus importantes de l’Empire britannique pendant la Grande Guerre.',
    sources: [en('BL 6-inch 26 cwt howitzer')] },
  bl60: { name: 'Canon BL de 60 livres', kind: 'canon', year: 1904, designed: '1903–1905', produced: '1 773 canons pendant la guerre', served: '1905–1944', users: 'Royaume-Uni et son empire, États-Unis (achat, 1919), Russie, URSS', nation: 'Royaume-Uni', calibre: '127 mm', mass: '4,4 à 4,7 t (Mk I)', barrel: '4,3 m (Mk I)', velocity: '630 m/s (Mk I)', range: '9 400 à 11 200 m (Mk I)',
    history: 'Canon de campagne lourd conçu pour la traction hippomobile comme mécanique. Il sert sur tous les grands théâtres de la Grande Guerre et reste en ligne jusqu’au début de la Seconde.',
    sources: [en('BL 60-pounder gun')] },
  mac31: { family: 'FM 24/29 et Reibel MAC 31', name: 'Mitrailleuse Reibel MAC 31', kind: 'mg', year: 1931, designed: '1931 (dérivée du FM 24/29)', users: 'France, Allemagne (capture), Bulgarie, Croatie, Hongrie, Israël, Italie, Liban, Chine, Tchad', nation: 'France', calibre: '7,5 mm', mass: '11,8 kg', length: '1,03 m', barrel: '60 cm', velocity: '830 m/s (balle C)', feed: 'chargeur tambour latéral de 150 cartouches', cooling: 'air, canon très épais', rate: '450 coups/min',
    history: 'Mitrailleuse de char et de fortification dérivée du fusil-mitrailleur FM 24/29. Elle réarme les Renault FT mitrailleurs, dits FT modifié 31.',
    sources: [en('Reibel machine gun'), ['Wikipédia (fr)', 'https://fr.wikipedia.org/wiki/MAC_31']] },
  hps: { name: 'Canon de 37 mm Hotchkiss-PS', kind: 'canon', year: 1928, designed: '1928', users: 'URSS', nation: 'URSS', calibre: '37 mm', barrel: '20 calibres (0,74 m) pour le canon Hotchkiss d’origine', rate: '10 à 12 coups/min',
    history: 'Canon du T-18 : le tube du canon Hotchkiss de 37 mm monté sur le mécanisme du PS-1 de P. Siatchintov. Les premiers chars portaient le canon Hotchkiss d’origine.',
    sources: [['Википедия – Т-18', 'https://ru.wikipedia.org/wiki/%D0%A2-18'], en('T-18 tank')] },
  fedorov: { name: 'Mitrailleuse Fedorov jumelée de 6,5 mm', kind: 'mg', year: 1915, designed: '1915 (fusil automatique d’origine)', produced: '1915–1925', served: '1916–1928, puis 1939–1940', users: 'Russie, URSS', nation: 'Russie', calibre: '6,5 mm', mass: '4,4 kg à vide, 5,2 kg chargée (par arme)', length: '1,045 m', barrel: '52 cm', velocity: '660 m/s', rate: '600 coups/min (par arme)', feed: 'chargeurs de 25 cartouches', cooling: 'air',
    history: 'Version à deux armes accouplées du fusil automatique de V. Fedorov, montée en rotule sur la tourelle des premiers T-18 avant la DT.',
    sources: [en('Fedorov Avtomat'), ['Википедия – Т-18', 'https://ru.wikipedia.org/wiki/%D0%A2-18']] },
  dt: { name: 'Mitrailleuse Degtiarev DT', kind: 'mg', year: 1929, served: 'à partir de 1929', users: 'URSS, République espagnole (livraisons de 1937)', nation: 'URSS', calibre: '7,62 mm', mass: '9,12 kg à vide, 11,5 kg chargée', length: '1,27 m', barrel: '60,4 cm', velocity: '840 m/s', rate: '550 coups/min', range: '800 m pratique', feed: 'chargeur tambour de 63 cartouches', cooling: 'air',
    history: 'Version de char de la mitrailleuse Degtiarev, adoptée comme mitrailleuse unique des blindés soviétiques. Elle remplace la Fedorov à partir du T-18 modèle 1929.',
    sources: [en('DT machine gun'), ['Википедия – Т-18', 'https://ru.wikipedia.org/wiki/%D0%A2-18']] },
  c76: { name: 'Canon régimentaire de 76,2 mm modèle 1927', kind: 'canon', year: 1927, designed: '1927', produced: '1928–1943 (18 116 pièces)', served: '1928–1945', users: 'URSS, Allemagne (capture), Finlande', nation: 'URSS', calibre: '76,2 mm', mass: '780 kg', length: '3,5 m', barrel: '16,4 calibres (1,25 m)', velocity: '262 m/s (obus explosif)', rate: '10 à 12 coups/min', range: '4 200 m pratique',
    history: 'Pièce d’appui de l’infanterie soviétique. Munie d’un frein de bouche à fentes, elle arme le prototype de canon automoteur SU-18.',
    sources: [en('76 mm regimental gun M1927'), en('T-18 tank')] },
  bs75: { name: 'Canon de 75 mm Blockhaus Schneider', kind: 'canon', year: 1916, served: '1916–1918 sur le Schneider CA1 (jusqu’en 1936 en Espagne)', users: 'France, Italie, Espagne, clique du Fengtian (avec le Schneider CA1)', nation: 'France', calibre: '75 mm', mass: '210 kg', barrel: '9,5 calibres', velocity: '200 m/s', range: '600 m pratique, 2 200 m au maximum',
    history: 'Canon de fortification court tirant l’obus de 75 modèle 1915 avec une charge réduite. Armement principal du Schneider CA1, en barbette à l’angle avant droit.',
    sources: [en('Schneider CA1')] },
  tr75: { name: 'Canon de 75 mm TR Saint-Chamond', kind: 'canon', year: 1915, served: '1917–1918 sur le Saint-Chamond', users: 'France', nation: 'France', calibre: '75 mm',
    history: 'Canon propre à Saint-Chamond (modèle 1915), conçu pour la munition de 75 française. Il arme les premiers chars Saint-Chamond.',
    sources: [en('Saint-Chamond (tank)')] },
  sch105: { name: 'Canon de 105 mm court Schneider (char)', kind: 'canon', year: 1917, designed: '1917 (version raccourcie pour la tourelle du FCM 1A)', served: '1917–1918 à l’essai sur le FCM 1A', users: 'France', nation: 'France', calibre: '105 mm', velocity: '240 m/s',
    history: 'Obusier Schneider de 105 court, raccourci pour réduire le recul dans la tourelle du FCM 1A. Il tire un obus explosif chargé de 4 kg ; le char en emporte 122.',
    sources: [en('Char 2C')] },
  c75: { name: 'Canon de 75 mm modèle 1897', kind: 'canon', year: 1891, designed: '1891–1896', produced: '1897–1940', served: '1898 à nos jours (salves d’honneur)', users: 'France, Royaume-Uni, États-Unis, Belgique, Pologne, Roumanie, Serbie, Yougoslavie, Grèce, Espagne, Portugal, Estonie, Lituanie, Finlande, Allemagne, Chine, Mexique (licence), Pérou, Équateur, Maroc, Cameroun, Cambodge, Laos, Haute-Volta', nation: 'France', calibre: '75 mm', barrel: '36 calibres', velocity: '500 m/s', range: '11 000 m maximum',
    history: 'Le « 75 », pièce de campagne à tir rapide adoptée en 1898. Il remplace le canon TR à bord des Saint-Chamond à partir du 166e exemplaire.',
    sources: [en('Canon de 75 modèle 1897'), en('Saint-Chamond (tank)')] },
  ob155: { name: 'Canon court de 155 mm Schneider 155 S', kind: 'canon', year: 1922, designed: 'étude prescrite en décembre 1922', served: 'essais sur le Char 2C bis jusqu’en 1934', users: 'France', nation: 'France', calibre: '155 mm', barrel: '23 calibres', velocity: '200 m/s', range: '2 400 m', rate: '1 coup toutes les 5 minutes avec son monte-charge (essais de 1928)',
    history: 'Canon court conçu pour détruire des ouvrages que le 75 ne pouvait pas entamer. Il tire l’obus allongé de 155 mm modèle 1914, à douille métallique, de 43 kg. Sa culasse à coin vertical s’ouvre par un levier ; il recule de 32,5 cm avec un effort maximal de 18,2 t, et pointe en site de −5° à +20°. Essayé en tourelle moulée avec un monte-charge, il se révèle mal équilibré et trop lent. Aucun dessin de la pièce n’a été trouvé : seule sa longueur est reprise des données, le reste du modèle 3D est supposé.',
    sources: [['Wikipédia (fr) : FCM 2C', 'https://fr.wikipedia.org/wiki/FCM_2C']] },
  ob220: { name: 'Obusier de 220 mm Saint-Chamond modèle 1917', kind: 'canon', year: 1917, designed: '1917', users: 'France', nation: 'France', calibre: '220 mm', velocity: '500 m/s', rate: '2 coups/min', range: '13 500 m maximum',
    history: 'Obusier étudié par les Forges et Aciéries de la Marine et d’Homécourt pour leur affût-chenilles, essayé en 1918. La commande est annulée le 12 novembre 1918.',
    sources: [['Base documentaire des artilleurs', 'https://artillerie.asso.fr/basart/article.php3?id_article=1310']] },
  mo280: { name: 'Mortier de 280 mm Schneider modèle 1914', kind: 'canon', year: 1912, designed: '1912 (prototype pour la Russie)', served: '1915–1945', users: 'France, Allemagne (capture)', nation: 'France', calibre: '279,4 mm', barrel: '12 calibres (3,35 m)', velocity: '418 m/s', rate: '2 coups/min', range: '10 950 m',
    history: 'Mortier de siège issu d’un accord entre Schneider et Poutilov, livré à l’armée française à partir d’août 1915, puis monté sur l’affût-chenilles Saint-Chamond.',
    sources: [en('Mortier 280 mm TR de Schneider sur affût-chenilles St Chamond')] },
  gpf194: { name: 'Canon de 194 mm GPF', kind: 'canon', year: 1918, designed: '1918', produced: '1918–1919', served: '1920–1942', users: 'France, Italie, Allemagne', nation: 'France', calibre: '194 mm', mass: '29 600 kg', barrel: '42 calibres (6,57 m)', velocity: '640 m/s (725 à partir de 1921)', range: '18 300 m (20 800 à partir de 1921)',
    history: 'Dérivé du 155 mm GPF et dessiné par Louis Filloux, monté sur le premier canon automoteur chenillé français.',
    sources: [en('Canon de 194 GPF')] },
  nordenfelt57: { name: 'Canon de 5,7 cm Maxim-Nordenfelt', kind: 'canon', year: 1887, designed: '1887', served: '1887–1918', users: 'Belgique, Congo (Force publique), Allemagne (capture sur la Belgique)', nation: 'Allemagne', calibre: '57 mm', mass: '860 kg en batterie, 1 467 kg en position de transport', barrel: '26 calibres (1,5 m)', velocity: '401 m/s', rate: '36 coups/min', range: '2 700 m',
    history: 'Canon de forteresse britannique des années 1880, vendu à la Belgique. Les Allemands en arment l’A7V, en casemate à l’avant avec un débattement limité.',
    sources: [en('5.7 cm Maxim-Nordenfelt')] },
  mg08: { name: 'Mitrailleuse MG 08', kind: 'mg', year: 1908, served: '1908–1945 en Allemagne (famille Maxim depuis 1899)', users: 'Allemagne, Autriche-Hongrie, Empire ottoman, Bulgarie, Suisse, Chine (licence), Roumanie, Russie, Belgique, France (capture), Royaume-Uni (capture), Pays-Bas (saisies en 1918), Pologne, Lituanie, Lettonie, Finlande, Tchécoslovaquie, Espagne, Argentine, Brésil, Chili', nation: 'Allemagne', calibre: '7,92 mm', mass: '69 kg (ensemble complet)', length: '1,18 m', barrel: '72 cm', velocity: '765 à 878 m/s selon la munition', rate: '450 à 500 coups/min', range: '2 000 m', feed: 'bandes de 250 cartouches', cooling: 'eau',
    history: 'Mitrailleuse lourde standard de l’armée impériale allemande, adaptation de la mitrailleuse Maxim.',
    sources: [en('MG 08')] },
  c65: { name: 'Canon de 65/17 modèle 13', kind: 'canon', year: 1913, produced: '1911–1940', served: '1913–1945', users: 'Italie, Albanie, Allemagne, Roumanie, Équateur', nation: 'Italie', calibre: '65 mm', mass: '560 kg en batterie', barrel: '17,7 calibres (1,1 m)', velocity: '345 m/s', range: '6 800 m',
    history: 'Canon léger de montagne et d’infanterie entré en service en 1913, monté en tourelle sur le Fiat 2000.',
    sources: [en('Cannone da 65/17 modello 13')] },
  revelli: { name: 'Mitrailleuse FIAT-Revelli modèle 1914', kind: 'mg', year: 1914, produced: '1914–1919', served: '1914–1945', users: 'Italie, Autriche-Hongrie, Albanie, Yougoslavie, Allemagne', nation: 'Italie', calibre: '6,5 mm', mass: '17 kg (sans eau ni trépied)', length: '1,18 m', barrel: '65 cm', velocity: '660 à 680 m/s', rate: 'cyclique 200 à 500 coups/min, pratique 250 coups/min', range: '1 000 m', feed: 'bande-chargeur rigide de 50 ou 100 cartouches', cooling: 'eau',
    history: 'Mitrailleuse standard de l’armée italienne pendant la Première Guerre mondiale, produite de 1914 à 1919.',
    sources: [en('Fiat–Revelli Modello 1914')] },
  vt37: { name: 'Canon de 37/40 Vickers-Terni', kind: 'canon', year: 1917, produced: '1916–1919, puis années 1930', served: '1917–1945', users: 'Italie', nation: 'Italie', calibre: '37 mm', mass: '125 kg (95 kg pour le tube)', length: '1,60 m', barrel: '40 calibres', velocity: '640 m/s',
    history: 'Dérivé du tube-canon français de 37 mm modèle 1902, produit par Vickers-Terni de 1916 à 1919. Adopté en 1917 pour les dirigeables, il passe sur les blindés dans les années 1930, dont le Fiat 3000 modèle 30.',
    sources: [['Wikipédia (it)', 'https://it.wikipedia.org/wiki/Vickers-Terni_37/40'], en('Fiat 3000')] },
  pompom: { name: 'Canon Vickers de 2 livres Mk II « pom-pom »', kind: 'canon', year: 1915, designed: '1915', served: '1917 – années 1940', users: 'Royaume-Uni, Japon, Thaïlande, Russie, Italie, Pays-Bas (surtout sur navires)', planned: true, nation: 'Royaume-Uni', calibre: '40 mm', mass: '239 kg (arme et culasse)', length: '2,44 m', barrel: '39 calibres', velocity: '585 m/s', rate: '200 coups/min', range: '1 100 m (portée efficace)', feed: 'bande de toile', cooling: 'eau',
    history: 'Version agrandie du canon automatique Maxim de 1 livre, commandée en 1915 par la Royal Navy contre les avions. Elle devait armer la tourelle du Little Willie, mais n’y a jamais été montée : la tourelle a été abandonnée.',
    sources: [en('QF 2-pounder naval gun'), en('Little Willie')] },
  tsar76: { name: 'Canon de 76,2 mm de casemate (modèle incertain)', kind: 'canon', year: 1915, served: 'jamais monté de façon attestée', planned: true, nation: 'Russie', calibre: '76,2 mm',
    history: 'Deux pièces de ce calibre, d’un type destiné aux casemates et avec environ 60 obus chacune, figurent au projet du char Tsar, dans les nacelles latérales. Leur montage sur le prototype n’est pas attesté. Une des sources les donne comme modèle 1902, sans que les autres le confirment.',
    sources: [['Википедия (ru)', 'https://ru.wikipedia.org/wiki/%D0%A6%D0%B0%D1%80%D1%8C-%D1%82%D0%B0%D0%BD%D0%BA'], ['armedman.ru', 'https://armedman.ru/tanki/1900-1918-bronetehnika/tsar-tank.html'], ['WikiWarriors (ru)', 'https://wikiwarriors.org/wiki/%D0%A2%D1%8F%D0%B6%D1%91%D0%BB%D1%8B%D0%B9_%D1%82%D0%B0%D0%BD%D0%BA_%D0%9B%D0%B5%D0%B1%D0%B5%D0%B4%D0%B5%D0%BD%D0%BA%D0%BE']] },
  kw77: { name: 'Canon de casemate de 7,7 cm (Sockel-Panzerwagengeschütz)', kind: 'canon', year: 1917, served: 'jamais en service sur char', planned: true, nation: 'Allemagne', calibre: '77 mm',
    history: 'Pièces de forteresse venues d’Idstein, retenues pour le K-Wagen parce que leur recul ne dépassait pas 40 cm. On suppose qu’il s’agissait d’une version de forteresse du canon de campagne de 7,7 cm FK 96. Quatre devaient armer le char, avec 200 obus par pièce, mais il n’a jamais été achevé.',
    sources: [['Tank Encyclopedia', 'https://tanks-encyclopedia.com/groskampfwagen-k-wagen'], ['ZBiAM (pl)', 'https://zbiam.pl/artykuly/superciezki-czolg-k-wagen/'], en('K-Wagen')] },
  mg14: { name: 'Mitrailleuse Parabellum MG 14', kind: 'mg', year: 1911, designed: '1911 (Karl Heinemann)', produced: 'à partir de 1914 (DWM)', served: '1914–1918', users: 'Allemagne, Pologne, Lettonie', nation: 'Allemagne', calibre: '7,92 mm', mass: '9,5 à 9,6 kg', length: '1,22 à 1,275 m', barrel: '70 à 72 cm', rate: '600 à 700 coups/min', feed: 'bande de toile de 250 cartouches en tambour', cooling: 'air (manchon ajouré)',
    history: 'Mitrailleuse d’aviation allemande dérivée de la MG 08 et allégée pour le tir du poste d’observateur ou de mitrailleur.',
    sources: [en('Parabellum MG 14'), ['Wikipedia (de)', 'https://de.wikipedia.org/wiki/Parabellum_MG_14']] },
  cooper20: { name: 'Bombe Cooper de 20 lb', kind: 'bomb', year: 1917, nation: 'Royaume-Uni', users: 'Royaume-Uni', mass: '11 kg', filling: 'Amatol, 1,8 kg (4 lb)', length: '62 cm', calibre: '125 mm de diamètre',
    history: 'Première bombe explosive adaptée par le Royal Flying Corps : corps en fonte ou acier, arrière en bois et empennage à quatre ailettes. Selon les pages, elle est dite de 20 lb ou de 25 lb. Le Camel en emporte quatre en attaque au sol.',
    sources: [en('Cooper bombs'), ['Wikimedia Commons : exemplaire de l’Australian War Memorial', 'https://commons.wikimedia.org/wiki/File:Cooper_20_pound_Aerial_Bomb_AWM.jpg']] },
  raf112: { name: 'Bombe britannique de 112 lb', kind: 'bomb', year: 1916, nation: 'Royaume-Uni', users: 'Royaume-Uni', mass: '51 kg (112 lb)', filling: 'Amatol, environ 13 à 18 kg (28 à 40 lb) selon la marque et la source',
    history: 'Bombe explosive produite en plusieurs marques. Huit sont emportées par le Handley Page O/100 qui attaque le croiseur Goeben. La forme dessinée et ses cotes sont estimées.',
    sources: [en('Handley Page Type O'), ['RAF Historical Society : Journal 45', 'https://www.rafmuseum.org.uk/documents/Research/RAF-Historical-Society-Journals/Journal_45_Seminar_conventional_weapons.pdf'], ['Encyclopædia Britannica : Air Bombs', 'https://www.studylight.org/encyclopedias/bri/a/air-bombs.html']] },
  raf1650: { name: 'Bombe britannique SN de 1 650 lb', kind: 'bomb', year: 1918, nation: 'Royaume-Uni', users: 'Royaume-Uni', mass: '750 kg environ (1 650 lb)', filling: 'Amatol, environ 320 kg (709 lb), d’après un forum spécialisé',
    history: 'Grosse bombe de la fin de la guerre, emportée par le Handley Page O/400 de l’Independent Force, lancée pour la première fois par le Squadron 214 dans la nuit du 24 au 25 juillet 1918. La forme dessinée et ses cotes sont estimées.',
    sources: [en('Handley Page Type O'), ['Australian War Memorial', 'https://www.awm.gov.au/collection/C2082708'], ['Great War Forum : 1650lb bomb', 'https://www.greatwarforum.org/topic/215336-1650lb-bomb/']] },
  bomb25: { name: 'Bombe d’avion allemande de 25 kg', kind: 'bomb', year: 1917, nation: 'Allemagne', users: 'Allemagne', mass: '25 kg', filling: 'Non précisé par les sources consultées',
    history: 'Charge du Gotha G.V : 14 bombes de 25 kg accrochées à l’extérieur. Les pages consultées ne nomment pas le modèle ni ses cotes : la forme est dessinée d’après une photo de chargement et les dimensions sont estimées. La série allemande P.u.W. (12,5, 50, 100, 300 et 1 000 kg) ne compte pas de modèle de 25 kg.',
    sources: [en('Gotha G.V'), ['Wikipedia (de) : Fliegerbombe', 'https://de.wikipedia.org/wiki/Fliegerbombe'], ['Wikimedia Commons : carte Sanke, chargement des bombes', 'https://commons.wikimedia.org/wiki/File:GothaG5.jpg']] },
  mg0815: { name: 'Mitrailleuse MG 08/15', kind: 'mg', year: 1915, produced: '1915–1918', users: 'Allemagne, France (capture), Pologne, Lituanie, Finlande, Tchécoslovaquie, Chine', nation: 'Allemagne', calibre: '7,92 mm', mass: '19,5 kg (sans munitions)', length: '1,175 m', barrel: '721 mm', velocity: '765 à 878 m/s selon la munition', rate: '500 à 600 coups/min', range: '2 000 m pratique, 3 700 à 4 700 m au maximum selon la munition', feed: 'bande de toile', cooling: 'eau',
    history: 'Version allégée de la MG 08, avec crosse, poignée-pistolet et bipied pour suivre l’infanterie. Environ 130 000 exemplaires pendant la guerre, ce qui en fait la mitrailleuse allemande la plus répandue.',
    sources: [en('MG 08'), ['Wikipedia (de)', 'https://de.wikipedia.org/wiki/MG_08/15']] },
  luger1900: { family: 'Pistolet Luger (Parabellum)', name: 'Pistole 1900 (Luger suisse)', kind: 'pistol', year: 1900, designed: '1898–1900', served: 'Suisse : 1901 à la fin des années 1960 (versions successives)', users: 'Suisse (arme réglementaire), Allemagne (officiers), États-Unis (essais), Autriche (achat limité), Brésil, Bulgarie, Canada, Chili, Pays-Bas, Russie, Norvège, Suède, Portugal', nation: 'Allemagne', calibre: '7,65 × 21 mm Parabellum', barrel: '120 mm', feed: 'chargeur de 8 cartouches',
    history: 'Premier modèle de série du Luger, adopté par l’armée suisse en 1901 sous le nom de Pistole 1900. Il a un canon de 120 mm et une sûreté de poignée ; l’armée allemande le délivre à ses officiers, et il voit probablement son premier combat en Chine après la révolte des Boxers.',
    sources: [en('Luger pistol')] },
  luger04: { family: 'Pistolet Luger (Parabellum)', name: 'Pistole 04 (Marine)', kind: 'pistol', year: 1904, designed: '1904', users: 'Allemagne (marine impériale)', nation: 'Allemagne', calibre: '9 × 19 mm Parabellum', barrel: '150 mm', feed: 'chargeur de 8 cartouches',
    history: 'Luger accepté par la marine impériale allemande en 1904, le premier en 9 mm Parabellum au service de la marine. Son canon de 150 mm et sa hausse à deux positions (100 m ou 200 m) le distinguent ; il est ensuite mis au standard du Modèle 1906, à ressort hélicoïdal.',
    sources: [en('Luger pistol')] },
  p08: { family: 'Pistolet Luger (Parabellum)', name: 'Pistole 08 (P08)', kind: 'pistol', year: 1908, designed: '1898 (Georg Luger)', produced: '1900–1953 pour toute la famille Luger', served: 'armée allemande à partir de 1908', users: 'Allemagne (pistolet réglementaire de l’armée dès 1908), Suisse, Portugal, Pays-Bas, Brésil, Bolivie, Bulgarie et d’autres', nation: 'Allemagne', calibre: '9 × 19 mm Parabellum', mass: '871 g', length: '222 mm', barrel: '100 mm', velocity: '350 à 400 m/s (canon court de 100 mm)', rate: '116 coups/min (semi-automatique)', range: '50 m (canon court de 100 mm)', feed: 'chargeur de 8 cartouches',
    history: 'Version adoptée en 1908 par l’armée allemande pour remplacer le Reichsrevolver : sans sûreté de poignée, avec un ergot au talon pour fixer une crosse-épaulière. Plus de deux millions de Luger sont utilisés par les forces allemandes de 1914 à 1918.',
    sources: [en('Luger pistol')] },
  lp08: { family: 'Pistolet Luger (Parabellum)', name: 'Lange Pistole 08 (Luger d’artillerie)', kind: 'pistol', year: 1913, designed: 'autorisé par le Kaiser le 2 juillet 1913', produced: '1913–1918', served: '1913–1945', users: 'Allemagne (artillerie, aviation, infanterie), Iran (commande des années 1930)', nation: 'Allemagne', calibre: '9 × 19 mm Parabellum', barrel: '200 mm', feed: 'chargeur de 8 cartouches (ou tambour « escargot » de 32 cartouches)',
    history: 'P08 à canon de 200 mm, avec une hausse tangente à huit positions graduée jusqu’à 800 m et une crosse-épaulière en planche qui sert d’étui. Prévu pour les artilleurs, qui ne pouvaient pas s’encombrer du long fusil Mauser 98, il est aussi employé par l’aviation et par l’infanterie ; la crosse n’est pas dessinée ici.',
    sources: [en('Luger pistol')] },
  lp08drum: { family: 'Pistolet Luger (Parabellum)', name: 'Lange Pistole 08 à tambour de 32 cartouches', kind: 'pistol', year: 1913, designed: 'tambour conçu à l’origine pour le Luger d’artillerie', served: 'fin de la Première Guerre mondiale', users: 'Allemagne (troupes d’assaut)', nation: 'Allemagne', calibre: '9 × 19 mm Parabellum', barrel: '200 mm', feed: 'tambour « escargot » (Trommelmagazin) de 32 cartouches',
    history: 'La LP 08 pouvait recevoir un chargeur à tambour « escargot » de 32 cartouches, conçu à l’origine pour le Luger d’artillerie et repris pour le pistolet-mitrailleur MP 18 des troupes d’assaut (Stoßtruppen). Les dimensions du tambour dessiné (environ 9 cm) sont estimées d’après une photo de musée.',
    sources: [en('Luger pistol')] },
  lugercarbine: { family: 'Pistolet Luger (Parabellum)', name: 'Luger Karabiner (carabine à crosse d’épaule)', kind: 'pistol', year: 1913, designed: 'dérivée de la LP 08', produced: 'vendue dans le commerce ; production reprise au début des années 1920', users: 'Allemagne', nation: 'Allemagne', calibre: '9 × 19 mm Parabellum', barrel: 'plus long que celui de la LP 08 (200 mm)', feed: 'chargeur de 8 cartouches',
    history: 'Au corps à corps, le pistolet devait s’employer comme une carabine, avec la crosse d’épaule fixée à un ergot monté au talon de la carcasse. Des carabines dérivées de la LP 08 ont aussi été fabriquées dans le commerce, avec des canons encore plus longs ; leur production a repris au début des années 1920. Le profil de la crosse et du garde-main est relevé sur une photo de carabine (Commons) ; la longueur du canon dessiné est estimée.',
    sources: [en('Luger pistol')] },
  schw16: {"name":"Mitrailleuse Schwarzlose M.16 (aviation)","kind":"mg","year":1916,"designed":"1904 (Schwarzlose d’origine), version d’avion en 1916","users":"Autriche-Hongrie, Pologne (après-guerre)","nation":"Autriche-Hongrie","calibre":"8 mm","rate":"600 à 880 coups/min (M.16A)","feed":"bande de toile","cooling":"air","history":"Andreas Schwarzlose conçoit une mitrailleuse à culasse calée par genouillère, adoptée par l’Autriche-Hongrie en 1907 et améliorée en 1912. Pour les avions, le manchon d’eau est d’abord ajouré puis supprimé en 1916 (MG 16 et 16A). Sa synchronisation avec l’hélice reste difficile. Les sources des avions Oeffag disent seulement « Schwarzlose » : la version montée et la silhouette dessinée ici sont supposées.","sources":[["Wikipédia (en) : Schwarzlose machine gun","https://en.wikipedia.org/wiki/Schwarzlose_machine_gun"],["Wikipedia (de) : Schwarzlose","https://de.wikipedia.org/wiki/Maschinengewehr_Schwarzlose"]]},
  kspm14: { name: 'Mitrailleuse Schwarzlose ksp m/14', kind: 'mg', year: 1914, designed: '1904 (Schwarzlose d’origine)', produced: '1917–1939 (Suède)', served: '1907–1948 (famille Schwarzlose)', users: 'Suède (licence), Finlande (volontaires suédois, guerre d’Hiver)', nation: 'Suède', calibre: '6,5 mm', mass: '41,4 kg avec trépied (version autrichienne)', length: '945 mm', barrel: '530 mm', rate: '400 à 580 coups/min', feed: 'bande de toile de 250 coups', cooling: 'eau',
    history: 'Version suédoise, en 6,5 mm, de la mitrailleuse autrichienne Schwarzlose M.7/12, fabriquée sous licence à Eskilstuna. Elle arme les chars Strv m/21, des LK II allemands remontés en Suède.',
    sources: [en('Schwarzlose machine gun'), en('LK II')] },
  trp16: { name: 'Canon de 37 mm modèle 1916 TRP', kind: 'canon', year: 1916, produced: 'à partir de 1916', users: 'France, États-Unis, Philippines, Italie, Pologne, Nord-Vietnam', nation: 'France', calibre: '37 mm', mass: '108 kg en batterie (version d’infanterie)', barrel: '74 cm', velocity: '367 m/s', rate: '25 coups/min', range: '1 500 m (portée utile)',
    history: 'Canon d’infanterie français, monté dans la tourelle des M1917 à canon, avec 238 obus à bord.',
    sources: [en('Canon d\'Infanterie de 37 modèle 1916 TRP'), en('M1917 light tank')] },
  marlin: { name: 'Mitrailleuse Marlin modèle 1917', kind: 'mg', year: 1917, designed: '1889–1895 (Colt-Browning M1895 d’origine)', users: 'Famille Colt-Browning M1895 : États-Unis, Royaume-Uni, Canada, Australie, France, Belgique, Italie, Espagne, Russie (achat), Grèce, Roumanie, Pologne, Finlande, Chine (importation), Mexique, Brésil (achat) et d’autres', nation: 'États-Unis', calibre: '7,62 mm', mass: '16 kg (l’arme seule), 41,4 kg avec son trépied', length: '1,04 m', barrel: '71 cm', rate: '400 à 450 coups/min', feed: 'bande', cooling: 'air',
    history: 'Version améliorée par Marlin Rockwell de la mitrailleuse Colt-Browning M1895, montée sur les premiers M1917. Refroidie par air, elle chauffait au-delà de 500 coups tirés en continu.',
    sources: [en('M1895 Colt–Browning machine gun'), en('M1917 light tank')] },
  m1919: { name: 'Mitrailleuse Browning M1919', kind: 'mg', year: 1919, designed: '1919', produced: '1919–1945', served: '1919 à nos jours', users: 'États-Unis, Royaume-Uni, Canada, France (à partir de 1943), URSS (prêt-bail, sur véhicules et avions), Italie, Japon (après guerre), Corée du Sud, Suède, Danemark, Autriche, Israël, Chine et de nombreux autres', nation: 'États-Unis', calibre: '7,62 mm (.30-06)', mass: '14 kg (M1919A4)', length: '1,03 m (M1919A4)', barrel: '61 cm', velocity: '853 m/s', rate: '400 à 600 coups/min', range: '1 400 m (portée utile)', feed: 'bande de 250 coups', cooling: 'air',
    history: 'Mitrailleuse à refroidissement par air qui remplace la Marlin sur les M1917 et arme le M1917A1.',
    sources: [en('M1919 Browning machine gun'), en('M1917 light tank')] },
  maxim1910: { name: 'Mitrailleuse Maxim PM M1910', kind: 'mg', year: 1909, designed: '1909–1910', produced: '1910–1939 puis 1941–1945', served: '1910 à nos jours', users: 'Russie, URSS, Ukraine, Pologne, Finlande, Autriche-Hongrie (capture), Allemagne (capture en 14-18, 1939 et 1941), Hongrie (capture), Roumanie (capture), Bulgarie, Tchécoslovaquie (don soviétique, 1942), Albanie, Chine, Corée du Nord, Vietnam, République espagnole', nation: 'Russie', calibre: '7,62 mm', mass: '23,8 kg (arme seule), 62,66 kg sur l’affût à roues', length: '1,07 m', barrel: '72 cm', velocity: '740 m/s', rate: '600 coups/min', range: '2 700 m', feed: 'bandes de 250 cartouches', cooling: 'eau',
    history: 'Version russe de la mitrailleuse Maxim, utilisée par l’armée impériale puis soviétique.',
    sources: [en('PM M1910')] }
};

// [arme, nombre, débattement connu]. Clé : modèle, ou « modele-male » / « modele-femelle ».
// Le nombre est omis quand les sources ne le donnent pas.
const ft = '360° (tourelle), site −20° à +35°';
export const MOUNTS = {
  camel: [['vickers', 2, 'fixes sur le capot, devant le pilote'], ['cooper20', 4, 'sous le fuselage, en attaque au sol']], camelTaper: [['vickers', 2, 'fixes sur le capot, devant le pilote']],
  camel2f: [['vickers', 1, 'fixe sur le capot, à gauche'], ['lewis', 1, 'au-dessus de l’aile supérieure']],
  camelComic: [['lewis', 2, 'montures Foster au-dessus de l’aile supérieure']],
  camelTF1: [['lewis', 3, '2 dans le bas du fuselage, vers le bas ; 1 sur l’aile supérieure']],
  spad13: [['vickers', 2, 'fixes sur le capot, devant le pilote'], ['cooper20', 4, 'sous le fuselage']], spad17: [['vickers', 1, 'fixe sur le capot']], spad21: [['vickers', 2, 'fixes, synchronisées']], spad22: [['vickers', 2, 'supposées, comme sur la S.XXI (aucune source)']],
  ca33: [['revelli', 2, 'tourelle avant et cage arrière au-dessus du moteur central ; jusqu’à 4 selon les sources']],
  ca36: [['revelli', 2, 'tourelle avant et cage arrière au-dessus du moteur central']],
  n17: [['vickers', 1, 'fixe, synchronisée, devant le pilote']], n17uk: [['lewis', 1, 'monture Foster sur l’aile supérieure']],
  n17bis: [['vickers', 1, 'fixe, synchronisée'], ['lewis', 1, 'sur l’aile supérieure']], n21: [['lewis', 1, 'sur l’aile supérieure (supposée)']], n23: [['vickers', 1, 'fixe, décalée à droite']],
  d3: [['mg0815', 2, 'fixes, synchronisées, devant le pilote']], d3oaw: [['mg0815', 2, 'fixes, synchronisées, devant le pilote']],
  oe253: [['schw16', 2, 'fixes, synchronisées, sur le dessus du capot en fin de série']], oe153: [['schw16', 2, 'fixes, synchronisées, noyées sous le capot']], oe53: [['schw16', 2, 'fixes, synchronisées, noyées sous le capot']],
  d7: [['mg0815', 2, 'fixes, synchronisées, devant le pilote']], d7f: [['mg0815', 2, 'fixes, synchronisées, devant le pilote']],
  hp100: [['lewis', 3, 'nez, dos et sous le fuselage (postes du plan)'], ['raf112', 8, 'charge de l’attaque du Goeben']],
  hp400: [['lewis', 5, '2 à l’avant, 2 sur le dos, 1 sous le fuselage'], ['raf1650', 1, 'charge lourde de 1918']],
  gotha5: [['mg14', 3, 'tourelle avant, tourelle arrière et tunnel sous le fuselage'], ['bomb25', 14, 'sous le fuselage et l’aile inférieure']],
  gotha5a: [['mg14', 3, 'tourelle avant, tourelle arrière et tunnel sous le fuselage (comme le G.V)'], ['bomb25', 14, 'sous le fuselage et l’aile inférieure (comme le G.V)']], gotha5b: [['mg14', 3, 'tourelle avant, tourelle arrière et tunnel sous le fuselage (comme le G.V)'], ['bomb25', 14, 'sous le fuselage et l’aile inférieure (comme le G.V)']],
  dr1: [['mg0815', 2, 'fixes sur le dessus du fuselage, devant le pilote']], redbaron: [['mg0815', 2, 'fixes sur le dessus du fuselage, devant le pilote']],
  gar: [['maxim1910', 3, '2 en casemate sur les flancs, 1 en tourelle ; 2 ou 3 selon les voitures']], garN: [['maxim1910', 3, '2 en casemate sur les flancs, 1 en tourelle ; 2 ou 3 selon les voitures']], 
  ford3: [['marlin', 1, '21° en direction ; remplacée ensuite par la Browning M1917']], 
  lzm: [['revelli', 3, 'deux en tourelle, une en rotule arrière ; Maxim puis Saint-Étienne avant 1924']],
  lz1: [['revelli', 3, 'deux en tourelle basse, une dans la tourelle haute ; Maxim puis Saint-Étienne avant 1924']],
  wam: [['sa18', 1, 'tourelle'], ['hotchkiss8', 1, 'tourelle, à l’opposé du canon']], wam15: [['sa18', 1, 'tourelle'], ['hotchkiss8', 1, 'tourelle, à l’opposé du canon']],
  wl50: [['sa18', 1, 'tourelle, vers l’avant'], ['fm2429', 1, 'tourelle, vers l’arrière ; une source française donne à la place une Hotchkiss de 8 mm']],
  wl80: [['mac31', 1, 'arrière de la tourelle ; FM 24/29 selon une autre source'], ['h132', 1, 'tourelle, vers l’avant']],
  wh17: [['marlin', 1, 'tourelle ; la source donne une Colt-Browning M1895, dont la Marlin dérive']],
  gc1: [['bl6', 1, 'peut tirer depuis la plate-forme'], ['bl60', 1, 'transporté à la place de l’obusier ; débarqué pour tirer']],
  ev4: [['mg08', 3, 'tourelle tournante et trappes ; une source en compte deux en batterie et une de réserve']],
  a5p: [['mg08', 3, 'à déplacer entre dix trappes ; MG 08 ou MG 15nA']],
  pgAC: [['sa18', 1, 'pivot sous bouclier']], pgAM: [['hotchkiss8', 1, 'sur le pivot du canon']],
  c2: [['c75', 1, 'tourelle avant'], ['hotchkiss8T', 4, '3 en rotule (avant et flancs), 1 en tourelle arrière']],
  c2bis: [['ob155', 1, 'tourelle avant, site −5° à +20°'], ['hotchkiss8T', 1, 'tourelle arrière']], c2L: [['c75', 1, 'tourelle avant'], ['hotchkiss8T', 4, '3 en rotule (avant et flancs), 1 en tourelle arrière']], 
  auPut: [['maxim1910', 2, 'une par tourelle']], auKeg: [['maxim1910', 2, 'une par tourelle']], 
  au2: [['maxim1910', 2, 'une par tourelle']], au3: [['maxim1910', 2, 'une par tourelle']], 
  min14: [['hotchkiss303', 1, 'modèle 1909 ; calibre de cette version non précisé par la source']], min37: [['sa18', 1]], 
  lanch: [['vickers', 1, 'tourelle tournante']], 
  rr14: [['vickers', 1, 'tourelle tournante']], rr20: [['vickers', 1, 'tourelle tournante']], rr20a: [['vickers', 1, 'tourelle tournante']], rr24: [['vickers', 1, 'tourelle tournante']], rr21i: [['vickers', 2, 'dans deux des quatre rotules (nombre d’après le plan)']],
  m17m: [['marlin', 1, 'tourelle, remplacée ensuite par la Browning M1919']], m17c: [['trp16', 1, 'tourelle']], m17a1: [['m1919', 1, 'tourelle']],
  willieT: [['pompom', 1, 'prévu, jamais monté (le prototype avait une tourelle factice et fixe)']],
  mother: [['sixLong', 2], ['hotchkiss303', 3, 'deux selon Wikipédia, quatre selon HistoryOfWar ; trois comme le Mark I mâle']],
  'mk1-male': [['sixLong', 2], ['hotchkiss303', 3]], 'mk1-femelle': [['vickers', 4], ['hotchkiss303', 1]],
  'mk2-male': [['sixLong', 2], ['hotchkiss303', 3]], 'mk2-femelle': [['vickers', 4], ['hotchkiss303', 1]],
  'mk3-male': [['sixLong', 2], ['lewis', 3]], 'mk3-femelle': [['lewis', 5]],
  'mk4-male': [['sixShort', 2, '100° pour chaque sponson'], ['lewis', 3]], 'mk4-femelle': [['lewis', 5]],
  'mark5-male': [['sixShort', 2], ['hotchkiss303', 4]], 'mark5-femelle': [['hotchkiss303', 6]],
  'mk5s-male': [['sixShort', 2], ['hotchkiss303', 4]], 'mk5s-femelle': [['hotchkiss303', 6]],
  'mk5ss-male': [['sixShort', 2, 'armement supposé'], ['hotchkiss303', 4, 'supposé']], 'mk5ss-femelle': [['hotchkiss303', 6, 'armement supposé']],
  mk8: [['sixShort', 2], ['hotchkiss303', 7, 'version britannique']], mkD: [['lewis', 5]],
  md: [['hotchkiss303', 3]], md0: [['hotchkiss303', 3, 'armement supposé']], md2: [['hotchkiss303', 3, 'armement supposé']], mdL: [['hotchkiss303', 3, 'armement supposé']],
  mk6: [['sixShort', 1, 'à l’avant ; modèle du canon supposé'], ['hotchkiss303', 6]], mk7: [['sixShort', 2, 'en sponsons, d’après la photo'], ['hotchkiss303', 2, 'nombre et modèle supposés']],
  medB: [['hotchkiss303', 4]], medC: [['hotchkiss303', 4]], whip: [['hotchkiss303', 4]],
  pg18: [['sa18', 1, 'tourillon décalé à gauche ; un 75 mm BS selon chars-francais']],
  sc25: [['tr75', 1, 'à l’avant, 46° en direction et −20° à +20° en site (modèle du canon supposé)'], ['hotchkiss8T', 4, 'en tourelles dans les casemates latérales (arcs de 90° et 180° sur le plan)']],
  sch3t: [['bs75', 1, 'en tourelle (modèle de canon supposé)'], ['hotchkiss8T', 1, 'à l’avant (modèle supposé)']],
  sch2: [['hotchkiss8T', 1, 'en tourelle (modèle de mitrailleuse supposé)']], sch3: [['bs75', 1, 'dans la caisse, à l’avant (modèle de canon supposé)'], ['hotchkiss8T', 3, 'à l’avant et sur les flancs (modèle supposé)']],
  sch: [['bs75', 1, '60° en direction, site −10° à +30°'], ['hotchkiss8T', 2, '106° en direction, site −45° à +20°']],
  fcm1a: [['sch105', 1, 'en tourelle'], ['hotchkiss8T', 2, 'une en tourelle, une à l’avant de la caisse']], fcm1a75: [['c75', 1, 'modèle du canon supposé'], ['hotchkiss8T', 2]],
  sc1: [['tr75', 1], ['hotchkiss8T', 4]], sc2: [['c75', 1, '6° en direction : au-delà, tout le char pivote'], ['hotchkiss8T', 4]],
  scA: [['gpf194', 1, 'fixe en direction (le véhicule pivote), site 0° à +40°']], sc220: [['ob220', 1, 'site jusqu’à +60°']], sc280: [['mo280', 1, 'site +10° à +60°']],
  ftR: [['hotchkiss8T', 1, ft]], ftOm: [['hotchkiss8T', 1, ft]], ftGm: [['hotchkiss8T', 1, ft]],
  ftOc: [['sa18', 1, ft]], ftGc: [['sa18', 1, ft]], ft75: [['bs75', 1]], ft75c: [['bs75', 1]], ft31: [['mac31', 1, ft]],
  t18: [['hps', 1, 'tourelle, 35° en direction, site −8° à +30°'], ['fedorov', 1, 'jumelée, en rotule'], ['dt', 1, 'remplace la Fedorov à partir du modèle 1929']], su18: [['c76', 1]],
  // mg08 : seul un court tronçon dépasse du sabord sur ces châssis — le mantelet greffé sur la fiche doit donc
  // rester tout près de la bouche (fraction basse), pas au milieu du manchon comme sur une monture bien dégagée.
  a7: [['nordenfelt57', 1, 'limité (casemate avant)'], ['mg08', 6, '', .12]], a7M: [['nordenfelt57', 1, 'limité (casemate avant)'], ['mg08', 6, '', .12]],
  a7F: [['mg08', 8, '', .12]], a7U: [['nordenfelt57', 2], ['mg0815', 4, 'nombre incertain : les sources donnent 3 ou 4']],
  kw: [['kw77', 4, 'prévus : dans chaque nacelle, l’un vers l’avant, l’autre vers l’arrière'], ['mg08', 7, '', .12]], obs: [['mg08', 2]],
  orion2t: [['mg08', 4, 'en tourelle (nombre maximal prévu, disposition supposée)']],
  lk1: [['mg08', 1, 'en tourelle (non montée sur la photo connue)']],
  lk2: [['kspm14', 1, 'tourelle (version suédoise Strv m/21)']],
  fi2: [['c65', 1], ['revelli', 7, '±50° en direction et −5° à +20° en site pour chacune (environ 110° pour les quatre d’angle)']],
  f21: [['revelli', 2]], f30: [['vt37', 1, '360° (tourelle), site −10° à +20°']], tsar: [['tsar76', 2, 'prévus, montage non attesté'], ['maxim1910']]
};

export const mounts = (m, male) => MOUNTS[`${m}-${male ? 'male' : 'femelle'}`] || MOUNTS[m] || [];

// Véhicule dont les couleurs servent à peindre une arme seule (fiche, vignette), par nation.
export const PAINT = { 'Autriche-Hongrie': 'a7', 'Royaume-Uni': 'mk4', France: 'ftOc', Allemagne: 'a7', Italie: 'fi2', Russie: 'tsar', Suède: 'lk2', 'États-Unis': 'm17m', URSS: 't18' };

// Dessin utilisé en 3D quand les sources ne désignent pas l'arme, par préfixe de modèle.
const DEFAULT = { mg: [['a7', 'mg08'], ['lk', 'mg08'], ['kw', 'mg08'], ['obs', 'mg08'], ['f', 'hotchkiss8'], ['', 'hotchkiss303']],
  canon: [['obs', 'nordenfelt57'], ['', 'sixShort']] };
export function loadout(m, male) {
  const named = kind => mounts(m, male).find(([id]) => WEAPONS[id].kind === kind)?.[0] || DEFAULT[kind].find(([prefix]) => m.startsWith(prefix))[1];
  return { mg: named('mg'), canon: named('canon') };
}

// Débattement par rapport à la position dessinée, en degrés : [min, max], 0 = pas de mouvement propre (c'est la tourelle qui pointe).
// Seules les valeurs déjà citées dans MOUNTS sont reprises ; « 60° en direction » est lu comme ±30°. null = valeur logique par défaut.
const ftArc = pitch => ({ yaw: 0, pitch });
const ARCS = {
  sc25: { tr75: { yaw: [-23, 23], pitch: [-20, 20] }, hotchkiss8T: { pitch: [-20, 30] } },
  // armes fixes : elles visent avec l’avion
  camel: { vickers: { yaw: 0, pitch: 0 } }, camelTaper: { vickers: { yaw: 0, pitch: 0 } }, camel2f: { vickers: { yaw: 0, pitch: 0 }, lewis: { yaw: 0, pitch: 0 } }, camelComic: { lewis: { yaw: 0, pitch: 0 } }, camelTF1: { lewis: { yaw: 0, pitch: 0 } },
  spad13: { vickers: { yaw: 0, pitch: 0 } }, spad17: { vickers: { yaw: 0, pitch: 0 } }, spad21: { vickers: { yaw: 0, pitch: 0 } }, spad22: { vickers: { yaw: 0, pitch: 0 } },
  dr1: { mg0815: { yaw: 0, pitch: 0 } }, redbaron: { mg0815: { yaw: 0, pitch: 0 } },
  ford3: { marlin: { yaw: [-10.5, 10.5] } },
  // sept Revelli en rotule : 50° de chaque côté, site −5° à +20° (panzerserra.blogspot.com, févr. 2023)
  fi2: { revelli: { yaw: [-50, 50], pitch: [-5, 20] } },
  'mk4-male': { sixShort: { yaw: [-50, 50] } },
  sch: { bs75: { pitch: [-10, 30] }, hotchkiss8T: { yaw: [-53, 53], pitch: [-45, 20] } },
  sc2: { c75: { yaw: [-3, 3] } },
  // pièces sur tourillons horizontaux de l'affût-chenilles : fixes en direction, elles ne font que se lever
  // (une ancienne note parlait de 55° en direction ; l'affût n'oriente pas la pièce : tout le véhicule pivote)
  scA: { gpf194: { yaw: 0, pitch: [0, 40] } },
  sc220: { ob220: { yaw: 0, pitch: [null, 60] } }, sc280: { mo280: { yaw: 0, pitch: [10, 60] } },
  c2bis: { ob155: { yaw: 0, pitch: [-5, 20] } },
  t18: { hps: { yaw: [-17.5, 17.5], pitch: [-8, 30] } },
  f30: { vt37: { yaw: 0, pitch: [-10, 20] } },
  ftR: { hotchkiss8T: ftArc([-20, 35]) }, ftOm: { hotchkiss8T: ftArc([-20, 35]) }, ftGm: { hotchkiss8T: ftArc([-20, 35]) },
  ftOc: { sa18: ftArc([-20, 35]) }, ftGc: { sa18: ftArc([-20, 35]) }, ft31: { mac31: ftArc([-20, 35]) }
};
// Débattements déduits par analogie avec un montage identique et sourcé (étiquetés « logique »)
const SPONSON = { yaw: [-50, 50] }; // les canons de 6 livres en sponson des Mark : 100° au total d'après le Mark IV
const ANALOG = {
  mother: { sixLong: SPONSON }, 'mk1-male': { sixLong: SPONSON }, 'mk2-male': { sixLong: SPONSON }, 'mk3-male': { sixLong: SPONSON },
  'mark5-male': { sixShort: SPONSON }, 'mk5s-male': { sixShort: SPONSON }, 'mk5ss-male': { sixShort: SPONSON }, mk8: { sixShort: SPONSON },
  sc1: { tr75: { yaw: [-3, 3] } },  // même montage que le Saint-Chamond M2 : au-delà, tout le char pivote
  gc1: { bl6: { yaw: 0, pitch: [null, 45] } } // obusier sur sa plate-forme, tourillons sur axe horizontal : il se lève, la direction se prend avec le véhicule
};
// Sans source : rotule de mitrailleuse ou masque de canon, valeurs plausibles
const LOGIC = { mg: { yaw: [-20, 20], pitch: [-10, 20] }, canon: { yaw: [-10, 10], pitch: [-5, 20] } };
export function arc(m, male, id) {
  if (WEAPONS[id].kind === 'bomb') return { yaw: null, pitch: null, yawSrc: '', pitchSrc: '' }; // une bombe est accrochée, elle ne se pointe pas
  const pick = table => (table[`${m}-${male ? 'male' : 'femelle'}`] || table[m] || {})[id], sourced = pick(ARCS) || {}, analog = pick(ANALOG) || {}, out = {};
  for (const axis of ['yaw', 'pitch']) {
    const v = sourced[axis] ?? analog[axis], fromSource = sourced[axis] !== undefined;
    out[axis] = v === 0 ? null : (v || [null, null]).map((x, i) => x ?? LOGIC[WEAPONS[id].kind][axis][i]);
    out[axis + 'Src'] = v === 0 ? '' : !v || !fromSource ? 'logique' : v.every(x => x != null) ? 'historique' : 'en partie logique';
  }
  return out;
}
