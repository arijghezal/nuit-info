// Incidents du mini-jeu « Réparer le cluster ».
// Chaque scénario fournit des fichiers de configuration YAML (éditables), des journaux
// et les conditions réelles du trafic. Le simulateur (sim.js) évalue n'importe quelle config.

const services = ({ repliques = 3, cpu = 1, mem = 2, noeuds = '[noeud-1, noeud-2, noeud-3]', auto = false, min = 2, max = 6, cible = 70, limite = 0 } = {}) => `# Service API déployé sur le cluster
# capacité d'une réplique : environ 350 requêtes/s par vCPU
api:
  image: billetterie/api:4.2.1
  repliques: ${repliques}
  cpu: ${cpu}              # vCPU par réplique
  memoire_go: ${mem}
  noeuds: ${noeuds}
  autoscaling:
    actif: ${auto}
    min: ${min}
    max: ${max}
    cible_cpu: ${cible}       # % d'utilisation CPU visé
  limite_requetes_par_ip: ${limite}   # requêtes/s max par adresse IP (0 = illimité)
`;

const lb = ({ actif = true, chemin = '/sante', cibles = '[noeud-1, noeud-2, noeud-3]' } = {}) => `# Load balancer public (HTTPS)
ecoute: 443
health_check:
  actif: ${actif}
  chemin: ${chemin}
  intervalle_s: 10
cibles: ${cibles}
`;

const firewall = ({ pg = '10.0.1.0/24', ssh = '10.8.0.0/16' } = {}) => `# Règles de pare-feu entrantes
# Réseaux : 10.0.1.0/24 = nœuds du cluster · 10.8.0.0/16 = VPN des admins
regles:
  - nom: web
    port: 443
    source: 0.0.0.0/0
    cible: load-balancer
  - nom: ssh-admin
    port: 22
    source: ${ssh}
    cible: noeuds
  - nom: postgres
    port: 5432
    source: ${pg}
    cible: base-de-donnees
`;

const database = ({ pub = false, tls = true } = {}) => `# Base de données managée
moteur: postgres-16
acces_public: ${pub}      # adresse IP publique
tls: ${tls}
sauvegardes: quotidiennes
`;

const storage = ({ pub = false, chiffre = true } = {}) => `# Stockage objet
buckets:
  - nom: medias-site
    public: true           # images affichées sur le site
    chiffrement: true
    contenu: images-du-site
  - nom: exports-clients
    public: ${pub}
    chiffrement: ${chiffre}
    contenu: donnees-personnelles
`;

const iam = ({ marketing = '[stockage:lire]' } = {}) => `# Rôles et permissions
roles:
  - nom: api
    permissions: [stockage:lire, bdd:lire, bdd:ecrire]
  - nom: equipe-marketing
    permissions: ${marketing}
`;

const files = (o = {}) => ({
  'services.yaml': services(o.services),
  'load-balancer.yaml': lb(o.lb),
  'pare-feu.yaml': firewall(o.firewall),
  'base-de-donnees.yaml': database(o.database),
  'stockage.yaml': storage(o.storage),
  'iam.yaml': iam(o.iam),
});

export const SCENARIOS = [
  {
    id: 'fuite',
    title: 'Fuite de données',
    icon: 'eye',
    brief:
      "Un chercheur en sécurité nous écrit : des fichiers contenant les noms et adresses de nos clients sont téléchargeables par n'importe qui. Trouvez la faille, colmatez-la, sans casser le site.",
    traffic: { legit: 600, abusive: 0, abusiveIp: null },
    failed: [],
    budget: 260,
    files: files({ storage: { pub: true, chiffre: false }, iam: { marketing: '["*"]' } }),
    logs: [
      '[alerte]   bucket exports-clients : 1 482 téléchargements anonymes en 24 h',
      '[stockage] 03:12:44 GET  /exports-clients/clients-2026-11.csv 200 anonyme ip=45.83.64.12',
      '[stockage] 03:12:51 GET  /exports-clients/clients-2026-10.csv 200 anonyme ip=45.83.64.12',
      '[stockage] 03:13:02 LIST /exports-clients 200 anonyme ip=103.77.192.4',
      '[stockage] 03:13:05 GET  /medias-site/affiche-concert.webp 200 anonyme ip=90.12.34.56',
      '[iam]      02:58:10 role=equipe-marketing action=bdd:supprimer table=commandes AUTORISÉ',
      '[audit]    exports-clients : chiffrement au repos désactivé',
    ],
    hints: [
      'Ouvrez stockage.yaml : quel bucket contient des données personnelles et est public ?',
      "Les images du site (medias-site) doivent rester publiques, sinon le site s'affiche sans images.",
      "Le rôle equipe-marketing a la permission « * » : il peut tout faire, même supprimer des tables. Appliquez le moindre privilège.",
    ],
    tests: [
      { id: 'priv', label: "exports-clients n'est plus téléchargeable anonymement", check: (m) => !m.personalPublic },
      { id: 'chiffre', label: 'Les données personnelles sont chiffrées au repos', check: (m) => m.personalEncrypted },
      { id: 'iam', label: 'Moindre privilège : aucun rôle ne possède « * »', check: (m) => !m.iamWildcard },
      { id: 'medias', label: 'Le site affiche toujours ses images', check: (m) => m.mediasPublic },
      { id: 'dispo', label: 'Disponibilité ≥ 99,5 %', check: (m) => m.availability >= 99.5 },
    ],
  },
  {
    id: 'surcharge',
    title: 'Service surchargé',
    icon: 'gauge',
    brief:
      "Soir de mise en vente des billets du concert : le site répond en plusieurs secondes et beaucoup de visiteurs reçoivent des erreurs 504. Le budget mensuel est plafonné à 400 €.",
    traffic: { legit: 1300, abusive: 1600, abusiveIp: '203.0.113.66' },
    failed: [],
    budget: 400,
    files: files({ services: { repliques: 2 } }),
    logs: [
      '[lb]  20:02:11 p95 = 4 830 ms · 31 % de réponses 504 Gateway Timeout',
      '[api] 20:02:12 noeud-1 CPU 100 % · noeud-2 CPU 100 % · noeud-3 CPU 0 %',
      '[lb]  20:02:13 top IP : 203.0.113.66 → 1 612 req/s (user-agent: scraper-bot/2.1)',
      '[lb]  20:02:13 top IP : 90.12.34.56  →    14 req/s (Firefox)',
      '[lb]  20:02:13 top IP : 78.40.11.9   →    11 req/s (Safari)',
      '[lb]  20:02:14 trafic légitime estimé : ~1 300 req/s',
      '[api] 20:02:15 autoscaling désactivé, 2 répliques fixes',
    ],
    hints: [
      "Un seul robot envoie plus de requêtes que tous les humains réunis. Une limite de requêtes par IP réglerait une partie du problème… mais trop basse, elle bloquerait aussi des humains derrière un réseau d'entreprise (~40 req/s).",
      "Chaque réplique traite environ 350 req/s par vCPU. Visez une utilisation CPU sous 80 % pour garder une latence correcte.",
      "L'autoscaling ajuste le nombre de répliques au trafic, entre min et max. Surveillez le coût !",
    ],
    tests: [
      { id: 'dispo', label: 'Disponibilité ≥ 99,5 %', check: (m) => m.availability >= 99.5 },
      { id: 'lat', label: 'Latence p95 < 300 ms', check: (m) => m.p95 < 300 },
      { id: 'cout', label: 'Coût ≤ 400 € / mois', check: (m) => m.cost <= 400 },
      { id: 'ha', label: 'Au moins 2 répliques (tolérance aux pannes)', check: (m) => m.liveReplicas >= 2 },
    ],
  },
  {
    id: 'panne',
    title: 'Nœud en panne',
    icon: 'server',
    brief:
      "Depuis 4 h 10 du matin, environ un tiers des visiteurs reçoit une erreur 502. Personne n'a touché à l'application. Trouvez la machine fautive et rendez le cluster résilient.",
    traffic: { legit: 600, abusive: 0, abusiveIp: null },
    failed: ['noeud-2'],
    budget: 260,
    files: files({ lb: { actif: false, chemin: '/health' } }),
    logs: [
      '[noeud-2] 04:09:58 kernel: EXT4-fs error (device sda1): disque plein',
      "[noeud-2] 04:10:02 kubelet: arrêt du service, plus d'espace disque",
      '[lb]      04:10:15 502 Bad Gateway cible=noeud-2 (33 % des requêtes)',
      '[api]     04:10:20 GET /sante 200 OK (noeud-1)',
      '[api]     04:10:20 GET /sante 200 OK (noeud-3)',
      '[api]     04:10:21 GET /health 404 Not Found (noeud-1)',
      '[lb]      health_check désactivé le 12/11 par jdupont : « trop de bruit dans les logs »',
    ],
    hints: [
      "Le load balancer envoie encore du trafic à noeud-2, qui est en panne. Pourquoi ne s'en rend-il pas compte ?",
      "Réactivez le health check… mais regardez bien les logs : quelle route de santé l'application expose-t-elle vraiment ?",
      "Pour garder 2 répliques saines, vous pouvez aussi retirer noeud-2 de la liste des nœuds du service api.",
    ],
    tests: [
      { id: 'dispo', label: 'Disponibilité ≥ 99,5 %', check: (m) => m.availability >= 99.5 },
      { id: 'n2', label: "Plus aucune requête n'est envoyée à noeud-2", check: (m) => !m.routedToFailed },
      { id: 'hc', label: 'Les pannes sont détectées automatiquement (health check valide)', check: (m) => m.healthCheckValid },
      { id: 'ha', label: 'Au moins 2 répliques saines', check: (m) => m.liveReplicas >= 2 },
    ],
  },
  {
    id: 'bdd',
    title: 'Base de données exposée',
    icon: 'database',
    brief:
      "Le fournisseur cloud signale des milliers de tentatives de connexion à notre base PostgreSQL depuis Internet. Fermez les accès inutiles sans couper l'application.",
    traffic: { legit: 600, abusive: 0, abusiveIp: null },
    failed: [],
    budget: 260,
    files: files({ firewall: { pg: '0.0.0.0/0', ssh: '0.0.0.0/0' }, database: { pub: true, tls: false } }),
    logs: [
      '[postgres] 01:14:09 FATAL: password authentication failed for user "postgres" ip=185.220.101.47',
      '[postgres] 01:14:09 FATAL: password authentication failed for user "admin" ip=185.220.101.47',
      '[postgres] 01:14:10 FATAL: password authentication failed for user "root" ip=45.155.205.3',
      '[postgres] 01:14:11 connexion acceptée ip=10.0.1.11 (api) ssl=off',
      '[sshd]     01:15:30 Failed password for root from 141.98.11.20 port 51122',
      '[alerte]   4 812 tentatives de connexion externes en 1 h sur le port 5432',
    ],
    hints: [
      "La règle « postgres » du pare-feu autorise 0.0.0.0/0, c'est-à-dire tout Internet. Seuls les nœuds du cluster (10.0.1.0/24) en ont besoin.",
      "Ne supprimez pas la règle : l'API ne pourrait plus joindre sa base ! Restreignez la source.",
      'Pensez aussi à base-de-donnees.yaml (accès public, chiffrement TLS) et au SSH, réservé au VPN des admins (10.8.0.0/16).',
    ],
    tests: [
      { id: 'pg', label: 'PostgreSQL est injoignable depuis Internet', check: (m) => !m.dbExposed },
      { id: 'api', label: "L'API se connecte toujours à la base", check: (m) => m.apiReachesDb },
      { id: 'tls', label: 'Connexions à la base chiffrées (TLS)', check: (m) => m.dbTls },
      { id: 'ssh', label: 'SSH réservé au VPN des admins', check: (m) => !m.sshExposed },
      { id: 'dispo', label: 'Disponibilité ≥ 99,5 %', check: (m) => m.availability >= 99.5 },
    ],
  },
];
