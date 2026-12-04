// Modèle simplifié mais scientifiquement fondé : code génétique standard,
// traduction codon par codon, et contrainte PAM (NGG) du système CRISPR-Cas9.
// Aucune édition génétique réelle n'est effectuée : c'est une simulation pédagogique.

export const BASES = ['A', 'T', 'G', 'C'];
export const COMP = { A: 'T', T: 'A', G: 'C', C: 'G' };

export const CODON_TABLE = {
  TTT: 'F', TTC: 'F', TTA: 'L', TTG: 'L', CTT: 'L', CTC: 'L', CTA: 'L', CTG: 'L',
  ATT: 'I', ATC: 'I', ATA: 'I', ATG: 'M', GTT: 'V', GTC: 'V', GTA: 'V', GTG: 'V',
  TCT: 'S', TCC: 'S', TCA: 'S', TCG: 'S', CCT: 'P', CCC: 'P', CCA: 'P', CCG: 'P',
  ACT: 'T', ACC: 'T', ACA: 'T', ACG: 'T', GCT: 'A', GCC: 'A', GCA: 'A', GCG: 'A',
  TAT: 'Y', TAC: 'Y', TAA: '*', TAG: '*', CAT: 'H', CAC: 'H', CAA: 'Q', CAG: 'Q',
  AAT: 'N', AAC: 'N', AAA: 'K', AAG: 'K', GAT: 'D', GAC: 'D', GAA: 'E', GAG: 'E',
  TGT: 'C', TGC: 'C', TGA: '*', TGG: 'W', CGT: 'R', CGC: 'R', CGA: 'R', CGG: 'R',
  AGT: 'S', AGC: 'S', AGA: 'R', AGG: 'R', GGT: 'G', GGC: 'G', GGA: 'G', GGG: 'G',
};

export const AA_NAMES = {
  A: ['Ala', 'Alanine'], R: ['Arg', 'Arginine'], N: ['Asn', 'Asparagine'], D: ['Asp', 'Aspartate'],
  C: ['Cys', 'Cystéine'], Q: ['Gln', 'Glutamine'], E: ['Glu', 'Glutamate'], G: ['Gly', 'Glycine'],
  H: ['His', 'Histidine'], I: ['Ile', 'Isoleucine'], L: ['Leu', 'Leucine'], K: ['Lys', 'Lysine'],
  M: ['Met', 'Méthionine'], F: ['Phe', 'Phénylalanine'], P: ['Pro', 'Proline'], S: ['Ser', 'Sérine'],
  T: ['Thr', 'Thréonine'], W: ['Trp', 'Tryptophane'], Y: ['Tyr', 'Tyrosine'], V: ['Val', 'Valine'],
  '*': ['Stop', 'Codon stop'],
};

export const AA_CLASS = {
  A: 'hydrophobe', V: 'hydrophobe', L: 'hydrophobe', I: 'hydrophobe', M: 'hydrophobe',
  F: 'aromatique', W: 'aromatique', Y: 'aromatique',
  S: 'polaire', T: 'polaire', N: 'polaire', Q: 'polaire', C: 'polaire', G: 'special', P: 'special',
  D: 'acide', E: 'acide', K: 'basique', R: 'basique', H: 'basique', '*': 'stop',
};

export const translate = (dna) => {
  const out = [];
  for (let i = 0; i + 3 <= dna.length; i += 3) out.push(CODON_TABLE[dna.slice(i, i + 3)] ?? '?');
  return out;
};

export const proteinString = (aas) => {
  const stop = aas.indexOf('*');
  return (stop === -1 ? aas : aas.slice(0, stop)).join('');
};

export const diffPositions = (a, b) => {
  const out = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) out.push(i);
  return out;
};

// Cas9 ne coupe que si un motif PAM « NGG » suit le site ciblé sur le brin édité.
// Fenêtre d'édition autorisée : les 10 bases précédant un PAM (modèle simplifié).
export const PAM_WINDOW = 10;

export function pamSites(dna) {
  const sites = [];
  for (let i = 1; i + 3 <= dna.length; i++) {
    if (dna[i + 1] === 'G' && dna[i + 2] === 'G') sites.push({ pam: i, start: Math.max(0, i - PAM_WINDOW), end: i - 1 });
  }
  return sites;
}

export function editableMask(dna, requirePam) {
  const mask = new Array(dna.length).fill(!requirePam);
  if (!requirePam) return mask;
  for (const s of pamSites(dna)) for (let i = s.start; i <= s.end; i++) mask[i] = true;
  return mask;
}
