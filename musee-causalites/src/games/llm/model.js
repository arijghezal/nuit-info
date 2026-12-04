// Modèle simplifié d'un Transformer : comptage exact des paramètres, estimation
// de la mémoire, du coût de calcul (FLOPs) et d'un score de qualité plausible.
// Ce jeu n'entraîne aucun vrai modèle : les chiffres suivent les formules publiées
// (Vaswani et al. 2017 pour l'architecture, Kaplan et al. 2020 pour les lois d'échelle).

export const LIMITS = {
  couches: [1, 32],
  dim: [64, 1536],
  heads: [1, 24],
  ffn: [1, 8],
  vocab: [4000, 64000],
  contexte: [128, 4096],
};

export const STEP = { dim: 64, vocab: 1000, contexte: 128 };

export function paramsOf(a) {
  const { couches: L, dim: d, ffn, vocab: V, contexte: ctx, partageEmbeddings } = a;
  const dff = d * ffn;
  const attnPerLayer = 4 * d * d + 4 * d; // Q, K, V, O (+ biais)
  const ffnPerLayer = 2 * d * dff + dff + d;
  const normPerLayer = 4 * d; // 2 LayerNorm (gain + biais)
  const perLayer = attnPerLayer + ffnPerLayer + normPerLayer;
  const embed = V * d;
  const pos = ctx * d;
  const head = partageEmbeddings ? 0 : V * d;
  const finalNorm = 2 * d;
  return {
    total: L * perLayer + embed + pos + head + finalNorm,
    parLayer: perLayer,
    attention: L * attnPerLayer,
    ffn: L * ffnPerLayer,
    embeddings: embed + pos + head,
  };
}

export const PRECISION = { fp32: 4, fp16: 2, int8: 1 };

export function evaluate(a) {
  const p = paramsOf(a);
  const bytes = PRECISION[a.precision];
  const poidsMo = (p.total * bytes) / 1e6;
  // Activations : batch 1, séquence = contexte
  const actMo = (a.contexte * a.dim * a.couches * 6 * bytes) / 1e6;
  const attnMo = (a.couches * a.heads * a.contexte * a.contexte * bytes) / 1e6;
  const memoireMo = poidsMo + actMo + attnMo;
  // Calcul d'une passe avant : ~2·N FLOPs + attention quadratique
  const gflops = (2 * p.total * a.contexte + 4 * a.couches * a.contexte * a.contexte * a.dim) / 1e9;

  // --- Qualité (score 0–100), heuristique inspirée des lois d'échelle ---
  const dHead = a.dim / a.heads;
  const N = p.total;
  // Loi d'échelle : la qualité croît avec log(N), saturée
  let q = 42 * Math.log10(Math.max(N, 1) / 2e6);
  // Pénalités de forme : têtes trop petites ou trop grosses
  if (dHead < 32) q -= (32 - dHead) * 0.9;
  if (dHead > 128) q -= (dHead - 128) * 0.12;
  if (a.dim % a.heads !== 0) q -= 18; // dimension non divisible : implémentation invalide
  // Rapport profondeur/largeur : optimal autour de d ≈ 64·L^0.85
  const ideal = 64 * Math.pow(a.couches, 0.85);
  const ratio = Math.log2(a.dim / ideal);
  q -= Math.min(22, Math.abs(ratio) * 7);
  // FFN : 4× est le standard
  q -= Math.min(10, Math.abs(a.ffn - 4) * 2.2);
  // Vocabulaire trop petit = tokens inefficaces ; trop grand = paramètres gâchés
  if (a.vocab < 16000) q -= (16000 - a.vocab) / 1200;
  // Contexte : utile, avec rendements décroissants
  q += 4 * Math.log2(a.contexte / 512);
  // Quantification
  if (a.precision === 'fp16') q -= 0.4;
  if (a.precision === 'int8') q -= 3.5;
  if (a.partageEmbeddings) q -= 0.8;
  const qualite = Math.max(0, Math.min(100, q));

  return {
    params: p,
    paramsM: p.total / 1e6,
    poidsMo,
    memoireMo,
    gflops,
    qualite,
    dHead,
    divisible: a.dim % a.heads === 0,
  };
}

export const DEFAULT = {
  couches: 12, dim: 768, heads: 12, ffn: 4, vocab: 32000, contexte: 1024,
  precision: 'fp16', partageEmbeddings: false,
};

export const MISSIONS = [
  {
    id: 'mobile',
    title: 'Le modèle de poche',
    icon: 'chip',
    brief:
      "Un assistant qui tourne hors ligne sur un téléphone. Le fichier de poids doit tenir dans 120 Mo et la mémoire totale rester sous 400 Mo, sans trop sacrifier la qualité.",
    start: { ...DEFAULT, couches: 12, dim: 768, heads: 12, contexte: 1024 },
    constraints: [
      { id: 'poids', label: 'Poids du modèle ≤ 120 Mo', get: (m) => m.poidsMo, max: 120, unit: 'Mo' },
      { id: 'mem', label: 'Mémoire totale ≤ 400 Mo', get: (m) => m.memoireMo, max: 400, unit: 'Mo' },
      { id: 'qual', label: 'Qualité ≥ 58', get: (m) => m.qualite, min: 58, unit: '' },
      { id: 'div', label: 'dim divisible par le nombre de têtes', bool: (m) => m.divisible },
    ],
    hint: "Réduire la dimension divise les paramètres par son carré. Essayez aussi int8 et le partage des embeddings.",
  },
  {
    id: 'latence',
    title: 'Le temps réel',
    icon: 'bolt',
    brief:
      "Un service de traduction instantanée. Chaque réponse doit être calculée en moins de 150 GFLOP tout en gardant un contexte d'au moins 1024 tokens et une bonne qualité.",
    start: { ...DEFAULT, couches: 16, dim: 1024, heads: 16, contexte: 2048 },
    constraints: [
      { id: 'flops', label: 'Calcul ≤ 150 GFLOP par passe', get: (m) => m.gflops, max: 150, unit: 'GFLOP' },
      { id: 'ctx', label: 'Contexte ≥ 1024 tokens', get: (_, a) => a.contexte, min: 1024, unit: 'tokens' },
      { id: 'qual', label: 'Qualité ≥ 62', get: (m) => m.qualite, min: 62, unit: '' },
      { id: 'tete', label: 'Dimension par tête entre 32 et 128', get: (m) => m.dHead, min: 32, max: 128, unit: '' },
    ],
    hint: "L'attention coûte le carré du contexte. Un modèle plus profond et plus étroit calcule moins pour la même qualité.",
  },
  {
    id: 'budget',
    title: 'Le budget serré',
    icon: 'coin',
    brief:
      "Vous disposez de 80 millions de paramètres maximum — c'est tout ce que le laboratoire peut entraîner. Tirez-en la meilleure qualité possible, avec un vocabulaire d'au moins 24 000 tokens.",
    start: { ...DEFAULT, couches: 6, dim: 512, heads: 4, ffn: 2, vocab: 16000, contexte: 512 },
    constraints: [
      { id: 'par', label: 'Paramètres ≤ 80 M', get: (m) => m.paramsM, max: 80, unit: 'M' },
      { id: 'vocab', label: 'Vocabulaire ≥ 24 000 tokens', get: (_, a) => a.vocab, min: 24000, unit: '' },
      { id: 'qual', label: 'Qualité ≥ 72', get: (m) => m.qualite, min: 72, unit: '' },
      { id: 'div', label: 'dim divisible par le nombre de têtes', bool: (m) => m.divisible },
    ],
    hint: "Le partage des embeddings d'entrée et de sortie économise V×d paramètres — énorme avec un grand vocabulaire.",
  },
];

export function checkConstraints(mission, metrics, arch) {
  return mission.constraints.map((c) => {
    if (c.bool) return { ...c, pass: c.bool(metrics, arch), value: c.bool(metrics, arch) ? 'oui' : 'non' };
    const v = c.get(metrics, arch);
    const pass = (c.max === undefined || v <= c.max) && (c.min === undefined || v >= c.min);
    return { ...c, pass, value: v };
  });
}
