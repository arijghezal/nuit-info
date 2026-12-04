/* ==========================================================================
   LE REGISTRE DES SOURCES  —  défi « Contrôle de fiabilité » (BGH)

   Le musée affiche partout un chiffre : « 8 inventions recensées entre 2006
   et 2046 ». Ce module est la seule origine de ce chiffre. Il contient :

     1. SOURCES   les entrées brutes du registre, avec leur provenance
     2. REGLES    les quatre contrôles appliqués avant d'afficher le total
     3. auditer() le calcul : qui est retenu, qui est écarté, qui est signalé
     4. SCENARIOS quatre incohérences rejouables (doublon, donnée manquante,
                  date hors fenêtre, ordre causal impossible) et leur correction
     5. verifierSaisie()  le même contrôle, appliqué à une entrée tapée à la main

   Aucun React ici : le calcul est testable directement en Node.
   ========================================================================== */

import { NODE_BY_ID } from './nodes.js';

export const FENETRE = { debut: 2006, fin: 2046 };

/* --------------------------------------------------------------------------
   Nom normalisé : minuscules, sans accents, sans articles élidés (l', d'…),
   sans ponctuation ni espaces. C'est la clé qui sert à repérer les doublons,
   et elle est affichée à l'utilisateur pour qu'il voie pourquoi deux lignes
   se télescopent.
   -------------------------------------------------------------------------- */
export const normaliser = (nom) =>
  (nom || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\b(qu|[ldnjcmst])['’]/g, '')
    .replace(/[^a-z0-9]+/g, '');

/* ==========================================================================
   1 · LES DONNÉES SOURCES
   ========================================================================== */

export const SOURCES = [
  {
    ref: 'H01',
    nodeId: 'cloud',
    nom: 'Le cloud computing',
    annee: 2006,
    statut: 'reel',
    source: 'Amazon Web Services — ouverture de S3 le 14 mars 2006, puis d’EC2 le 25 août 2006',
    preuve: 'Communiqués Amazon de mars et août 2006 ; date retenue : première mise à disposition publique.',
    confiance: 'haute',
    saisiPar: 'Table A',
    saisiLe: '2026-12-03T21:12',
  },
  {
    ref: 'H02',
    nodeId: 'crispr',
    nom: 'CRISPR-Cas9',
    annee: 2012,
    statut: 'reel',
    source: 'Jinek, Chylinski, Fonfara, Hauer, Doudna & Charpentier, « A Programmable Dual-RNA-Guided DNA Endonuclease », Science, 28 juin 2012',
    preuve: 'Publication princeps ; prix Nobel de chimie 2020 décerné pour ces travaux.',
    confiance: 'haute',
    saisiPar: 'Table A',
    saisiLe: '2026-12-03T21:20',
  },
  {
    ref: 'H03',
    nodeId: 'alphago',
    nom: 'AlphaGo',
    annee: 2016,
    statut: 'reel',
    source: 'Match AlphaGo – Lee Sedol, Séoul, 9 au 15 mars 2016 (victoire 4 – 1)',
    preuve: 'Retransmission publique du match ; article DeepMind dans Nature, janvier 2016.',
    confiance: 'haute',
    saisiPar: 'Table B',
    saisiLe: '2026-12-03T21:27',
  },
  {
    ref: 'H04',
    nodeId: 'llm',
    nom: 'L’IA générative (ChatGPT)',
    annee: 2022,
    statut: 'reel',
    source: 'OpenAI — ouverture publique de ChatGPT le 30 novembre 2022',
    preuve: 'Annonce OpenAI ; 100 millions d’utilisateurs atteints en deux mois.',
    confiance: 'haute',
    saisiPar: 'Table A',
    saisiLe: '2026-12-03T21:35',
  },
  {
    ref: 'F01',
    nodeId: 'ocean',
    nom: 'Les datacenters sous-marins',
    annee: 2031,
    statut: 'projection',
    source: 'Scénario de l’équipe, extrapolé du projet Natick (Microsoft, immersion au large des Orcades, 2018)',
    preuve: 'Aucune date réelle : l’année 2031 est une hypothèse de l’équipe, pas un fait.',
    confiance: 'projection',
    saisiPar: 'Table C',
    saisiLe: '2026-12-03T21:48',
  },
  {
    ref: 'F02',
    nodeId: 'societe',
    nom: 'Le Pacte du temps libre',
    annee: 2035,
    statut: 'projection',
    source: 'Scénario de l’équipe, inspiré des débats publics sur le revenu universel et la réduction du temps de travail',
    preuve: 'Aucune date réelle : l’année 2035 est une hypothèse de l’équipe, pas un fait.',
    confiance: 'projection',
    saisiPar: 'Table C',
    saisiLe: '2026-12-03T21:55',
  },
  {
    ref: 'F03',
    nodeId: 'axolotl',
    nom: 'La régénération humaine',
    annee: 2040,
    statut: 'projection',
    source: 'Scénario de l’équipe, extrapolé du séquençage du génome de l’axolotl (2018)',
    preuve: 'Aucune date réelle : l’année 2040 est une hypothèse de l’équipe, pas un fait.',
    confiance: 'projection',
    saisiPar: 'Table B',
    saisiLe: '2026-12-03T22:04',
  },
  {
    ref: 'F04',
    nodeId: 'cite',
    nom: 'La Cité 2046',
    annee: 2046,
    statut: 'projection',
    source: 'Scénario de synthèse de l’équipe : convergence des trois réponses précédentes',
    preuve: 'Aucune date réelle : l’année 2046 ferme la fenêtre du musée, par construction.',
    confiance: 'projection',
    saisiPar: 'Table C',
    saisiLe: '2026-12-03T22:11',
  },
];

/* ==========================================================================
   2 · LES RÈGLES
   ========================================================================== */

export const REGLES = [
  {
    id: 'R1',
    titre: 'Une entrée sans date ne compte pas',
    texte:
      'La frise place chaque invention sur un axe d’années. Une entrée dont l’année est vide ou illisible ne peut pas y être placée : elle est écartée du total.',
    effet: 'écarte',
  },
  {
    id: 'R2',
    titre: 'L’année tient dans la fenêtre 2006 – 2046',
    texte:
      'Le musée raconte quarante ans. Une entrée datée avant 2006 ou après 2046 sort du sujet : elle est écartée du total.',
    effet: 'écarte',
  },
  {
    id: 'R3',
    titre: 'Une invention, une seule entrée',
    texte:
      'Deux lignes dont le nom normalisé est identique désignent la même invention. Seule la saisie la plus ancienne est retenue ; la seconde est écartée.',
    effet: 'écarte',
  },
  {
    id: 'R4',
    titre: 'Une cause est antérieure à sa conséquence',
    texte:
      'Le musée relie les salles par la causalité. L’année d’une cause doit être strictement inférieure à celle de sa conséquence, et la cause doit figurer au registre. Une entrée fautive compte toujours dans le total, mais son rang sur la frise est faux : elle est signalée, pas écartée.',
    effet: 'signale',
  },
];

export const FORMULE =
  'Total affiché = nombre d’entrées du registre qui passent R1, R2 et R3. R4 ne retire rien : elle signale un classement impossible.';

/* ==========================================================================
   3 · LE CALCUL
   ========================================================================== */

/**
 * Applique les quatre règles à un registre.
 * @returns {{annonce:number, affiche:number, verifie:number, retenues:Array,
 *            ecartees:Array, signalees:Array, chronologie:Array, conforme:boolean}}
 *   annonce  — le nombre de lignes du registre, tout simplement
 *   affiche  — ce que le musée montrerait sans contrôle : toutes les lignes
 *               qu’il sait placer sur la frise, doublons compris. Une ligne sans
 *               date ou hors fenêtre ne peut pas être dessinée : elle disparaît
 *               d’elle-même. Un doublon, lui, est dessiné deux fois.
 *   verifie  — le total après R1, R2, R3
 */
export function auditer(entrees) {
  const annonce = entrees.length;
  const ecartees = [];
  const signalees = [];
  const retenues = [];
  const vues = new Map();

  // R3 : « la saisie la plus ancienne fait foi » — on traite donc le registre
  // dans l’ordre où il a été rempli.
  const ordre = [...entrees].sort((a, b) => String(a.saisiLe).localeCompare(String(b.saisiLe)));

  for (const e of ordre) {
    if (!Number.isFinite(e.annee)) {
      ecartees.push({
        entree: e,
        regle: 'R1',
        pourquoi: `Aucune année n’est renseignée : impossible de placer « ${e.nom} » sur la frise.`,
      });
      continue;
    }
    if (e.annee < FENETRE.debut || e.annee > FENETRE.fin) {
      ecartees.push({
        entree: e,
        regle: 'R2',
        pourquoi: `L’année ${e.annee} est hors de la fenêtre ${FENETRE.debut} – ${FENETRE.fin} du musée.`,
      });
      continue;
    }
    const cle = normaliser(e.nom);
    const deja = vues.get(cle);
    if (deja) {
      ecartees.push({
        entree: e,
        regle: 'R3',
        cle,
        doublonDe: deja.ref,
        pourquoi: `Nom normalisé identique à ${deja.ref} (« ${cle} »). ${deja.ref} a été saisi le premier, le ${quand(deja.saisiLe)} ; ${e.ref} le ${quand(e.saisiLe)}.`,
      });
      continue;
    }
    vues.set(cle, e);
    retenues.push(e);
  }

  // R4 : contrôle de l’ordre causal, sur les seules entrées retenues.
  const parNode = Object.fromEntries(retenues.filter((e) => e.nodeId).map((e) => [e.nodeId, e]));
  for (const e of retenues) {
    const causes = (e.nodeId && NODE_BY_ID[e.nodeId]?.causes) || [];
    const posterieures = causes.map((c) => parNode[c]).filter((c) => c && c.annee >= e.annee);
    const absentes = causes.filter((c) => !parNode[c]);
    if (posterieures.length) {
      signalees.push({
        entree: e,
        regle: 'R4',
        genre: 'ordre',
        pourquoi: `« ${e.nom} » est daté ${e.annee}, mais ${posterieures
          .map((c) => `sa cause « ${c.nom} » est datée ${c.annee}`)
          .join(' et ')}. Une cause ne peut pas suivre sa conséquence.`,
        autres: posterieures,
      });
    }
    if (absentes.length) {
      signalees.push({
        entree: e,
        regle: 'R4',
        genre: 'cause-absente',
        pourquoi: `« ${e.nom} » dépend de ${absentes
          .map((c) => `« ${NODE_BY_ID[c].title} »`)
          .join(' et ')}, qui ne figure plus parmi les entrées retenues : le lien causal n’est plus vérifiable et la salle reste fermée.`,
        autres: absentes.map((c) => NODE_BY_ID[c]),
      });
    }
  }

  const chronologie = [...retenues].sort((a, b) => a.annee - b.annee || a.ref.localeCompare(b.ref));

  // Ce que le musée montrerait de lui-même : les lignes retenues, plus celles
  // que seule R3 écarte — un doublon reste parfaitement affichable.
  const doublons = ecartees.filter((x) => x.regle === 'R3').length;

  return {
    annonce,
    affiche: retenues.length + doublons,
    verifie: retenues.length,
    retenues,
    ecartees,
    signalees,
    chronologie,
    conforme: ecartees.length === 0 && signalees.length === 0,
  };
}

export const quand = (iso) => {
  if (!iso) return '—';
  const [d, h] = String(iso).split('T');
  const [a, m, j] = d.split('-');
  return h ? `${j}/${m}/${a} à ${h.replace(':', 'h')}` : `${j}/${m}/${a}`;
};

/* ==========================================================================
   4 · LES INCOHÉRENCES REJOUABLES
   ========================================================================== */

const ajouter = (entree) => (reg) => [...reg, entree];
const retirer = (ref) => (reg) => reg.filter((e) => e.ref !== ref);
const modifier = (ref, patch) => (reg) => reg.map((e) => (e.ref === ref ? { ...e, ...patch } : e));

export const SCENARIOS = [
  {
    id: 'doublon',
    genre: 'Donnée en double',
    regle: 'R3',
    titre: 'Une invention saisie deux fois',
    resume:
      'Deux tables ont enregistré l’ouverture de ChatGPT sans se concerter, sous deux libellés différents. Le registre compte neuf lignes pour huit inventions.',
    touche: ['H04', 'H04-B'],
    injecter: ajouter({
      ref: 'H04-B',
      nodeId: 'llm',
      nom: 'IA générative — ChatGPT',
      annee: 2022,
      statut: 'reel',
      source: 'Revue de presse, décembre 2022',
      preuve: 'Article de presse reprenant l’annonce d’OpenAI du 30 novembre 2022 : même événement que H04.',
      confiance: 'moyenne',
      saisiPar: 'Table B',
      saisiLe: '2026-12-03T22:26',
      injecte: true,
    }),
    corriger: retirer('H04-B'),
    correctionTitre: 'Écarter H04-B et conserver la saisie la plus ancienne (H04)',
    correctionPreuve:
      'Les deux lignes citent le même événement — l’ouverture publique de ChatGPT, le 30 novembre 2022 — et portent le même nom normalisé « iagenerativechatgpt ». H04 a été saisi à 21h35, H04-B à 22h26 : la règle R3 conserve la première.',
    motifs: [
      'Les deux lignes citent le même événement du 30 novembre 2022.',
      'Le nom normalisé est identique : c’est bien un doublon de saisie.',
      'La source de H04-B (revue de presse) dérive de celle de H04.',
    ],
    motifsDoute: [
      'À vérifier : il s’agit peut-être de deux jalons distincts (API et interface publique).',
      'À vérifier : la source de H04-B n’a pas encore été consultée.',
    ],
  },
  {
    id: 'manquante',
    genre: 'Donnée manquante',
    regle: 'R1',
    titre: 'Une date restée vide',
    resume:
      'La ligne CRISPR-Cas9 a été saisie depuis une page de vulgarisation qui ne donnait aucune date. Le compteur annonce toujours huit, mais la frise n’affiche que sept salles — et 2040 ne s’ouvre plus.',
    touche: ['H02'],
    injecter: modifier('H02', {
      annee: null,
      source: 'Page de vulgarisation sans date, consultée le 3 décembre 2026',
      preuve: 'La source ne mentionne aucune année : la cellule a été laissée vide.',
      confiance: 'faible',
      injecte: true,
    }),
    corriger: modifier('H02', {
      annee: 2012,
      source:
        'Jinek, Chylinski, Fonfara, Hauer, Doudna & Charpentier, « A Programmable Dual-RNA-Guided DNA Endonuclease », Science, 28 juin 2012',
      preuve: 'Publication princeps ; prix Nobel de chimie 2020 décerné pour ces travaux.',
      confiance: 'haute',
      injecte: true,
      corrige: true,
    }),
    correctionTitre: 'Remonter à la source primaire et dater l’entrée de 2012',
    correctionPreuve:
      'La publication princeps dans Science est datée du 28 juin 2012, et le prix Nobel de chimie 2020 a été décerné pour ces travaux. L’année 2012 est donc attestée par une source primaire, là où la page de vulgarisation n’en donnait aucune.',
    motifs: [
      'La source primaire (Science, 28 juin 2012) est datée sans ambiguïté.',
      'Le prix Nobel de chimie 2020 confirme l’antériorité des travaux.',
      'Sans cette date, la salle 2040 reste fermée à tort.',
    ],
    motifsDoute: [
      'À vérifier : première publication, premier essai clinique ou première autorisation ?',
      'À vérifier : la source primaire n’a pas encore été consultée directement.',
    ],
  },
  {
    id: 'horsfenetre',
    genre: 'Date incohérente',
    regle: 'R2',
    titre: 'Deux chiffres inversés',
    resume:
      'AlphaGo a été saisi avec l’année 1996 au lieu de 2016 — une inversion de chiffres au clavier. L’entrée sort de la fenêtre du musée et disparaît du total.',
    touche: ['H03'],
    injecter: modifier('H03', {
      annee: 1996,
      preuve: 'Saisie manuelle non relue. La source citée décrit pourtant un match de mars 2016.',
      confiance: 'faible',
      injecte: true,
    }),
    corriger: modifier('H03', {
      annee: 2016,
      preuve: 'Retransmission publique du match ; article DeepMind dans Nature, janvier 2016.',
      confiance: 'haute',
      injecte: true,
      corrige: true,
    }),
    correctionTitre: 'Rétablir 2016, l’année donnée par la source citée',
    correctionPreuve:
      'La source attachée à la ligne — le match AlphaGo – Lee Sedol à Séoul — s’est tenu du 9 au 15 mars 2016. L’année 1996 contredit la source de la ligne elle-même : il s’agit d’une inversion de chiffres, pas d’un désaccord entre sources.',
    motifs: [
      'La source citée sur la ligne donne mars 2016 : la cellule la contredit.',
      'En 1996, ni le réseau de neurones profond ni le matériel nécessaires n’existaient.',
      '1996 placerait AlphaGo avant le cloud, qui lui est pourtant nécessaire.',
    ],
    motifsDoute: [
      'À vérifier : faut-il dater AlphaGo de la publication (janvier 2016) ou du match (mars 2016) ?',
      'À vérifier : la saisie d’origine n’a pas été retrouvée.',
    ],
  },
  {
    id: 'ordre',
    genre: 'Classement impossible',
    regle: 'R4',
    titre: 'Un effet daté avant ses causes',
    resume:
      'La régénération humaine a été saisie en 2010 au lieu de 2040. Le total ne bouge pas — il reste à huit — mais la frise affiche un effet avant ses deux causes.',
    touche: ['F03'],
    injecter: modifier('F03', {
      annee: 2010,
      preuve: 'Saisie manuelle non relue : l’année du séquençage du génome de l’axolotl (2018) a été confondue avec celle du scénario.',
      confiance: 'faible',
      injecte: true,
    }),
    corriger: modifier('F03', {
      annee: 2040,
      preuve: 'Aucune date réelle : l’année 2040 est une hypothèse de l’équipe, pas un fait.',
      confiance: 'projection',
      injecte: true,
      corrige: true,
    }),
    correctionTitre: 'Replacer la projection en 2040, après ses deux causes',
    correctionPreuve:
      'La salle « régénération humaine » a pour causes l’IA générative (2022) et CRISPR-Cas9 (2012). Datée 2010, elle précéderait les deux. C’est le seul contrôle qui ne change pas le total : il corrige le classement, pas le compte.',
    motifs: [
      'Les deux causes de cette salle sont datées 2012 et 2022 : 2010 est impossible.',
      'Le registre annonce une projection : elle appartient à la moitié future de la frise.',
      '2010 est l’année d’une source voisine (le génome de l’axolotl, 2018) mal recopiée.',
    ],
    motifsDoute: [
      'À vérifier : le graphe des causes est-il lui-même exact ?',
      'À vérifier : la date de 2040 est une hypothèse d’équipe, pas une source.',
    ],
  },
];

export const SCENARIO_BY_ID = Object.fromEntries(SCENARIOS.map((s) => [s.id, s]));

/** Le registre tel qu’il est observé sous un scénario donné (null = registre sain). */
export const registreObserve = (scenarioId) => {
  const s = SCENARIO_BY_ID[scenarioId];
  return s ? s.injecter(SOURCES) : SOURCES;
};

/** Le même registre, une fois la correction proposée appliquée. */
export const registreCorrige = (scenarioId) => {
  const s = SCENARIO_BY_ID[scenarioId];
  return s ? s.corriger(s.injecter(SOURCES)) : SOURCES;
};

/* ==========================================================================
   5 · VÉRIFIER UNE ENTRÉE À LA MAIN
   ========================================================================== */

/** Lit une date écrite à la française, à l’américaine ou en année seule. */
export function lireDate(txt) {
  const t = (txt || '').trim();
  if (!t) return { annee: null, raison: 'La date est vide : la règle R1 écarte l’entrée.' };
  let m;
  if ((m = t.match(/^(\d{4})$/))) return { annee: +m[1], precision: 'année' };
  if ((m = t.match(/^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?$/))) {
    if (+m[2] < 1 || +m[2] > 12) return { annee: null, raison: `Le mois « ${m[2]} » n’existe pas.` };
    return { annee: +m[1], precision: m[3] ? 'jour' : 'mois' };
  }
  if ((m = t.match(/^(\d{1,2})[/.](\d{1,2})[/.](\d{4})$/))) {
    if (+m[2] < 1 || +m[2] > 12) return { annee: null, raison: `Le mois « ${m[2]} » n’existe pas.` };
    if (+m[1] < 1 || +m[1] > 31) return { annee: null, raison: `Le jour « ${m[1]} » n’existe pas.` };
    return { annee: +m[3], precision: 'jour' };
  }
  if ((m = t.match(/^(\d{1,2})[/.](\d{4})$/))) {
    if (+m[1] < 1 || +m[1] > 12) return { annee: null, raison: `Le mois « ${m[1]} » n’existe pas.` };
    return { annee: +m[2], precision: 'mois' };
  }
  if ((m = t.match(/\b(\d{4})\b/))) return { annee: +m[1], precision: 'année', approx: true };
  return {
    annee: null,
    raison: `« ${t} » n’est pas une date lisible. Formats acceptés : 2016, 03/2016, 09/03/2016, 2016-03-09.`,
  };
}

/**
 * Passe une entrée saisie à la main dans les mêmes quatre règles, et dit ce
 * que le total deviendrait. Ne modifie rien : le résultat est une explication.
 */
export function verifierSaisie({ nom, date, source }, registre = SOURCES) {
  const audit = auditer(registre);
  const base = audit.verifie;
  const constats = [];
  const propre = (nom || '').trim();

  if (!propre) {
    return {
      verdict: 'incomplet',
      titre: 'Nom manquant',
      resume: 'Indiquez le nom de l’invention à vérifier.',
      constats: [],
      avant: base,
      apres: base,
    };
  }

  const lue = lireDate(date);

  // R1
  if (!Number.isFinite(lue.annee)) {
    constats.push({ regle: 'R1', niveau: 'erreur', texte: lue.raison });
    return {
      verdict: 'rejet',
      titre: 'Date illisible',
      resume: `Sans année exploitable, « ${propre} » ne peut pas être placé sur la frise : le total reste à ${base}.`,
      constats,
      avant: base,
      apres: base,
      nom: propre,
    };
  }
  constats.push({
    regle: 'R1',
    niveau: 'ok',
    texte: `Date lue : année ${lue.annee}${lue.precision && lue.precision !== 'année' ? ` (précision : ${lue.precision})` : ''}${lue.approx ? ', déduite d’une année trouvée dans le texte' : ''}.`,
  });

  // R2
  if (lue.annee < FENETRE.debut || lue.annee > FENETRE.fin) {
    const ecart = lue.annee < FENETRE.debut ? FENETRE.debut - lue.annee : lue.annee - FENETRE.fin;
    constats.push({
      regle: 'R2',
      niveau: 'erreur',
      texte: `${lue.annee} est hors de la fenêtre ${FENETRE.debut} – ${FENETRE.fin}, de ${ecart} an${ecart > 1 ? 's' : ''}.`,
    });
    return {
      verdict: 'rejet',
      titre: 'Cette invention est hors de la période du musée',
      resume: `Le musée ne recense que ${FENETRE.debut} – ${FENETRE.fin}. « ${propre} » daté ${lue.annee} est écarté : le total reste à ${base}.`,
      constats,
      avant: base,
      apres: base,
      nom: propre,
      annee: lue.annee,
    };
  }
  constats.push({ regle: 'R2', niveau: 'ok', texte: `${lue.annee} tient dans la fenêtre ${FENETRE.debut} – ${FENETRE.fin}.` });

  // R3 — doublon exact, puis doublon probable
  const cle = normaliser(propre);
  const exact = audit.retenues.find((e) => normaliser(e.nom) === cle);
  const proche =
    !exact &&
    cle.length >= 4 &&
    audit.retenues.find((e) => {
      const k = normaliser(e.nom);
      return k.includes(cle) || cle.includes(k);
    });

  if (exact) {
    const memeAnnee = exact.annee === lue.annee;
    constats.push({
      regle: 'R3',
      niveau: 'erreur',
      texte: `Nom normalisé « ${cle} » déjà présent : ${exact.ref}, daté ${exact.annee}. Source : ${exact.source}`,
    });
    return {
      verdict: 'doublon',
      titre: memeAnnee ? 'Déjà au registre' : 'Déjà au registre, avec une autre année',
      resume: memeAnnee
        ? `« ${propre} » correspond à ${exact.ref}, déjà compté. L’ajouter porterait le total à ${base + 1} alors qu’il doit rester à ${base}.`
        : `« ${propre} » correspond à ${exact.ref}, daté ${exact.annee} et non ${lue.annee}. Soit votre date corrige la nôtre, soit elle désigne un autre jalon : la ligne reste à vérifier.`,
      constats,
      avant: base + 1,
      apres: base,
      nom: propre,
      annee: lue.annee,
      entree: exact,
    };
  }

  if (proche) {
    constats.push({
      regle: 'R3',
      niveau: 'alerte',
      texte: `Doublon probable : « ${cle} » et « ${normaliser(proche.nom)} » (${proche.ref}) se contiennent l’un l’autre. La règle R3 ne tranche pas : à vous de décider.`,
    });
  } else {
    constats.push({ regle: 'R3', niveau: 'ok', texte: `Aucune entrée ne porte le nom normalisé « ${cle} ».` });
  }

  // R4 — ordre causal, pour une entrée nouvelle on compare aux bornes du registre
  const avant2026 = lue.annee <= 2026;
  constats.push({
    regle: 'R4',
    niveau: 'ok',
    texte: avant2026
      ? `Aucune cause déclarée : une entrée isolée ne peut pas violer l’ordre causal. Elle se placerait dans la moitié réelle de la frise (jusqu’à 2026).`
      : `Aucune cause déclarée. Datée ${lue.annee}, elle se placerait dans la moitié projetée de la frise et devrait porter la mention « Projection ».`,
  });

  // Source
  if (!(source || '').trim()) {
    constats.push({
      regle: '—',
      niveau: 'alerte',
      texte: 'Aucune source n’accompagne la saisie. Les quatre règles sont muettes là-dessus : une entrée sans source reste « à vérifier ».',
    });
  } else {
    constats.push({ regle: '—', niveau: 'ok', texte: `Source déclarée : ${source.trim()}` });
  }

  const douteux = constats.some((c) => c.niveau === 'alerte');
  return {
    verdict: douteux ? 'doute' : 'admis',
    titre: douteux ? 'Recevable, mais à vérifier' : 'L’entrée passe les quatre contrôles',
    resume: douteux
      ? `« ${propre} » (${lue.annee}) passe R1, R2 et R4, mais une alerte subsiste. Si vous l’acceptez, le total passerait de ${base} à ${base + 1}.`
      : `« ${propre} » (${lue.annee}) passe les quatre contrôles. Le total passerait de ${base} à ${base + 1}.`,
    constats,
    avant: base,
    apres: base + 1,
    nom: propre,
    annee: lue.annee,
  };
}
