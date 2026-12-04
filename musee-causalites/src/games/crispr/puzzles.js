// Puzzles d'édition. Chaque séquence est écrite à la main pour qu'une solution
// optimale existe (vérifiée par un solveur exhaustif, voir le test).
import { translate, proteinString } from './bio.js';

const P = (dna, target, o) => ({ dna, target, ...o });

export const PUZZLES = [
  P(
    'ATGGGCTACCAGTGGTCTAAATAA',
    null,
    {
      id: 'silencieux',
      title: 'Mutation silencieuse',
      goal: 'Changer l’ADN sans changer la protéine',
      brief:
        "Le code génétique est redondant : plusieurs codons donnent le même acide aminé. Modifiez une seule base sans toucher à la protéine produite. C'est la base des « marqueurs silencieux » utilisés en laboratoire pour repérer une séquence éditée.",
      targetProtein: 'MGYQWSK',
      par: 1,
      requirePam: false,
      allowSilent: true,
    },
  ),
  P(
    'ATGGTGCACCTGACTCCTGTGGAGAAGTCTGCCGTTACTTAA',
    null,
    {
      id: 'drepano',
      title: 'Corriger la drépanocytose',
      goal: 'Rendre à l’hémoglobine sa séquence normale',
      brief:
        "Début réel du gène HBB (bêta-globine). Dans la drépanocytose, le 6e acide aminé — un glutamate (E) — est remplacé par une valine (V) : les globules rouges se déforment en faucille. Ici la séquence porte la mutation. Rétablissez la protéine saine en changeant le moins de bases possible.",
      targetProtein: 'MVHLTPEEKSAVT',
      mutated: true,
      par: 1,
      requirePam: false,
      note: 'En 2023, une thérapie par édition génétique (Casgevy) a été autorisée pour la drépanocytose.',
    },
  ),
  P(
    'ATGTGCCGCTGAGCAGGCTGGTAA',
    null,
    {
      id: 'stop',
      title: 'Codon stop prématuré',
      goal: 'Rétablir une protéine complète',
      brief:
        "Une mutation « non-sens » a créé un codon stop au milieu du gène : la protéine est tronquée et inutilisable. Trouvez-le et rétablissez l'acide aminé attendu.",
      targetProtein: 'MCRLAGW',
      par: 1,
      requirePam: false,
    },
  ),
  P(
    'ATGCATAACATTGAACTTGGCAAATCATAA',
    null,
    {
      id: 'pam',
      title: 'Contrainte PAM',
      goal: 'Éditer uniquement là où Cas9 peut couper',
      brief:
        "Cas9 ne coupe l'ADN que si le motif PAM « NGG » suit la cible. Seules les bases situées dans une fenêtre juste avant un PAM sont modifiables (surlignées en vert). Atteignez la protéine demandée en respectant cette contrainte.",
      targetProtein: 'MHTFELGKS',
      par: 2,
      requirePam: true,
    },
  ),
  P(
    'ATGGAAGGCTTCGGTCCGACCTGCGTGCATTGGTAA',
    null,
    {
      id: 'multi',
      title: 'Édition multiple',
      goal: 'Trois acides aminés à corriger',
      brief:
        "Défi final : plusieurs positions à corriger, et la redondance du code génétique permet souvent de le faire en une seule base par codon. Visez le par.",
      targetProtein: 'MKGFDPTCMHW',
      par: 3,
      requirePam: false,
    },
  ),
];

// Sanity : la protéine initiale doit différer de la cible (sauf puzzle silencieux)
export const initialProtein = (p) => proteinString(translate(p.dna));
