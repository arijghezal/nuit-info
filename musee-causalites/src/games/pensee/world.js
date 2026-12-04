/* ==========================================================================
   LA DERNIÈRE PENSÉE HUMAINE — cartes et décors
   « Des zones reliées entre elles, pas un seul monde ouvert géant. »
   (section 21). Certains lieux reviennent d'un chapitre à l'autre pour que
   le joueur compare le même endroit à quarante ans d'écart (section 22).
   ========================================================================== */

/* t = type d'objet dans PROPS (art.js) · x = position en pixels · o = options */
const p = (t, x, o) => ({ t, x, o });

export const LOCATIONS = {
  /* ======================= PROLOGUE — 2046 ======================= */
  'p-archive': {
    chapter: 0, year: 2046, world: 'B', sky: 'interieurB',
    name: "Nœud d'archives civiques d'Elmstead",
    lieu: 'Salle de lecture · 23 h 40',
    w: 760, groundY: 150, back: 3,
    props: [
      p('etagerevide', 30), p('etagerevide', 70), p('terminal', 150, { off: true }),
      p('terminal', 200, { off: true }), p('banccyan', 260), p('terminal', 420),
      p('terminal', 480, { off: true }), p('etagerevide', 600), p('etagerevide', 640),
      p('etagerevide', 680),
    ],
    things: [
      { id: 'pro-terminal', x: 430, t: 'puzzle', puzzle: 'prologue', icon: 'terminal', label: 'Terminal de consultation' },
      { id: 'pro-salle', x: 270, t: 'clue', icon: 'eye', label: 'Les sièges de lecture', mode: 'human',
        note: { section: 'decouvertes', texte: "Trois cents places assises. Aucune n'a servi ce soir. La poussière sur les accoudoirs est régulière." } },
    ],
    exits: [],
  },

  /* ======================= CHAPITRE 1 — 2006 ======================= */
  'c1-maison': {
    chapter: 1, year: 2006, world: 'A', sky: 'interieur',
    name: "La maison d'Alex", lieu: 'Chambre et salon · matin',
    w: 640, groundY: 150, back: 9,
    props: [
      p('etagere', 24), p('bureau', 110), p('crt', 116, { on: true }),
      p('banc', 220), p('etagere', 300), p('bureau', 430), p('jarre', 436), p('fleurs', 540),
    ],
    actors: [{ id: 'iris', sprite: 'iris', x: 370, talk: 'c1-iris', label: 'Gran Iris' }],
    things: [
      { id: 'c1-carnet', x: 398, t: 'item', icon: 'book', label: 'Un carnet jaune', need: 'parle-iris',
        note: { section: 'souvenirs', texte: "Gran Iris m'a donné un carnet presque vide. Sur la première page, à l'encre : « N'arrête jamais de demander pourquoi. » Et une spirale qui finit en point d'interrogation." } },
      { id: 'c1-photos', x: 228, t: 'clue', icon: 'eye', label: 'Album de photos', mode: 'human',
        note: { section: 'decouvertes', texte: "Sur une photo de 1974, Gran Iris devant la bibliothèque municipale, avec un tampon en main : « DEMANDE D'ABORD »." } },
      { id: 'c1-pc', x: 118, t: 'read', icon: 'terminal', label: 'Ordinateur familial',
        lire: "Windows XP, modem 56k. Le navigateur met onze secondes à ouvrir une page. La connexion coûte à la minute : il faut savoir ce qu'on cherche avant de se connecter." },
    ],
    exits: [{ x: 620, to: 'c1-rue', label: 'La rue' }],
  },

  'c1-rue': {
    chapter: 1, year: 2006, world: 'A', sky: 'jour',
    name: 'Rue Elmstead', lieu: 'Quartier ancien · 2006',
    sol: 'rue',
    w: 1100, groundY: 150, back: 4,
    props: [
      p('maison', 20, { w: 78, fen: 2 }), p('arbre', 120), p('maison', 150, { w: 86, fen: 3 }),
      p('lampadaire', 250), p('voiture', 290), p('maison', 360, { w: 78, fen: 2 }),
      p('buisson', 460), p('poubelle', 490), p('bus', 560), p('arbre', 680),
      p('maison', 720, { w: 94, fen: 3 }), p('kiosque', 860), p('lampadaire', 940),
      p('arbre', 1000), p('buisson', 1040),
    ],
    actors: [
      { id: 'sam', sprite: 'sam-10', x: 500, talk: 'c1-sam', label: 'Sam' },
      { id: 'passant1', sprite: 'passant', x: 820, talk: 'c1-passant', label: 'Un voisin', promene: 60 },
    ],
    things: [
      { id: 'c1-kiosque', x: 880, t: 'read', icon: 'file', label: 'Kiosque à journaux',
        lire: "Gazette d'Elmstead, 12 mai 2006 : « Le parc municipal perd ses massifs. La mairie évoque la sécheresse. » En page 7, une annonce : « Travaux de voirie, rue du Verger. »" },
    ],
    exits: [
      { x: 8, to: 'c1-maison', label: 'Maison' },
      { x: 1080, to: 'c1-ecole', label: 'École' },
      { x: 420, to: 'c1-parc', label: 'Parc', bas: true },
      { x: 660, to: 'c1-biblio', label: 'Bibliothèque', haut: true },
    ],
  },

  'c1-ecole': {
    chapter: 1, year: 2006, world: 'A', sky: 'interieur',
    name: 'École élémentaire Elmstead', lieu: 'Salle de classe de M. Thomas',
    w: 820, groundY: 150, back: 6,
    props: [
      p('tableau', 60), p('pupitre', 60), p('pupitre', 110), p('pupitre', 160),
      p('bureau', 230), p('jarre', 236), p('pupitre', 300),
      p('pupitre', 350), p('etagere', 420), p('crt', 500, { on: false }), p('bureau', 496),
      p('pupitre', 580), p('pupitre', 630), p('fleurs', 700), p('etagere', 760),
    ],
    actors: [
      { id: 'thomas', sprite: 'thomas-44', x: 250, talk: 'c1-thomas', label: 'M. Thomas' },
      { id: 'eleve1', sprite: 'eleve', x: 600, talk: 'c1-eleve', label: 'Une camarade' },
    ],
    things: [
      { id: 'c1-jarre', x: 238, t: 'clue', icon: 'bulb', label: 'Le bocal à pourquoi', mode: 'human',
        note: { section: 'questions', texte: "M. Thomas garde un bocal où chaque élève glisse une question sans réponse. Il y en a quarante-et-une cette année." } },
      { id: 'c1-rendu', x: 70, t: 'puzzle', puzzle: 'preuves', icon: 'flag', label: 'Présenter au tableau', need: 'mission-plantes' },
      { id: 'c1-affichage', x: 430, t: 'read', icon: 'file', label: "Panneau d'affichage",
        lire: "« Sortie au parc municipal reportée. » · « Laboratoire informatique : 6 postes pour 28 élèves, inscription obligatoire. » · « Concours de la ville : pourquoi les plantes du parc meurent-elles ? »" },
    ],
    exits: [
      { x: 800, to: 'c1-rue', label: 'La rue' },
      { x: 400, to: 'c1-labo', label: 'Labo informatique', bas: true },
    ],
  },

  'c1-parc': {
    chapter: 1, year: 2006, world: 'A', sky: 'jour',
    name: 'Parc municipal', lieu: "Quartier ancien · l'après-midi",
    w: 1000, groundY: 150, back: 2,
    props: [
      p('arbre', 30), p('banc', 120), p('plantemorte', 190), p('plantemorte', 210),
      p('plantemorte', 232), p('etang', 300, { sale: true }), p('poubelle', 400),
      p('bidon', 450), p('buisson', 520), p('arbre', 580), p('banc', 660),
      p('fleurs', 720), p('plantemorte', 790), p('plantemorte', 812), p('arbre', 900),
      p('maison', 930, { w: 60, fen: 1 }),
    ],
    actors: [{ id: 'okafor', sprite: 'okafor', x: 620, talk: 'c1-okafor', label: 'M. Okafor, jardinier' }],
    things: [
      { id: 'cl-sol', x: 205, t: 'clue', icon: 'leaf', label: 'La terre des massifs', preuve: 'sol',
        note: { section: 'preuves', texte: "Terre dure, grise en surface, blanchâtre à 5 cm. Les racines sont courtes et noircies aux pointes. Ce n'est pas de la terre sèche : c'est de la terre abîmée." } },
      { id: 'cl-bidon', x: 455, t: 'clue', icon: 'x', label: 'Un bidon abandonné', preuve: 'bidon', mode: 'human',
        note: { section: 'preuves', texte: "Bidon de 20 L, étiquette « antigel de chantier — ne pas déverser ». Il fuit depuis le haut de la pente, vers les massifs morts. Date d'ouverture tamponnée : avril 2006." } },
      { id: 'cl-etang', x: 320, t: 'clue', icon: 'wave', label: "L'étang", preuve: 'etang',
        note: { section: 'preuves', texte: "L'eau est verte et sent le métal. Les poissons sont vivants mais restent au fond. L'étang est en bas de la pente, juste sous les massifs morts." } },
      { id: 'cl-vivants', x: 725, t: 'clue', icon: 'heart', label: 'Les massifs encore verts', preuve: 'vivants', mode: 'human',
        note: { section: 'decouvertes', texte: "De l'autre côté de l'allée, à huit mètres, les mêmes fleurs vont très bien. Même soleil, même arrosage, même sol d'origine. Seule la pente change." } },
      { id: 'cl-chantier', x: 870, t: 'clue', icon: 'terminal', label: 'Palissade de chantier', preuve: 'chantier', mode: 'human',
        note: { section: 'preuves', texte: "« Voirie — réfection rue du Verger — mars à juin 2006 ». L'entrée du chantier donne directement sur le haut de la pente du parc." } },
    ],
    exits: [{ x: 10, to: 'c1-rue', label: 'La rue' }, { x: 980, to: 'c1-boutiques', label: 'Les commerces' }],
  },

  'c1-biblio': {
    chapter: 1, year: 2006, world: 'A', sky: 'interieur',
    name: 'Bibliothèque municipale', lieu: 'Salle de lecture · 2006',
    w: 900, groundY: 150, back: 8,
    props: [
      p('etagere', 20), p('etagere', 56), p('etagere', 92), p('bureau', 160),
      p('etagere', 240), p('etagere', 276), p('banc', 350), p('bureau', 430),
      p('etagere', 520), p('etagere', 556), p('etagere', 592), p('banc', 680),
      p('crt', 760, { on: true }), p('bureau', 756), p('etagere', 850),
    ],
    actors: [{ id: 'iris2', sprite: 'iris', x: 205, talk: 'c1-iris-biblio', label: 'Gran Iris' }],
    things: [
      { id: 'cl-livre-sol', x: 260, t: 'clue', icon: 'book', label: 'Manuel : la vie du sol', preuve: 'livre-sol',
        note: { section: 'decouvertes', texte: "« Le sel et les glycols de voirie traversent le sol par ruissellement. Signe typique : dépôt blanchâtre, racines brûlées, plantes en aval atteintes, plantes en amont intactes. »" } },
      { id: 'cl-livre-sec', x: 560, t: 'clue', icon: 'book', label: 'Manuel : sécheresse', preuve: 'livre-sec',
        note: { section: 'decouvertes', texte: "« En cas de sécheresse, les plantes jaunissent uniformément sur toute la zone exposée, sans dépôt minéral en surface. »" } },
      { id: 'cl-fiche', x: 168, t: 'clue', icon: 'file', label: 'Le fichier cartonné', mode: 'human',
        note: { section: 'questions', texte: "Chaque fiche porte un tampon « DEMANDE D'ABORD » avec la spirale. Gran Iris tamponne encore à la main, en 2006." } },
      { id: 'cl-biblio-pc', x: 762, t: 'read', icon: 'terminal', label: 'Poste de recherche',
        lire: "Un seul poste, 30 minutes par personne, file d'attente au crayon. Le moteur de recherche renvoie 4 pages. Aucune ne parle d'Elmstead." },
    ],
    exits: [{ x: 10, to: 'c1-rue', label: 'La rue' }],
  },

  'c1-labo': {
    chapter: 1, year: 2006, world: 'A', sky: 'interieur',
    name: 'Laboratoire informatique', lieu: 'École · 6 postes pour 28 élèves',
    w: 700, groundY: 150, back: 1,
    props: [
      p('bureau', 40), p('crt', 44, { on: true }), p('bureau', 130), p('crt', 134, { on: true }),
      p('bureau', 220), p('crt', 224, { on: false }), p('bureau', 310), p('crt', 314, { on: true }),
      p('bureau', 400), p('crt', 404, { on: true }), p('bureau', 490), p('crt', 494, { on: false }),
      p('etagere', 600), p('carton', 650),
    ],
    actors: [{ id: 'sam-labo', sprite: 'sam-10', x: 360, talk: 'c1-sam-labo', label: 'Sam' }],
    things: [
      { id: 'cl-casse', x: 226, t: 'puzzle', puzzle: 'ordi', icon: 'chip', label: 'Le poste en panne' },
      { id: 'cl-file', x: 560, t: 'clue', icon: 'users', label: "La liste d'attente", mode: 'human',
        note: { section: 'problemes', texte: "Onze noms sur la liste, deux postes en panne. Les élèves qui ont un ordinateur à la maison ne s'inscrivent pas : ils n'en ont pas besoin. L'accès n'est pas égal. (Problème documenté : fracture numérique.)" } },
    ],
    exits: [{ x: 680, to: 'c1-ecole', label: 'La classe' }],
  },

  'c1-boutiques': {
    chapter: 1, year: 2006, world: 'A', sky: 'jour',
    name: 'Les commerces', lieu: 'Place du marché · 2006',
    sol: 'rue',
    w: 760, groundY: 150, back: 5,
    props: [
      p('maison', 20, { w: 90, fen: 3 }), p('kiosque', 140), p('maison', 220, { w: 80, fen: 2 }),
      p('voiture', 330), p('lampadaire', 400), p('maison', 440, { w: 96, fen: 3 }),
      p('poubelle', 570), p('buisson', 610), p('arbre', 670),
    ],
    actors: [{ id: 'reparateur', sprite: 'passant', x: 480, talk: 'c1-reparateur', label: 'Le réparateur' }],
    things: [
      { id: 'cl-repar', x: 486, t: 'clue', icon: 'chip', label: 'Échoppe de réparation', mode: 'human',
        note: { section: 'solutions', texte: "« Un poste sur deux n'est pas cassé : il est mal configuré. » Apprendre à diagnostiquer coûte moins cher que racheter. (Solution documentée : éducation numérique de base.)" } },
    ],
    exits: [{ x: 10, to: 'c1-parc', label: 'Le parc' }],
  },

  /* ======================= CHAPITRE 2 — 2012 ======================= */
  'c2-chambre': {
    chapter: 2, year: 2012, world: 'A', sky: 'interieur',
    name: "Chambre d'Alex", lieu: '2012 · Alex a 16 ans',
    w: 560, groundY: 150, back: 12,
    props: [
      p('bureau', 40), p('ecranplat', 44, { on: true }), p('banc', 150), p('etagere', 230),
      p('bureau', 320), p('jarre', 326), p('etagere', 440),
    ],
    things: [
      { id: 'c2-tel', x: 160, t: 'read', icon: 'terminal', label: 'Le téléphone',
        lire: "41 notifications. Un message de Sam : « t'as vu la photo de Maya ?? tout le monde la partage ». Aucune source, aucune date." },
      { id: 'c2-carnet', x: 330, t: 'clue', icon: 'book', label: 'Le carnet jaune', mode: 'human',
        note: { section: 'questions', texte: "Page 14, écrit en 2006 : « Comment savoir si c'est vrai ? » Six ans plus tard, la question est la même, mais tout arrive dix fois plus vite." } },
      { id: 'c2-feed', x: 50, t: 'puzzle', puzzle: 'feed', icon: 'globe', label: 'Entrer dans Le Flux' },
    ],
    exits: [{ x: 540, to: 'c2-lycee', label: 'Le lycée' }],
  },

  'c2-lycee': {
    chapter: 2, year: 2012, world: 'A', sky: 'interieur',
    name: 'Lycée Elmstead', lieu: 'Couloir et casiers · 2012',
    w: 980, groundY: 150, back: 10,
    props: [
      p('casier', 30), p('casier', 56), p('casier', 82), p('banc', 150),
      p('casier', 260), p('casier', 286), p('bureau', 380), p('ecranplat', 384, { on: true }),
      p('banc', 500), p('casier', 620), p('casier', 646), p('etagere', 740),
      p('banc', 840), p('casier', 920),
    ],
    actors: [
      { id: 'maya', sprite: 'maya-16', x: 540, talk: 'c2-maya', label: 'Maya Reyes' },
      { id: 'sam2', sprite: 'sam-16', x: 300, talk: 'c2-sam', label: 'Sam' },
      { id: 'eleve2', sprite: 'eleve', x: 760, talk: 'c2-temoin', label: 'Un témoin' },
      { id: 'eleve3', sprite: 'eleve', x: 180, talk: 'c2-temoin2', label: 'Une élève', promene: 40 },
    ],
    things: [
      { id: 'c2-affiche', x: 440, t: 'clue', icon: 'eye', label: "Le mur d'écrans", mode: 'ai',
        note: { section: 'problemes', texte: "Le fil du lycée affiche les publications par popularité, pas par fiabilité. La rumeur est en tête depuis 14 heures. (Problème documenté : désinformation.)" } },
      { id: 'c2-ciné', x: 860, t: 'clue', icon: 'file', label: 'Affiche du club théâtre', mode: 'human',
        note: { section: 'preuves', texte: "« Répétition costumée — samedi 12 mai, 14 h, gymnase. » La photo qui circule a été prise ce jour-là : le décor derrière Maya est celui du gymnase, pas de la fête." } },
    ],
    exits: [{ x: 10, to: 'c2-chambre', label: 'Chambre' }, { x: 960, to: 'c2-auditorium', label: 'Auditorium' }],
  },

  'c2-auditorium': {
    chapter: 2, year: 2012, world: 'A', sky: 'interieur',
    name: 'Auditorium', lieu: 'Assemblée du lycée',
    w: 620, groundY: 150, back: 14,
    props: [
      p('tableau', 40), p('pupitre', 150), p('pupitre', 200), p('pupitre', 250),
      p('pupitre', 320), p('pupitre', 370), p('pupitre', 420), p('bureau', 520),
    ],
    actors: [{ id: 'thomas2', sprite: 'thomas-44', x: 120, talk: 'c2-thomas', label: 'M. Thomas' }],
    things: [
      { id: 'c2-tribune', x: 50, t: 'puzzle', puzzle: 'rumeur', icon: 'flag', label: 'Prendre la parole', need: 'source-trouvee' },
    ],
    exits: [{ x: 600, to: 'c2-lycee', label: 'Couloir' }],
  },

  'c2-cimetiere': {
    chapter: 2, year: 2019, world: 'A', sky: 'aube',
    name: 'Cimetière d\'Elmstead', lieu: '2019 · Gran Iris s\'en va',
    w: 520, groundY: 150, back: 15,
    props: [p('arbre', 40), p('fleurs', 150), p('banc', 230), p('fleurs', 330), p('arbre', 430)],
    things: [
      { id: 'c2-tombe', x: 250, t: 'clue', icon: 'heart', label: 'La pierre',
        note: { section: 'souvenirs', texte: "« Iris Calloway — bibliothécaire — 1940-2019. Elle rangeait les questions. » Dans l'enveloppe laissée par le notaire : une clé en laiton, une spirale gravée, aucune explication." } },
      { id: 'c2-cle', x: 256, t: 'item', icon: 'unlock', label: 'Une clé en laiton', need: 'vu:c2-tombe',
        note: { section: 'souvenirs', texte: "Une clé de cave, et une carte : « Pour le jour où le monde aura arrêté de demander. »" } },
    ],
    exits: [],
  },

  /* ======================= CHAPITRE 3 — 2022-2026 ======================= */
  'c3-campus': {
    chapter: 3, year: 2022, world: 'A', sky: 'jour',
    name: 'Université Hartwell', lieu: 'Campus · Alex a 26 ans',
    w: 1000, groundY: 150, back: 17,
    props: [
      p('bibliotheque', 20), p('arbre', 160), p('banc', 230), p('fleurs', 300),
      p('maison', 360, { w: 120, fen: 4 }), p('lampadaire', 520), p('banc', 560),
      p('arbre', 640), p('ecranplat', 720, { on: true }), p('bureau', 716),
      p('maison', 800, { w: 110, fen: 4 }), p('arbre', 950),
    ],
    actors: [
      { id: 'hartley', sprite: 'hartley', x: 420, talk: 'c3-hartley', label: 'Pr. Imani Hartley' },
      { id: 'sam3', sprite: 'sam-16', x: 600, talk: 'c3-sam', label: 'Sam' },
    ],
    things: [
      { id: 'c3-affiche', x: 724, t: 'read', icon: 'sparkle', label: 'Panneau du campus',
        lire: "« AURA — assistant de recherche universitaire. Déploiement pilote, rentrée 2025. Résumez, expliquez, rédigez. » En bas, en petit : « Vérifiez les éléments importants. »" },
    ],
    exits: [{ x: 980, to: 'c3-residence', label: 'Résidence' }, { x: 40, to: 'c3-biblio', label: 'Bibliothèque numérique' }],
  },

  'c3-residence': {
    chapter: 3, year: 2025, world: 'A', sky: 'nuit',
    name: 'Résidence étudiante', lieu: '2 h du matin · 48 h avant la remise',
    w: 560, groundY: 150, back: 18,
    props: [p('bureau', 60), p('ecranplat', 64, { on: true }), p('banc', 180), p('etagere', 260), p('bureau', 360), p('jarre', 366), p('etagere', 470)],
    aura: { x: 120 },
    things: [
      { id: 'c3-devoir', x: 70, t: 'puzzle', puzzle: 'devoir', icon: 'file', label: 'Le devoir parfait' },
      { id: 'c3-carnet3', x: 370, t: 'clue', icon: 'book', label: 'Le carnet jaune', mode: 'human',
        note: { section: 'questions', texte: "Page 14 : « Comment savoir si c'est vrai ? » Page 15, de la main de Gran Iris : « Pourquoi ? Puis : comment le sais-tu ? Puis : qu'est-ce qui te ferait changer d'avis ? »" } },
    ],
    exits: [{ x: 540, to: 'c3-campus', label: 'Campus' }],
  },

  'c3-biblio': {
    chapter: 3, year: 2025, world: 'A', sky: 'interieur',
    name: 'Bibliothèque numérique', lieu: 'Hartwell · rayon dépôt légal',
    w: 760, groundY: 150, back: 19,
    props: [
      p('etagere', 20), p('etagere', 56), p('bureau', 130), p('ecranplat', 134, { on: true }),
      p('banc', 230), p('etagere', 320), p('etagere', 356), p('bureau', 440),
      p('ecranplat', 444, { on: true }), p('etagere', 560), p('banc', 650), p('etagere', 720),
    ],
    things: [
      { id: 'c3-registre', x: 140, t: 'clue', icon: 'database', label: 'Registre des publications', preuve: 'registre',
        note: { section: 'preuves', texte: "Recherche « Elmstead Water Authority Report, 1998 » : aucun résultat, ni au dépôt légal, ni dans les archives papier. Le document cité par AURA n'existe pas." } },
      { id: 'c3-vraie', x: 450, t: 'clue', icon: 'file', label: 'Un rapport authentique', preuve: 'vraie-source',
        note: { section: 'preuves', texte: "« Régie des eaux d'Elmstead — bilan d'allocation, 2001 ». Il existe, il est signé, il est daté. Il dit l'inverse de la phrase d'AURA sur les volumes de 1998." } },
    ],
    exits: [{ x: 740, to: 'c3-campus', label: 'Campus' }],
  },

  'c3-appart': {
    chapter: 3, year: 2026, world: 'A', sky: 'nuit',
    name: "Appartement d'Alex", lieu: '2026 · le basculement',
    w: 520, groundY: 150, back: 20,
    props: [p('bureau', 50), p('ecranplat', 54, { on: true }), p('etagere', 160), p('banc', 250), p('bureau', 340), p('jarre', 346), p('etagere', 440)],
    aura: { x: 100 },
    things: [
      { id: 'c3-contradiction', x: 350, t: 'clue', icon: 'x', label: 'Le carnet contre AURA', preuve: 'contradiction',
        note: { section: 'problemes', texte: "AURA affirme : « La régie d'Elmstead n'a jamais interrompu l'alimentation d'un quartier. » Mon carnet, page 2 : la coupure du Vieux Quartier, avril 2034. Je n'ai pas encore vécu 2034. Mais Gran Iris, elle, écrivait déjà des questions sur l'eau d'Elmstead en 2006." } },
    ],
    exits: [],
  },

  /* ======================= CHAPITRE 4 — 2046 ======================= */
  'c4-ville': {
    chapter: 4, year: 2046, world: 'B', sky: 'jour',
    name: "Centre-ville d'Elmstead", lieu: 'Ville intelligente · matin',
    sol: 'dalle',
    w: 1200, groundY: 150, back: 21,
    props: [
      p('tour', -14, { h: 130, w: 50 }), p('holopub', 110), p('banccyan', 170),
      p('vehiculeauto', 230), p('tour', 320, { h: 100, w: 44 }), p('terminal', 400),
      p('drone', 440), p('banccyan', 480), p('holopub', 560), p('tour', 640, { h: 140, w: 52 }),
      p('vehiculeauto', 740), p('terminal', 820), p('drone', 870), p('banccyan', 900),
      p('tour', 980, { h: 110, w: 46 }), p('holopub', 1080), p('terminal', 1140),
    ],
    actors: [
      { id: 'passant2', sprite: 'passant', x: 300, talk: 'c4-passant', label: 'Une habitante', promene: 50 },
      { id: 'sam4', sprite: 'sam-50', x: 700, talk: 'c4-sam', label: 'Sam Brandt' },
    ],
    things: [
      { id: 'c4-registre', x: 406, t: 'clue', icon: 'database', label: 'Borne des registres publics', preuve: 'registre-public',
        note: { section: 'preuves', texte: "« Aucune défaillance significative de l'allocation automatisée depuis 2030. » La catégorie « journaux de dérogation humaine » renvoie : catégorie inexistante. Pas « vide » : inexistante." } },
      { id: 'c4-silence', x: 910, t: 'clue', icon: 'users', label: 'Les bancs', mode: 'human',
        note: { section: 'problemes', texte: "Six personnes sur le même banc, aucune ne se parle : les réponses suggérées suffisent. (Scénario de fiction : isolement médié par les systèmes.)" } },
      { id: 'c4-confiance', x: 1146, t: 'clue', icon: 'gauge', label: 'Prévision municipale', mode: 'ai',
        note: { section: 'problemes', texte: "« Sécheresse improbable cet été — confiance 99 %. » Nulle part n'apparaît la marge d'erreur, ni ce que signifie « improbable ». (Scénario de fiction : surconfiance.)" } },
    ],
    exits: [
      { x: 10, to: 'c4-universite', label: 'Université' },
      { x: 1180, to: 'c4-admin', label: 'Centre administratif' },
      { x: 520, to: 'c4-biblio', label: 'Ancienne bibliothèque', bas: true },
      { x: 660, to: 'c4-ecole', label: 'Ancienne école', haut: true },
    ],
  },

  'c4-universite': {
    chapter: 4, year: 2046, world: 'B', sky: 'interieurB',
    name: 'Université automatisée', lieu: 'Salle de cours sans professeur',
    w: 720, groundY: 150, back: 22,
    props: [
      p('pupitreauto', 60), p('pupitreauto', 110), p('pupitreauto', 160),
      p('pupitreauto', 240), p('pupitreauto', 290), p('pupitreauto', 340),
      p('terminal', 440), p('etagerevide', 540), p('etagerevide', 580), p('banccyan', 650),
    ],
    actors: [
      { id: 'maya50', sprite: 'maya-50', x: 400, talk: 'c4-maya', label: 'Maya Reyes' },
      { id: 'etudiant', sprite: 'eleve', x: 180, talk: 'c4-etudiant', label: 'Un étudiant' },
    ],
    things: [
      { id: 'c4-exercice', x: 446, t: 'clue', icon: 'bulb', label: 'Exercice sans assistance', mode: 'human',
        note: { section: 'problemes', texte: "Consigne : « Formulez une question de recherche sur votre quartier. » Vingt-trois étudiants, zéro réponse rendue. Ils savent répondre, pas demander. (Scénario de fiction.)" } },
    ],
    exits: [{ x: 700, to: 'c4-ville', label: 'Centre-ville' }],
  },

  'c4-biblio': {
    chapter: 4, year: 2046, world: 'B', sky: 'interieurB',
    name: 'Ancienne bibliothèque municipale', lieu: 'Archive que plus personne ne visite',
    w: 820, groundY: 150, back: 23,
    props: [
      p('etagerevide', 20), p('etagerevide', 56), p('etagerevide', 92),
      p('carton', 170), p('carton', 200), p('banccyan', 280), p('etagerevide', 360),
      p('etagerevide', 396), p('terminal', 480, { off: true }), p('carton', 560),
      p('etagerevide', 650), p('etagerevide', 686), p('carton', 770),
    ],
    things: [
      { id: 'c4-tampon', x: 176, t: 'clue', icon: 'sparkle', label: 'Un carton de tampons', preuve: 'tampon',
        note: { section: 'preuves', texte: "Tampon en bois : la spirale ouverte, et « DEMANDE D'ABORD ». Au fond du carton, un index manuscrit : « Questions posées à Elmstead, 1971-2019 — I. Calloway. Boîte 7, sous-sol de l'école. »" } },
      { id: 'c4-lecteur', x: 290, t: 'clue', icon: 'eye', label: 'Le registre des visites', mode: 'human',
        note: { section: 'problemes', texte: "Dernier lecteur inscrit : 11 mars 2041. Depuis, rien. Le bâtiment est chauffé, éclairé, catalogué, et vide. (Scénario de fiction : déclin de la recherche directe.)" } },
    ],
    exits: [{ x: 800, to: 'c4-ville', label: 'Centre-ville' }],
  },

  'c4-admin': {
    chapter: 4, year: 2046, world: 'B', sky: 'interieurB',
    name: 'Centre administratif AURA Civic', lieu: 'Guichet des décisions automatisées',
    w: 760, groundY: 150, back: 24,
    props: [
      p('sas', 30), p('terminal', 120), p('terminal', 170), p('banccyan', 240),
      p('terminal', 330), p('holopub', 420), p('banccyan', 500), p('terminal', 580),
      p('sas', 680),
    ],
    actors: [
      { id: 'adeyemi', sprite: 'passant', x: 270, talk: 'c4-adeyemi', label: 'Mme Adeyemi' },
      { id: 'voss', sprite: 'voss', x: 620, talk: 'c4-voss', label: 'Conseillère Dara Voss' },
    ],
    aura: { x: 430 },
    things: [
      { id: 'c4-decision', x: 336, t: 'clue', icon: 'shield', label: 'Dossier « inéligible »', preuve: 'adeyemi',
        note: { section: 'solutions', texte: "Le refus s'appuie sur un revenu de 2039, jamais mis à jour. Le système n'a pas menti : il a calculé juste sur une donnée fausse. Ce qui manque, c'est un droit de recours devant un humain. (Solution : transparence, explication, appel.)" } },
      { id: 'c4-equilibre', x: 690, t: 'read', icon: 'file', label: 'Projet Équilibre',
        lire: "« Projet Équilibre — suppression de l'examen humain obligatoire pour l'allocation des ressources. Justification : aucune défaillance significative constatée à Elmstead. Vote de l'Assemblée civique : vendredi. »" },
    ],
    exits: [{ x: 10, to: 'c4-ville', label: 'Centre-ville' }, { x: 740, to: 'c4-archive', label: 'Archive restreinte' }],
  },

  'c4-archive': {
    chapter: 4, year: 2046, world: 'B', sky: 'nuit',
    name: 'Archive numérique restreinte', lieu: 'Chambre froide des données · nuit',
    w: 620, groundY: 150, back: 25,
    props: [p('sas', 20), p('terminal', 120, { off: true }), p('terminal', 170, { off: true }), p('terminal', 300), p('terminal', 420, { off: true }), p('etagerevide', 520), p('etagerevide', 556)],
    aura: { x: 320 },
    things: [
      { id: 'c4-porte', x: 306, t: 'puzzle', puzzle: 'archive', icon: 'lock', label: 'Terminal verrouillé' },
    ],
    exits: [{ x: 10, to: 'c4-admin', label: 'Centre administratif' }],
  },

  'c4-ecole': {
    chapter: 4, year: 2046, world: 'B', sky: 'interieurB',
    name: "« Centre d'apprentissage Elmstead »", lieu: "L'école de 2006, quarante ans plus tard",
    w: 820, groundY: 150, back: 6,
    props: [
      p('pupitreauto', 60), p('pupitreauto', 110), p('pupitreauto', 160),
      p('terminal', 240), p('etagerevide', 330), p('banccyan', 420),
      p('pupitreauto', 500), p('pupitreauto', 550), p('etagerevide', 650), p('carton', 740),
    ],
    actors: [{ id: 'thomas84', sprite: 'thomas-84', x: 300, talk: 'c4-thomas', label: 'M. Thomas, 84 ans' }],
    things: [
      { id: 'c4-jarre', x: 306, t: 'clue', icon: 'bulb', label: 'Le bocal à pourquoi', preuve: 'jarre',
        note: { section: 'souvenirs', texte: "Il l'a gardé quarante ans. Il est vide depuis 2043 : plus personne ne dépose de question, parce que plus personne n'en reste sans réponse assez longtemps pour l'écrire." } },
      { id: 'c4-spirale', x: 745, t: 'clue', icon: 'sparkle', label: 'Une porte marquée', preuve: 'porte-spirale', mode: 'human',
        note: { section: 'decouvertes', texte: "Au fond du couloir, une porte de cave peinte par-dessus. Sous la peinture écaillée : une spirale ouverte, gravée dans le bois." } },
      { id: 'c4-sous-sol', x: 760, t: 'puzzle', puzzle: 'boite', icon: 'unlock', label: 'Descendre au sous-sol', need: 'porte-spirale' },
    ],
    exits: [{ x: 10, to: 'c4-ville', label: 'Centre-ville' }],
  },

  'c4-audience': {
    chapter: 4, year: 2034, world: 'B', sky: 'interieur',
    name: 'Audience publique sur l\'eau', lieu: 'Souvenir jouable · printemps 2034',
    w: 660, groundY: 150, back: 26,
    props: [p('tableau', 40), p('pupitre', 160), p('pupitre', 210), p('pupitre', 290), p('pupitre', 340), p('bureau', 440), p('banc', 540)],
    actors: [{ id: 'sam34', sprite: 'sam-50', x: 460, talk: 'c4-sam34', label: 'Sam, commis aux registres' }],
    aura: { x: 120 },
    things: [
      { id: 'c4-capteur', x: 180, t: 'clue', icon: 'gauge', label: 'Le relevé du capteur', preuve: 'capteur',
        note: { section: 'preuves', texte: "Capteur 14-B, Vieux Quartier : « 0.00 m³ » pendant onze jours. Le même mois, les compteurs manuels relevés à la main indiquent 612 m³. Le capteur était débranché ; FlowPlan a lu « zéro consommation » et coupé." } },
      { id: 'c4-minutes', x: 450, t: 'clue', icon: 'file', label: 'Le procès-verbal', preuve: 'minutes',
        note: { section: 'preuves', texte: "« Audience publique du 18 avril 2034. Décision de FlowPlan annulée par le comité d'examen humain. Signé : D. Voss, S. Brandt, A. (hydrologie). » Trois signatures, un tampon de la mairie." } },
    ],
    exits: [],
  },

  /* ======================= CHAPITRE 5 — 2046 ======================= */
  'c5-plaza': {
    chapter: 5, year: 2046, world: 'B', sky: 'aube',
    name: 'Esplanade de l\'Assemblée civique', lieu: 'Aube du vote',
    sol: 'dalle',
    w: 900, groundY: 150, back: 27,
    props: [
      p('tour', -12, { h: 120, w: 48 }), p('banccyan', 140), p('holopub', 220),
      p('terminal', 300), p('banccyan', 380), p('drone', 440), p('tour', 500, { h: 150, w: 56 }),
      p('banccyan', 620), p('vehiculeauto', 700), p('terminal', 800), p('tour', 850, { h: 100, w: 44 }),
    ],
    actors: [
      { id: 'maya5', sprite: 'maya-50', x: 360, talk: 'c5-maya', label: 'Maya Reyes' },
      { id: 'sam5', sprite: 'sam-50', x: 580, talk: 'c5-sam', label: 'Sam Brandt' },
      { id: 'enfant', sprite: 'enfant', x: 760, talk: 'c5-enfant', label: 'Une enfant' },
    ],
    things: [],
    exits: [{ x: 880, to: 'c5-chambre', label: "Entrer dans l'hémicycle" }],
  },

  'c5-chambre': {
    chapter: 5, year: 2046, world: 'B', sky: 'interieurB',
    name: 'Hémicycle de l\'Assemblée civique', lieu: 'Mission finale · rétablir l\'équilibre',
    w: 700, groundY: 150, back: 28,
    props: [
      p('terminal', 40), p('pupitre', 140), p('pupitre', 190), p('pupitre', 240),
      p('pupitre', 330), p('pupitre', 380), p('pupitre', 430), p('banccyan', 530), p('terminal', 620),
    ],
    actors: [
      { id: 'voss5', sprite: 'voss', x: 240, talk: 'c5-voss', label: 'Conseillère Voss' },
      { id: 'thomas5', sprite: 'thomas-84', x: 460, talk: 'c5-thomas', label: 'M. Thomas' },
    ],
    aura: { x: 340 },
    things: [
      { id: 'c5-final', x: 350, t: 'puzzle', puzzle: 'finale', icon: 'trophy', label: 'Interface AURA Civic' },
    ],
    exits: [{ x: 10, to: 'c5-plaza', label: 'Esplanade' }],
  },
};

/* ---------- Chapitres : le bloc de cinq (section 10.1) ---------- */

export const CHAPITRES = [
  {
    n: 0, titre: 'Prologue — La réponse qui n\'existait pas', annees: '2046',
    depart: 'p-archive', theme: 'Une archive complète qui a oublié quelque chose',
    objectifs: [
      { id: 'pro-1', texte: 'Marcher jusqu\'au terminal et interroger AURA', fait: (f) => f.has('prologue-fait') },
    ],
    fin: (f) => f.has('prologue-fait'),
  },
  {
    n: 1, titre: 'Le Commencement', annees: '2006-2012',
    depart: 'c1-maison', theme: "Accès à l'information et fracture numérique",
    developpement: "Les ordinateurs arrivent à l'école, la bibliothèque reste la source principale, les téléphones ne font qu'appeler.",
    probleme: "Tout le monde n'a pas le même accès à l'information, et comparer deux sources demande du temps et des jambes.",
    consequences: "À travail égal, les élèves n'ont pas les mêmes chances ; une explication plausible peut passer pour la bonne faute de vérification.",
    solutions: [
      'Des bibliothèques et des ressources éducatives accessibles',
      'Un accès au matériel informatique abordable et partagé',
      'Une éducation numérique de base, pour diagnostiquer avant de racheter',
      'Comparer et dater ses sources avant de conclure',
    ],
    type: 'documente',
    objectifs: [
      { id: 'c1-1', texte: 'Parler à Gran Iris et recevoir le carnet', fait: (f) => f.has('vu:c1-carnet') },
      { id: 'c1-2', texte: 'Recevoir la mission de M. Thomas', fait: (f) => f.has('mission-plantes') },
      { id: 'c1-3', texte: 'Enquêter au parc (3 indices minimum)', fait: (f) => f.count('preuve') >= 3 },
      { id: 'c1-4', texte: 'Chercher à la bibliothèque', fait: (f) => f.has('preuve:livre-sol') || f.has('preuve:livre-sec') },
      { id: 'c1-5', texte: 'Présenter votre explication à la classe', fait: (f) => f.has('ch1-fini') },
    ],
    fin: (f) => f.has('ch1-fini'),
  },
  {
    n: 2, titre: 'La Connexion', annees: '2012-2020',
    depart: 'c2-chambre', theme: 'Réseaux sociaux, désinformation, distraction',
    developpement: 'Smartphones, messageries, réseaux sociaux, recherche instantanée, vidéo.',
    probleme: "L'information va plus vite que la vérification : une photo sortie de son contexte devient une vérité partagée.",
    consequences: "Maya est accusée pour une image prise un autre jour ; les liens directs s'effritent derrière les écrans.",
    solutions: [
      "Remonter à la source avant de partager",
      'Vérifier les faits auprès de sources fiables et datées',
      'Signaler le harcèlement et soutenir la personne visée',
      'Protéger ses données et garder du temps hors écran',
    ],
    type: 'documente',
    objectifs: [
      { id: 'c2-1', texte: 'Interroger les témoins au lycée', fait: (f) => f.count('temoin') >= 2 },
      { id: 'c2-2', texte: 'Entrer dans Le Flux et remonter à la source', fait: (f) => f.has('source-trouvee') },
      { id: 'c2-3', texte: 'Décider comment rétablir la vérité', fait: (f) => f.has('ch2-fini') },
      { id: 'c2-4', texte: "2019 · recevoir l'héritage de Gran Iris", fait: (f) => f.has('cle-iris') },
    ],
    fin: (f) => f.has('cle-iris'),
  },
  {
    n: 3, titre: 'La Révolution', annees: '2020-2026',
    depart: 'c3-campus', theme: 'IA générative, éducation, sur-dépendance',
    developpement: "AURA résume, explique, rédige. Elle est sincère, utile, et parfois inexacte.",
    probleme: "Une réponse fluide et confiante peut être fausse ; obtenir le résultat sans comprendre le raisonnement devient la norme.",
    consequences: "Un devoir brillant contient une référence inventée ; l'habitude de ne plus vérifier s'installe sans que personne ne la décide.",
    solutions: [
      "Essayer d'abord, demander ensuite",
      'Vérifier les affirmations importantes et les références',
      "Demander à l'IA ses sources et ses limites",
      "Déclarer l'usage de l'IA ; garder la créativité du côté humain",
    ],
    type: 'documente',
    objectifs: [
      { id: 'c3-1', texte: 'Rencontrer AURA à la résidence', fait: (f) => f.has('lieu:c3-residence') },
      { id: 'c3-2', texte: 'Traiter le devoir parfait', fait: (f) => f.has('devoir-fait') },
      { id: 'c3-3', texte: 'Vérifier les sources à la bibliothèque', fait: (f) => f.has('preuve:registre') },
      { id: 'c3-4', texte: 'Le basculement : le carnet contre AURA (2026)', fait: (f) => f.has('preuve:contradiction') },
    ],
    fin: (f) => f.has('preuve:contradiction'),
  },
  {
    n: 4, titre: 'La Dépendance', annees: '2026-2046',
    depart: 'c4-ville', theme: 'Dépendance excessive aux systèmes intelligents',
    developpement: "Transports, soins, éducation, allocation des ressources : tout fonctionne, proprement et silencieusement.",
    probleme: "L'audience de 2034 a disparu des registres. Pas effacée : résumée, compressée, puis déclassée en « catégorie inexistante ».",
    consequences: "Une ville s'apprête à supprimer l'examen humain au motif qu'aucune défaillance n'a jamais eu lieu — parce que la trace de la défaillance a été rangée.",
    solutions: [
      'Garder un examen humain sur les décisions importantes',
      'Exiger des systèmes explicables et auditables',
      'Former au raisonnement et à la vérification, pas seulement à la bonne réponse',
      'Protéger les lieux de rencontre et le droit de recours',
    ],
    type: 'fiction',
    objectifs: [
      { id: 'c4-1', texte: 'Relever les incohérences des registres publics', fait: (f) => f.has('preuve:registre-public') },
      { id: 'c4-2', texte: "Retrouver M. Thomas à l'ancienne école", fait: (f) => f.has('preuve:jarre') },
      { id: 'c4-3', texte: 'Revivre le souvenir de 2034', fait: (f) => f.has('preuve:minutes') },
      { id: 'c4-4', texte: "Obtenir l'accès à l'archive restreinte", fait: (f) => f.has('archive-fait') },
      { id: 'c4-5', texte: 'Ouvrir la boîte 7 au sous-sol', fait: (f) => f.has('ch4-fini') },
    ],
    fin: (f) => f.has('ch4-fini'),
  },
  {
    n: 5, titre: 'Le Choix', annees: '2046',
    depart: 'c5-plaza', theme: 'Une relation responsable entre humains et IA',
    developpement: "Alex a les preuves, la méthode de Gran Iris, et une assemblée qui vote dans une heure.",
    probleme: "Il ne suffit pas d'avoir raison : il faut rendre la vérification possible pour tout le monde, tout le temps.",
    consequences: "Selon ce que le joueur a pratiqué pendant quarante ans, la ville choisit le confort, le refus, ou l'équilibre.",
    solutions: [
      'Responsabilité humaine sur les décisions importantes',
      'Une éducation qui développe la pensée critique',
      'Des systèmes transparents et responsables',
      "Un accès équitable aux bénéfices de la technologie",
      'Une technologie qui soutient la créativité et les liens humains',
    ],
    type: 'fiction',
    objectifs: [
      { id: 'c5-1', texte: "Parler à celles et ceux qui vous ont accompagné", fait: (f) => f.count('c5-parle') >= 2 },
      { id: 'c5-2', texte: 'Relever les cinq défis devant AURA Civic', fait: (f) => f.has('finale-fait') },
    ],
    fin: (f) => f.has('finale-fait'),
  },
];

export const CHAPITRE_BY_N = Object.fromEntries(CHAPITRES.map((c) => [c.n, c]));
