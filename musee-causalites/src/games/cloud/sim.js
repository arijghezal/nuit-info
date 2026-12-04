// Simulateur de cluster : lit les fichiers YAML, vérifie leur validité, puis calcule
// disponibilité, latence, coût et posture de sécurité à partir du trafic du scénario.
import { load as yamlLoad } from 'js-yaml';

export const NODES = [
  { name: 'noeud-1', ip: '10.0.1.11' },
  { name: 'noeud-2', ip: '10.0.1.12' },
  { name: 'noeud-3', ip: '10.0.1.13' },
];
const RPS_PER_VCPU = 350;
const HEALTH_PATH = '/sante';
const PUBLIC_CLIENT_IP = '90.12.34.56';
const ATTACKER_IP = '185.220.101.47';
const PRICES = { vcpu: 28, memGo: 3.5, lb: 18, db: 95, storage: 12 };

// ---------- Réseau ----------
const ipToInt = (ip) => ip.split('.').reduce((a, b) => (a << 8) + Number(b), 0) >>> 0;
export function parseCidr(s) {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d{1,2})$/.exec(String(s).trim());
  if (!m) return null;
  const parts = m.slice(1, 5).map(Number);
  const bits = Number(m[5]);
  if (parts.some((p) => p > 255) || bits > 32) return null;
  const mask = bits === 0 ? 0 : (~0 << (32 - bits)) >>> 0;
  return { base: (ipToInt(parts.join('.')) & mask) >>> 0, mask, bits };
}
const cidrHas = (c, ip) => ((ipToInt(ip) & c.mask) >>> 0) === c.base;
const PRIVATE = ['10.0.0.0/8', '172.16.0.0/12', '192.168.0.0/16'].map(parseCidr);
const isPrivate = (c) => PRIVATE.some((p) => c.bits >= p.bits && ((c.base & p.mask) >>> 0) === p.base);

class ConfigError extends Error {
  constructor(file, message, line) {
    super(message);
    this.file = file;
    this.line = line;
  }
}

const asBool = (v, file, key) => {
  if (typeof v === 'boolean') return v;
  throw new ConfigError(file, `« ${key} » doit valoir true ou false (reçu : ${JSON.stringify(v)})`);
};
const asInt = (v, file, key, min, max) => {
  if (typeof v !== 'number' || !Number.isFinite(v) || Math.round(v) !== v)
    throw new ConfigError(file, `« ${key} » doit être un nombre entier (reçu : ${JSON.stringify(v)})`);
  if (v < min || v > max) throw new ConfigError(file, `« ${key} » doit être compris entre ${min} et ${max} (reçu : ${v})`);
  return v;
};
const asList = (v, file, key) => {
  if (Array.isArray(v)) return v.map(String);
  throw new ConfigError(file, `« ${key} » doit être une liste, par exemple [noeud-1, noeud-3]`);
};
const need = (obj, key, file) => {
  if (obj == null || typeof obj !== 'object' || !(key in obj)) throw new ConfigError(file, `clé manquante : « ${key} »`);
  return obj[key];
};

function parseAll(files) {
  const out = {};
  for (const [name, text] of Object.entries(files)) {
    try {
      out[name] = yamlLoad(text) ?? {};
    } catch (e) {
      throw new ConfigError(name, `YAML invalide : ${e.reason || e.message}`, e.mark ? e.mark.line + 1 : undefined);
    }
  }
  return out;
}

function sourcesOf(rule, file) {
  const raw = Array.isArray(rule.source) ? rule.source : [rule.source];
  return raw.map((s) => {
    const c = parseCidr(s);
    if (!c) throw new ConfigError(file, `source « ${s} » invalide dans la règle « ${rule.nom ?? '?'} » (format attendu : 10.0.1.0/24)`);
    return c;
  });
}

// ---------- Simulation ----------
export function simulate(files, scenario) {
  let cfg;
  try {
    cfg = parseAll(files);
    return run(cfg, scenario);
  } catch (e) {
    if (e instanceof ConfigError) return { ok: false, error: { file: e.file, message: e.message, line: e.line } };
    return { ok: false, error: { file: '?', message: String(e.message || e) } };
  }
}

function run(cfg, scenario) {
  const logs = [];
  const S = cfg['services.yaml'];
  const L = cfg['load-balancer.yaml'];
  const F = cfg['pare-feu.yaml'];
  const D = cfg['base-de-donnees.yaml'];
  const B = cfg['stockage.yaml'];
  const I = cfg['iam.yaml'];

  // --- services
  const api = need(S, 'api', 'services.yaml');
  const cpu = asInt(need(api, 'cpu', 'services.yaml'), 'services.yaml', 'cpu', 1, 16);
  const mem = asInt(need(api, 'memoire_go', 'services.yaml'), 'services.yaml', 'memoire_go', 1, 64);
  const allowed = asList(need(api, 'noeuds', 'services.yaml'), 'services.yaml', 'noeuds');
  for (const n of allowed)
    if (!NODES.find((x) => x.name === n)) throw new ConfigError('services.yaml', `nœud inconnu « ${n} » (nœuds : noeud-1, noeud-2, noeud-3)`);
  if (allowed.length === 0) throw new ConfigError('services.yaml', 'la liste « noeuds » est vide');
  const auto = need(api, 'autoscaling', 'services.yaml');
  const autoOn = asBool(need(auto, 'actif', 'services.yaml'), 'services.yaml', 'autoscaling.actif');
  const limit = asInt(need(api, 'limite_requetes_par_ip', 'services.yaml'), 'services.yaml', 'limite_requetes_par_ip', 0, 100000);

  const { legit, abusive, abusiveIp } = scenario.traffic;
  const abusiveServed = abusive > 0 ? (limit > 0 ? Math.min(abusive, limit) : abusive) : 0;
  const legitThrottled = limit > 0 && limit < 40 ? 0.12 : 0; // NAT d'entreprise ≈ 40 req/s
  const load = legit * (1 - legitThrottled) + abusiveServed;
  if (abusive > 0 && limit > 0 && limit < abusive) logs.push(`[lb] limite ${limit} req/s/IP appliquée : ${abusiveIp} limité (${abusive - limit} req/s rejetées)`);
  if (legitThrottled) logs.push(`[lb] ATTENTION : limite trop basse, des clients légitimes derrière un NAT reçoivent des 429`);

  const capPerReplica = RPS_PER_VCPU * cpu;
  let replicas;
  if (autoOn) {
    const min = asInt(need(auto, 'min', 'services.yaml'), 'services.yaml', 'autoscaling.min', 1, 20);
    const max = asInt(need(auto, 'max', 'services.yaml'), 'services.yaml', 'autoscaling.max', 1, 20);
    const target = asInt(need(auto, 'cible_cpu', 'services.yaml'), 'services.yaml', 'autoscaling.cible_cpu', 10, 95);
    if (min > max) throw new ConfigError('services.yaml', `autoscaling : min (${min}) est supérieur à max (${max})`);
    replicas = Math.min(max, Math.max(min, Math.ceil(load / (capPerReplica * (target / 100)))));
    logs.push(`[autoscaler] charge ${Math.round(load)} req/s → ${replicas} répliques (min ${min}, max ${max}, cible ${target} %)`);
  } else {
    replicas = asInt(need(api, 'repliques', 'services.yaml'), 'services.yaml', 'repliques', 0, 20);
  }

  const failed = new Set(scenario.failed);
  const perNode = Object.fromEntries(NODES.map((n) => [n.name, 0]));
  for (let i = 0; i < replicas; i++) perNode[allowed[i % allowed.length]]++;
  const liveReplicas = NODES.reduce((s, n) => s + (failed.has(n.name) ? 0 : perNode[n.name]), 0);
  const liveCapacity = liveReplicas * capPerReplica;
  for (const n of NODES) if (failed.has(n.name) && perNode[n.name] > 0) logs.push(`[ordonnanceur] ${perNode[n.name]} réplique(s) bloquée(s) sur ${n.name} (en panne)`);

  // --- load balancer
  const hc = need(L, 'health_check', 'load-balancer.yaml');
  const hcOn = asBool(need(hc, 'actif', 'load-balancer.yaml'), 'load-balancer.yaml', 'health_check.actif');
  const hcPath = String(need(hc, 'chemin', 'load-balancer.yaml'));
  const targets = asList(need(L, 'cibles', 'load-balancer.yaml'), 'load-balancer.yaml', 'cibles');
  for (const t of targets)
    if (!NODES.find((x) => x.name === t)) throw new ConfigError('load-balancer.yaml', `cible inconnue « ${t} »`);
  const healthy = (t) => !failed.has(t) && perNode[t] > 0;
  let routed;
  let healthCheckValid = false;
  if (hcOn) {
    if (hcPath !== HEALTH_PATH) {
      routed = [];
      logs.push(`[lb] health check GET ${hcPath} → 404 sur toutes les cibles : plus aucune cible saine !`);
    } else {
      healthCheckValid = true;
      routed = targets.filter(healthy);
      targets.filter((t) => !healthy(t)).forEach((t) => logs.push(`[lb] health check ${t} : échec, cible retirée de la rotation`));
    }
  } else {
    routed = targets;
  }
  const bad = routed.filter((t) => !healthy(t));
  const routedToFailed = routed.some((t) => failed.has(t));
  const badFraction = routed.length ? bad.length / routed.length : 1;
  if (!hcOn && bad.length) logs.push(`[lb] ${Math.round(badFraction * 100)} % des requêtes envoyées vers des cibles sans réplique saine (502)`);

  // --- pare-feu
  const rules = need(F, 'regles', 'pare-feu.yaml');
  if (!Array.isArray(rules)) throw new ConfigError('pare-feu.yaml', '« regles » doit être une liste');
  const parsed = rules.map((r) => ({ ...r, cidrs: sourcesOf(r, 'pare-feu.yaml'), port: Number(r.port) }));
  const allows = (port, cible, ip) => parsed.some((r) => r.port === port && r.cible === cible && r.cidrs.some((c) => cidrHas(c, ip)));
  const exposes = (port, cible) => parsed.some((r) => r.port === port && r.cible === cible && r.cidrs.some((c) => !isPrivate(c)));
  const webReachable = allows(443, 'load-balancer', PUBLIC_CLIENT_IP);
  if (!webReachable) logs.push(`[pare-feu] le port 443 n'est plus ouvert aux clients : le site est injoignable !`);

  // --- base de données
  const dbPublic = asBool(need(D, 'acces_public', 'base-de-donnees.yaml'), 'base-de-donnees.yaml', 'acces_public');
  const dbTls = asBool(need(D, 'tls', 'base-de-donnees.yaml'), 'base-de-donnees.yaml', 'tls');
  const usedNodes = NODES.filter((n) => perNode[n.name] > 0 && !failed.has(n.name));
  const apiReachesDb = usedNodes.length > 0 && usedNodes.every((n) => allows(5432, 'base-de-donnees', n.ip));
  const dbExposed = exposes(5432, 'base-de-donnees') && (dbPublic || allows(5432, 'base-de-donnees', ATTACKER_IP));
  const dbFirewallOpen = exposes(5432, 'base-de-donnees');
  if (!apiReachesDb) logs.push(`[api] ERREUR connexion à PostgreSQL refusée par le pare-feu (10.0.1.x → 5432)`);
  const sshExposed = exposes(22, 'noeuds');

  // --- stockage & IAM
  const buckets = need(B, 'buckets', 'stockage.yaml');
  if (!Array.isArray(buckets)) throw new ConfigError('stockage.yaml', '« buckets » doit être une liste');
  const bk = (n) => buckets.find((b) => b && b.nom === n);
  const personal = buckets.filter((b) => b && b.contenu === 'donnees-personnelles');
  const personalPublic = personal.some((b) => b.public === true);
  const personalEncrypted = personal.length > 0 && personal.every((b) => b.chiffrement === true);
  const mediasPublic = bk('medias-site')?.public === true;
  if (!mediasPublic) logs.push(`[cdn] 403 Forbidden sur /medias-site/* : le site s'affiche sans images`);
  const roles = need(I, 'roles', 'iam.yaml');
  if (!Array.isArray(roles)) throw new ConfigError('iam.yaml', '« roles » doit être une liste');
  const iamWildcard = roles.some((r) => (r?.permissions || []).map(String).some((p) => p.trim() === '*' || p.endsWith(':*')));
  const apiRole = roles.find((r) => r?.nom === 'api');
  const apiPerms = (apiRole?.permissions || []).map(String);
  const apiCanWork = ['bdd:lire', 'bdd:ecrire'].every((p) => apiPerms.includes(p) || apiPerms.includes('*'));
  if (!apiCanWork) logs.push(`[api] ERREUR 403 : le rôle api n'a plus les droits bdd:lire / bdd:ecrire`);

  // --- performance & disponibilité
  let u = liveCapacity > 0 ? (load * (1 - badFraction)) / liveCapacity : Infinity;
  let success;
  if (!webReachable || !apiReachesDb || !apiCanWork || routed.length === 0 || liveReplicas === 0) success = 0;
  else if (u <= 1) success = 1 - badFraction;
  else success = (1 - badFraction) / u;
  success *= 1 - legitThrottled * (legit / load);
  if (!mediasPublic) success *= 0.97;
  const availability = Math.max(0, Math.min(100, success * 100 - (success > 0 && u > 0.9 && u <= 1 ? (u - 0.9) * 8 : 0)));
  const p95 = success === 0 ? Infinity : u >= 1 ? 4000 + 800 * (u - 1) : 60 / (1 - u);
  if (Number.isFinite(u)) logs.push(`[api] utilisation CPU moyenne ${Math.min(100, Math.round(u * 100))} % sur ${liveReplicas} réplique(s) saine(s)`);
  logs.push(`[lb] disponibilité ${availability.toFixed(2)} % · p95 ${Number.isFinite(p95) ? Math.round(p95) + ' ms' : '∞'}`);

  // --- coût
  const cost = Math.round(replicas * (cpu * PRICES.vcpu + mem * PRICES.memGo) + PRICES.lb + PRICES.db + PRICES.storage);

  // --- scores (0–100)
  let sec = 100;
  if (dbFirewallOpen) sec -= 30;
  if (dbPublic) sec -= 15;
  if (!dbTls) sec -= 10;
  if (personalPublic) sec -= 35;
  if (!personalEncrypted) sec -= 10;
  if (iamWildcard) sec -= 15;
  if (sshExposed) sec -= 20;
  const lerp = (x, pts) => {
    if (x <= pts[0][0]) return pts[0][1];
    for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) {
      const [x0, y0] = pts[i - 1];
      const [x1, y1] = pts[i];
      return y0 + ((x - x0) / (x1 - x0)) * (y1 - y0);
    }
    return pts[pts.length - 1][1];
  };
  const scores = {
    securite: Math.max(0, sec),
    disponibilite: Math.round(lerp(availability, [[0, 0], [90, 30], [99, 75], [99.5, 90], [99.9, 100]])),
    performance: Number.isFinite(p95) ? Math.round(lerp(p95, [[150, 100], [300, 75], [600, 40], [2000, 0]])) : 0,
    cout: Math.round(lerp(cost / scenario.budget, [[0.7, 100], [1, 70], [1.5, 0]])),
  };

  const metrics = {
    availability, p95, cost, liveReplicas, replicas, perNode, routed, routedToFailed, healthCheckValid,
    dbExposed, apiReachesDb, dbTls, sshExposed, personalPublic, personalEncrypted, mediasPublic, iamWildcard,
    webReachable, u, load,
  };
  const tests = scenario.tests.map((t) => ({ ...t, pass: Boolean(t.check(metrics)) }));
  return { ok: true, metrics, scores, tests, logs, failed: [...failed] };
}
