// Les huit salles du musée. Les liens « causes » définissent seuls l'ordre de
// déblocage : la chronologie place les salles sur la frise, la causalité les ouvre.

export const NODES = [
  {
    id: 'cloud',
    year: 2006,
    code: 'H01',
    title: 'Le cloud computing',
    short: 'Louer des serveurs à la demande',
    status: 'reel',
    era: '2006',
    eraLabel: 'Interface Web 2.0',
    causes: [],
    lane: 0,
    game: { title: 'Réparer le cluster', genre: 'Puzzle de débogage technique' },
    fiche: {
      intro:
        "En mars 2006, Amazon Web Services ouvre S3 (stockage), puis EC2 en août : n'importe qui peut louer des serveurs et de l'espace disque à la minute, par une simple requête.",
      probleme:
        "Chaque entreprise devait acheter, installer et surveiller ses propres serveurs, souvent inutilisés la nuit et saturés aux heures de pointe.",
      solution:
        "Une infrastructure mutualisée, élastique et facturée à l'usage : on ajoute ou retire des machines en quelques secondes.",
      impact:
        "Startups, streaming, applications mobiles… et surtout la puissance de calcul massive qui permettra d'entraîner les IA de la décennie suivante.",
      acteurs: 'Amazon Web Services, puis Google, Microsoft, OVHcloud…',
    },
  },
  {
    id: 'crispr',
    year: 2012,
    code: 'H02',
    title: 'CRISPR-Cas9',
    short: "Des ciseaux programmables pour l'ADN",
    status: 'reel',
    era: '2012',
    eraLabel: 'Interface design plat',
    causes: [],
    lane: 2,
    game: { title: 'Édition minimale', genre: 'Puzzle de séquences sous contraintes' },
    fiche: {
      intro:
        "En 2012, Emmanuelle Charpentier et Jennifer Doudna montrent qu'un système de défense bactérien, CRISPR-Cas9, peut être programmé pour couper l'ADN à un endroit précis. Prix Nobel de chimie 2020.",
      probleme:
        "Certaines maladies génétiques viennent d'une seule « lettre » erronée de l'ADN, et modifier l'ADN était lent, coûteux et imprécis.",
      solution:
        "Un ARN guide conduit l'enzyme Cas9 vers la séquence ciblée, à côté d'un motif « PAM » (NGG). La coupure permet de corriger ou désactiver un gène.",
      impact:
        "Recherche accélérée dans tous les laboratoires, premières thérapies (drépanocytose, 2023), cultures plus résistantes.",
      acteurs: 'Emmanuelle Charpentier, Jennifer Doudna et de nombreuses équipes',
    },
  },
  {
    id: 'alphago',
    year: 2016,
    code: 'H03',
    title: 'AlphaGo',
    short: "Une IA bat le champion du monde de go",
    status: 'reel',
    era: '2016',
    eraLabel: 'Interface Material',
    causes: [],
    lane: 1,
    game: { title: 'Partie de go 9×9', genre: 'Jeu de stratégie' },
    fiche: {
      intro:
        "En mars 2016 à Séoul, AlphaGo (DeepMind) bat Lee Sedol 4 à 1. Son 37e coup de la deuxième partie, jugé « impossible » par les experts, entre dans l'histoire.",
      probleme:
        "Le go compte plus de positions possibles que d'atomes dans l'univers observable : impossible de tout calculer, comme on le faisait aux échecs.",
      solution:
        "Des réseaux de neurones (un pour proposer les coups, un pour évaluer les positions) guidant une recherche arborescente Monte-Carlo, entraînés sur des parties humaines puis contre eux-mêmes.",
      impact:
        "La preuve que l'apprentissage profond peut maîtriser l'intuition. Les mêmes idées ont mené à AlphaFold (structure des protéines, 2021).",
      acteurs: 'DeepMind (Demis Hassabis, David Silver et leurs équipes)',
    },
  },
  {
    id: 'llm',
    year: 2022,
    code: 'H04',
    title: "L'IA générative (ChatGPT)",
    short: 'Des machines qui écrivent et dialoguent',
    status: 'reel',
    era: '2022',
    eraLabel: 'Interface douce et arrondie',
    causes: ['cloud', 'alphago'],
    lane: 1,
    game: { title: "Optimiseur d'architecture", genre: "Puzzle d'optimisation" },
    fiche: {
      intro:
        "Le 30 novembre 2022, OpenAI ouvre ChatGPT au public : 100 millions d'utilisateurs en deux mois. Il repose sur l'architecture Transformer (2017) entraînée sur d'immenses corpus de texte.",
      probleme:
        "Écrire, traduire, résumer ou programmer demande du temps et de l'expertise, souvent sur des tâches répétitives.",
      solution:
        "Des grands modèles de langage (LLM), entraînés sur des milliers de processeurs graphiques dans le cloud, capables de générer du texte, du code, des images.",
      impact:
        "Une révolution des usages… et de nouveaux défis : désinformation, énergie consommée par les datacenters, place du travail humain.",
      acteurs: 'OpenAI, puis Anthropic, Google, Mistral AI, Meta…',
    },
    because: "Le cloud fournit la puissance de calcul ; AlphaGo prouve que l'apprentissage profond à grande échelle fonctionne.",
  },
  {
    id: 'ocean',
    year: 2031,
    code: 'F01',
    title: 'Les datacenters sous-marins',
    short: "Refroidir l'IA avec l'océan",
    status: 'projection',
    era: '2031',
    eraLabel: 'Interface abyssale',
    causes: ['llm'],
    lane: 0,
    game: { title: 'Grand Bleu', genre: 'Puzzle de placement' },
    fiche: {
      intro:
        "Projection. En 2031, l'explosion de l'IA fait bondir la consommation d'électricité et d'eau douce des datacenters. L'humanité les immerge au large, alimentés par l'éolien en mer.",
      probleme:
        "Les datacenters terrestres consomment énormément d'énergie pour se refroidir et puisent dans l'eau douce, au moment où le climat se réchauffe.",
      solution:
        "Des capsules étanches posées sur le fond marin, refroidies passivement par l'eau froide et branchées sur l'éolien offshore, loin des récifs fragiles.",
      impact:
        "Moins d'eau douce consommée, moins d'énergie de refroidissement, des serveurs plus fiables… à condition de protéger la biodiversité marine.",
      acteurs: "Inspiré du vrai projet Natick (Microsoft, 2018, au large des Orcades)",
    },
    because: "L'essor de l'IA a créé un problème climatique : il fallait refroidir le calcul autrement.",
  },
  {
    id: 'societe',
    year: 2035,
    code: 'F02',
    title: 'Le Pacte du temps libre',
    short: "Partager les fruits de l'automatisation",
    status: 'projection',
    era: '2035',
    eraLabel: 'Interface civique',
    causes: ['llm'],
    lane: 1,
    game: { title: 'Le Conseil 2035', genre: 'Simulation de société' },
    fiche: {
      intro:
        "Projection. Vers 2035, l'IA et les robots accomplissent une grande partie du travail. Plutôt que de laisser la richesse se concentrer, la société choisit de la partager.",
      probleme:
        "Quand les machines produisent l'essentiel, beaucoup de métiers disparaissent : chômage, inégalités et perte de sens menacent la cohésion.",
      solution:
        "Un dividende de l'automatisation, une propriété collective des IA, un revenu universel, la réduction du temps de travail et des communs pour s'engager.",
      impact:
        "Du temps libéré pour apprendre, créer, soigner et participer à la vie démocratique.",
      acteurs: 'Assemblées citoyennes, coopératives, syndicats, États',
    },
    because: "L'IA a rendu une grande partie du travail humain inutile : il fallait réinventer le partage.",
  },
  {
    id: 'axolotl',
    year: 2040,
    code: 'F03',
    title: 'La régénération humaine',
    short: "Le secret de l'axolotl",
    status: 'projection',
    era: '2040',
    eraLabel: 'Interface bio-organique',
    causes: ['llm', 'crispr'],
    lane: 2,
    game: { title: 'Le code de la régénération', genre: 'Puzzle de programmation biologique' },
    fiche: {
      intro:
        "Projection. L'axolotl, une salamandre mexicaine, régénère ses pattes, sa moelle épinière et même une partie de son cœur sans cicatrice. Son génome, dix fois plus long que le nôtre, a été séquencé en 2018.",
      probleme:
        "Chez l'humain, une blessure grave laisse une cicatrice : les tissus perdus ne repoussent pas.",
      solution:
        "En 2040, des IA analysent le génome de l'axolotl et identifient l'enchaînement de signaux qui permet la repousse ; l'édition génétique permet d'en activer l'équivalent humain, temporairement.",
      impact:
        "Des tissus et des organes régénérés plutôt que greffés.",
      acteurs: "Fiction prospective inspirée de la recherche réelle sur l'axolotl",
    },
    because: "L'IA décode le génome géant de l'axolotl, CRISPR permet d'en appliquer les leçons.",
  },
  {
    id: 'cite',
    year: 2046,
    code: 'F04',
    title: 'La Cité 2046',
    short: 'Climat, société, santé : tout se rejoint',
    status: 'projection',
    era: '2046',
    eraLabel: 'Interface hologramme',
    causes: ['ocean', 'societe', 'axolotl'],
    lane: 1,
    game: { title: 'Bâtir la Cité', genre: 'Puzzle de construction' },
    fiche: {
      intro:
        "Projection. En 2046, les trois réponses (calcul sobre, partage du temps, médecine régénérative) se rejoignent dans une ville conçue avec ses habitants.",
      probleme:
        "Loger tout le monde sans dépasser les limites de la planète, en gardant la santé et le lien social.",
      solution:
        "Une cité autonome en énergie, en eau et en partie en nourriture, où chaque quartier a accès aux soins et aux communs.",
      impact:
        "Le futur entrevu pendant ce voyage : il ne reste plus qu'à le construire.",
      acteurs: 'Toutes et tous',
    },
    because: "Une société qui respire, qui partage et qui se soigne peut enfin bâtir la cité idéale.",
  },
];

export const NODE_BY_ID = Object.fromEntries(NODES.map((n) => [n.id, n]));

export const consequencesOf = (id) => NODES.filter((n) => n.causes.includes(id));

export const STATUS_LABEL = {
  reel: 'Réel',
  projection: 'Projection',
};

/* ==========================================================================
   LE NŒUD ISOLÉ

   « La dernière pensée humaine » n'entre pas dans le graphe des huit salles :
   aucune cause ne l'ouvre, aucune conséquence n'en sort. Il traverse pourtant
   les quarante années de la frise, de 2006 à 2046, en parallèle de tout le
   reste — une salle annexe, toujours ouverte, qui ne compte pas dans la
   progression du musée (route : #/annexe).
   ========================================================================== */

export const ISOLATED = {
  id: 'pensee',
  route: 'annexe',
  code: 'H00',
  year: null,
  span: [2006, 2046],
  title: 'La dernière pensée humaine',
  short: 'Quarante ans de technologie, vus par une personne',
  status: 'isole',
  era: 'pensee',
  eraLabel: 'Interface pixel, 320 × 180',
  causes: [],
  game: { title: 'La dernière pensée humaine', genre: 'Aventure pixel 2D · 5 chapitres' },
  fiche: {
    intro:
      "Une aventure pixel 2D en cinq chapitres, de 2006 à 2046. Le joueur suit Alex, de dix à cinquante ans, dans la petite ville d'Elmstead : l'arrivée des ordinateurs à l'école, les réseaux sociaux, l'IA générative, puis une ville de 2046 qui fonctionne admirablement — et dans laquelle une audience publique de 2034, à laquelle Alex a participé, n'a jamais eu lieu.",
    probleme:
      "Que devient une société quand les gens cessent de questionner ce qui les entoure ? Le problème n'est pas la puissance des machines : c'est que les occasions de s'exercer à raisonner se raréfient, décision commode après décision commode.",
    solution:
      "Une mécanique à deux modes — mode humain (observation, carnet, détails cachés) et mode IA (résumés, suggestions, indice de confiance) — et un système de pensée critique à cinq attributs qui mesure des habitudes, pas une intelligence. Utiliser l'IA ne fait rien baisser ; accepter sans vérifier, de façon répétée, oui.",
    impact:
      "Trois fins, selon ce que le joueur a réellement pratiqué pendant quarante ans : la délégation confortable, le refus de tous les outils, ou un cadre de collaboration responsable. La troisième ne s'obtient pas en choisissant la bonne dernière réplique.",
    acteurs: "Alex, Gran Iris Calloway, M. Thomas, Sam Brandt, Maya Reyes, la conseillère Dara Voss, et AURA",
  },
  because:
    "Rien ne l'ouvre et rien n'en découle : c'est le seul nœud du musée que la causalité ne commande pas. Il raconte les mêmes quarante ans que la frise, du point de vue d'une seule personne.",
};

/* ==========================================================================
   LES QUÊTES ANNEXES

   À gauche du parcours principal : ce qui ne tient pas dans la chaîne causale
   des huit salles. La dernière pensée humaine (le nœud isolé du musée) et les
   défis annexes de l'équipe, qui vivent sur leurs propres sites — on quitte
   alors le musée, et le lien le dit.
   ========================================================================== */

export const QUETES_ANNEXES = [
  {
    id: 'pensee',
    href: '#/annexe',
    externe: false,
    icone: 'book',
    titre: ISOLATED.title,
    meta: '2006 → 2046 · Aventure pixel 2D',
    desc: "Le nœud isolé du musée : aucune cause ne l'ouvre, rien n'en découle. Les mêmes quarante ans, vus par une seule personne.",
  },
  {
    id: 'cyber',
    href: 'https://ysfffff-l.github.io/cybersecurity/index.html',
    externe: true,
    icone: 'terminal',
    titre: 'Cyber Escape Challenge',
    meta: 'Défi annexe · cybersécurité',
    desc: "Le défi cybersécurité de l'équipe, sur son propre site.",
  },
  {
    id: 'pingouin',
    href: 'https://aziz-mgr.github.io/nuit-de-l-info-penguin-/',
    externe: true,
    icone: 'penguin',
    titre: 'Le pingouin prend la page !',
    meta: 'Défi annexe · le pingouin s’invite',
    desc: "Le défi du pingouin, sur son propre site.",
  },
];
