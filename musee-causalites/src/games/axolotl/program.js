// « Le code de la régénération » : reconstituer le programme génétique que
// l'axolotl exécute naturellement après une amputation, puis l'adapter à l'humain.
// Les gènes et leur rôle s'appuient sur la littérature réelle sur la régénération
// (AEC, nAG, Prod1, Shh, MMP, TGF-β, p53, Kazald1) ; la mise en scène est fictive.

export const GENES = [
  { id: 'MMP9', nom: 'MMP9', role: 'Dissout la matrice de la plaie pour permettre aux cellules de migrer.', famille: 'remodelage' },
  { id: 'TGFB1', nom: 'TGF-β1', role: "Referme vite la plaie… en fabriquant une cicatrice fibreuse.", famille: 'cicatrice' },
  { id: 'AEC', nom: 'AEC / FGF8', role: "Forme la coiffe épithéliale apicale, le « chapeau » qui pilote la repousse.", famille: 'structure' },
  { id: 'NAG', nom: 'nAG', role: "Facteur dépendant des nerfs : entretient le blastème tant qu'il est présent.", famille: 'structure' },
  { id: 'PROD1', nom: 'Prod1', role: "Mémoire de position : indique à la cellule où elle se trouve le long du membre.", famille: 'motif' },
  { id: 'SHH', nom: 'Shh', role: "Dessine l'axe des doigts, du pouce à l'auriculaire.", famille: 'motif' },
  { id: 'MYC', nom: 'Myc', role: 'Moteur de prolifération : fait grossir le blastème.', famille: 'croissance' },
  { id: 'TP53', nom: 'p53', role: "Gardien du génome : stoppe les cellules qui prolifèrent anormalement.", famille: 'controle' },
  { id: 'KAZ', nom: 'Kazald1', role: 'Signal de fin : arrête la croissance quand le membre a la bonne taille.', famille: 'controle' },
];

export const PHASES = [
  {
    id: 'plaie',
    nom: 'Heure 0 · La plaie',
    texte: "Le membre vient d'être perdu. Chez l'humain, la plaie se referme en cicatrice en quelques heures : c'est ce réflexe qu'il faut empêcher.",
    requis: ['MMP9'],
    interdits: ['TGFB1', 'MYC'],
    budget: 2,
    echecs: {
      TGFB1: { type: 'cicatrice', msg: 'TGF-β1 activé trop tôt : une cicatrice fibreuse scelle la plaie, plus rien ne repousse.' },
      MYC: { type: 'tumeur', msg: 'Myc activé sans structure ni contrôle : prolifération anarchique.' },
      manque_MMP9: { type: 'bloque', msg: 'Sans MMP9, la matrice reste intacte : les cellules ne peuvent pas migrer.' },
    },
  },
  {
    id: 'coiffe',
    nom: 'Jour 2 · La coiffe',
    texte: "Les cellules de l'épiderme recouvrent la plaie et forment la coiffe épithéliale apicale (AEC), le centre de commande de la repousse. Les nerfs doivent la nourrir.",
    requis: ['AEC', 'NAG'],
    interdits: ['TGFB1'],
    budget: 2,
    echecs: {
      manque_AEC: { type: 'bloque', msg: 'Sans coiffe épithéliale, aucun blastème ne se forme.' },
      manque_NAG: { type: 'bloque', msg: 'Sans signal nerveux (nAG), le blastème se forme puis régresse.' },
      TGFB1: { type: 'cicatrice', msg: 'TGF-β1 encore actif : la coiffe se fibrose.' },
    },
  },
  {
    id: 'motif',
    nom: 'Jour 7 · Le plan du membre',
    texte: "Le blastème doit savoir ce qu'il reconstruit : un bras ou un doigt, et dans quel sens. C'est la « mémoire de position ».",
    requis: ['PROD1', 'SHH'],
    interdits: ['TGFB1', 'KAZ'],
    budget: 2,
    echecs: {
      manque_PROD1: { type: 'difforme', msg: 'Sans Prod1, les cellules ignorent leur position : le membre repousse à la mauvaise échelle.' },
      manque_SHH: { type: 'difforme', msg: "Sans Shh, l'axe des doigts n'est pas défini : ils fusionnent." },
      KAZ: { type: 'bloque', msg: 'Kazald1 activé avant la croissance : tout s’arrête avant d’avoir commencé.' },
    },
  },
  {
    id: 'croissance',
    nom: 'Semaine 4 · La croissance',
    texte:
      "Le blastème prolifère. Chez l'axolotl, p53 reste actif pendant toute la repousse : c'est précisément ce qui lui évite les tumeurs. Chez l'humain, ce garde-fou est indispensable.",
    requis: ['MYC', 'TP53'],
    interdits: ['KAZ'],
    budget: 2,
    echecs: {
      manque_MYC: { type: 'bloque', msg: 'Sans Myc, le blastème ne grossit pas : le membre reste atrophié.' },
      manque_TP53: { type: 'tumeur', msg: 'Prolifération sans p53 : les cellules échappent à tout contrôle. Tumeur.' },
      KAZ: { type: 'bloque', msg: 'Signal d’arrêt prématuré : la croissance se bloque à mi-chemin.' },
    },
  },
  {
    id: 'fin',
    nom: 'Mois 3 · L’arrêt',
    texte:
      "Le membre a retrouvé sa taille. Il faut maintenant arrêter la machine, refermer proprement et laisser les tissus mûrir : TGF-β1 redevient utile, à cette étape seulement.",
    requis: ['KAZ', 'TGFB1'],
    interdits: ['MYC'],
    budget: 2,
    echecs: {
      manque_KAZ: { type: 'tumeur', msg: 'Rien n’arrête la croissance : le membre continue de grossir sans fin.' },
      manque_TGFB1: { type: 'bloque', msg: 'La peau ne se referme jamais complètement.' },
      MYC: { type: 'tumeur', msg: 'Myc toujours actif à la fin : la prolifération ne s’arrête plus.' },
    },
  },
];

export function simulate(choices) {
  const steps = [];
  let state = 'ok';
  for (let i = 0; i < PHASES.length; i++) {
    const ph = PHASES[i];
    const picked = choices[i] || [];
    const problems = [];
    for (const g of ph.interdits) if (picked.includes(g)) problems.push(ph.echecs[g]);
    for (const g of ph.requis) if (!picked.includes(g)) problems.push(ph.echecs[`manque_${g}`]);
    const extras = picked.filter((g) => !ph.requis.includes(g) && !ph.interdits.includes(g));
    const ok = problems.length === 0;
    if (!ok && state === 'ok') state = problems[0].type;
    steps.push({ phase: ph.id, ok, problems, extras, picked, fatal: !ok });
    if (!ok) break;
  }
  const complete = steps.length === PHASES.length && steps.every((s) => s.ok);
  const sideEffects = steps.reduce((n, s) => n + s.extras.length, 0);
  return { steps, complete, state: complete ? 'parfait' : state, sideEffects, reached: steps.length };
}

export const RESULT_TEXT = {
  parfait: {
    titre: 'Membre régénéré.',
    texte:
      "Le programme de l'axolotl s'est déroulé jusqu'au bout : os, muscles, nerfs et peau reconstruits, sans cicatrice ni tumeur.",
  },
  cicatrice: { titre: 'Cicatrice.', texte: 'La plaie s’est refermée en tissu fibreux : la régénération est impossible une fois la cicatrice formée.' },
  tumeur: { titre: 'Prolifération incontrôlée.', texte: 'La régénération et le cancer partagent les mêmes moteurs. Sans garde-fou, la croissance ne s’arrête plus.' },
  bloque: { titre: 'Régénération interrompue.', texte: 'Une étape du programme n’a pas reçu le signal attendu : le processus s’arrête.' },
  difforme: { titre: 'Membre malformé.', texte: 'Les cellules ont proliféré sans plan : la structure obtenue n’est pas fonctionnelle.' },
};
