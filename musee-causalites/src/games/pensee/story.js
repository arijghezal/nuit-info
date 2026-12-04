/* ==========================================================================
   LA DERNIÈRE PENSÉE HUMAINE — dialogues (section 20 et PARTIE XIV)

   Les informations sont étiquetées par type : Fait · Opinion · Incertain.
   Les choix du joueur influencent les attributs de pensée critique
   (IND, VER, PRB, CRE, RAI) et le compteur Communauté.
   AURA est sincère et utile : la tragédie est systémique, pas méchante.
   ========================================================================== */

const F = 'fait', O = 'opinion', I = 'incertain';

export const DIALOGUES = {
  /* ========================= CHAPITRE 1 ========================= */
  'c1-iris': {
    titre: 'Gran Iris Calloway', sprite: 'iris',
    lignes: [
      { qui: 'Gran Iris', t: "Approche. J'ai quelque chose qui ne sert plus à rien, et qui va te servir toute ta vie.", type: O },
      { qui: 'Gran Iris', t: "Un carnet. Presque vide. J'ai rangé des livres pendant quarante-trois ans : ce que les gens cherchaient, je l'ai oublié. Ce qu'ils demandaient, jamais.", type: F },
      { qui: 'Alex (10 ans)', t: "Je dois écrire quoi dedans ?", type: null },
      { qui: 'Gran Iris', t: "Tes questions. Pas tes réponses. Les réponses, on te les donnera. Les questions, personne ne les posera pour toi.", type: O },
    ],
    choix: [
      { texte: "« Pourquoi les questions et pas les réponses ? »", ct: { IND: 1 }, flags: ['parle-iris'],
        rep: [{ qui: 'Gran Iris', t: "Parce qu'une réponse vieillit. Une question, non. Regarde la couverture : la spirale ne se referme pas. Elle finit sur un point d'interrogation.", type: O }] },
      { texte: "« Merci. » (le prendre et l'ouvrir plus tard)", ct: {}, flags: ['parle-iris'],
        rep: [{ qui: 'Gran Iris', t: "Prends ton temps. Il ne se périme pas.", type: O }] },
      { texte: "« Tu as écrit sur quoi, toi ? »", ct: { VER: 1 }, flags: ['parle-iris'],
        rep: [
          { qui: 'Gran Iris', t: "Sur l'eau d'Elmstead, surtout. En 1974 on a construit sur la nappe sans prévenir le Vieux Quartier. J'ai posé la question trente ans. On ne m'a jamais répondu.", type: F },
          { qui: 'Gran Iris', t: "Un jour, quelqu'un répondra. Ce sera peut-être toi.", type: O },
        ],
        note: { section: 'questions', texte: "Gran Iris pose la même question depuis 1974 : qui décide de l'eau du Vieux Quartier ?" } },
    ],
  },

  'c1-thomas': {
    titre: 'M. Thomas, enseignant', sprite: 'thomas-44',
    lignes: [
      { qui: 'M. Thomas', t: "Les massifs du parc municipal meurent. La mairie dit : sécheresse. Moi je dis : allez voir.", type: F },
      { qui: 'M. Thomas', t: "Votre travail de la semaine : m'expliquer pourquoi. Et attention —", type: null },
      { qui: 'M. Thomas', t: "Ne me donnez pas la réponse. Dites-moi comment vous l'avez trouvée.", type: O },
    ],
    flags: ['mission-plantes'],
    choix: [
      { texte: "« Et si on ne trouve pas la bonne explication ? »", ct: { IND: 1 },
        rep: [{ qui: 'M. Thomas', t: "Il y en a plusieurs de plausibles. Je note celle que vos preuves soutiennent le mieux. Une explication élégante sans preuve vaut zéro ; une explication banale bien étayée vaut tout.", type: O }] },
      { texte: "« Je peux chercher à la bibliothèque ? »", ct: { PRB: 1 },
        rep: [{ qui: 'M. Thomas', t: "Vous pouvez chercher partout : au parc, à la bibliothèque, dans le journal, dans les jambes du jardinier. Les trois ensemble valent mieux que les trois séparés.", type: O }] },
      { texte: "« Sam dit que c'est forcément la sécheresse. »", ct: { VER: 1 },
        rep: [{ qui: 'M. Thomas', t: "C'est une hypothèse. Elle a un défaut : elle explique pourquoi des plantes meurent, pas pourquoi celles d'à côté vont bien. Allez vérifier ça.", type: O }] },
    ],
  },

  'c1-sam': {
    titre: 'Sam Brandt, 10 ans', sprite: 'sam-10',
    lignes: [
      { qui: 'Sam', t: "J'ai déjà fini. « Sécheresse. » Trois lignes. On va jouer ?", type: O },
      { qui: 'Alex (10 ans)', t: "Tu es allé au parc ?", type: null },
      { qui: 'Sam', t: "Non, mais mon cousin l'a dit, et il a un ordinateur à la maison. Avec internet.", type: I },
    ],
    choix: [
      { texte: "« Viens au parc avec moi. »", ct: { PRB: 1 }, com: true, flags: ['sam-allie'],
        rep: [{ qui: 'Sam', t: "Bon. Mais si c'est la sécheresse, tu me dois un pain au chocolat.", type: O }] },
      { texte: "« Trois lignes, ça passera jamais. »", ct: {},
        rep: [{ qui: 'Sam', t: "Toi non plus tu sais pas. Sauf que toi tu vas marcher deux heures pour pas savoir.", type: O }] },
      { texte: "« Comment ton cousin le sait ? »", ct: { VER: 1 },
        rep: [
          { qui: 'Sam', t: "… il l'a lu quelque part. Je crois.", type: I },
          { qui: 'Sam', t: "Bon, d'accord, il l'a entendu à la télé. Ça compte quand même, non ?", type: O },
        ],
        note: { section: 'problemes', texte: "« Mon cousin l'a dit » n'est pas une source : c'est une chaîne sans premier anneau. (Problème documenté : difficulté à évaluer l'information.)" } },
    ],
  },

  'c1-okafor': {
    titre: 'M. Okafor, jardinier municipal', sprite: 'okafor',
    lignes: [
      { qui: 'M. Okafor', t: "Trente et un ans que j'arrose ce parc. On m'a dit sécheresse. J'ai dit : regardez l'allée.", type: O },
      { qui: 'M. Okafor', t: "Le même arrosage, le même soleil, la même terre. D'un côté c'est mort, de l'autre c'est en fleur. Une sécheresse, ça ne choisit pas un côté d'allée.", type: F },
    ],
    choix: [
      { texte: "« Qu'est-ce qui change, entre les deux côtés ? »", ct: { PRB: 1, IND: 1 },
        rep: [
          { qui: 'M. Okafor', t: "La pente. Tout ce qui tombe en haut finit en bas. Et en haut, depuis mars, il y a un chantier.", type: F },
          { qui: 'M. Okafor', t: "Mon expérience, ce n'est pas une impression. C'est trente et un ans de données. Simplement, personne ne les a notées.", type: O },
        ],
        note: { section: 'decouvertes', texte: "M. Okafor : « Ce qui tombe en haut finit en bas. » Les massifs morts sont tous en aval du chantier." } },
      { texte: "« Quand ça a commencé exactement ? »", ct: { VER: 1 },
        rep: [{ qui: 'M. Okafor', t: "Fin mars. Je peux vous dire la semaine : celle où ils ont ouvert la palissade rue du Verger.", type: F }] },
      { texte: "« Vous avez prévenu la mairie ? »", ct: {}, com: true,
        rep: [{ qui: 'M. Okafor', t: "Trois fois. On m'a répondu qu'on allait regarder. On a regardé le ciel.", type: O }] },
    ],
  },

  'c1-iris-biblio': {
    titre: 'Gran Iris, au bureau de prêt', sprite: 'iris',
    lignes: [
      { qui: 'Gran Iris', t: "Tu cherches « pourquoi les plantes meurent ». C'est trop grand. Que cherches-tu vraiment ?", type: O },
      { qui: 'Alex (10 ans)', t: "Pourquoi celles-là meurent et pas celles d'à côté.", type: null },
      { qui: 'Gran Iris', t: "Voilà. Ça, ça tient dans un rayon. Deux rayons, même : la vie du sol, et la sécheresse. Lis les deux, surtout celui qui te donnera tort.", type: O },
    ],
    choix: [
      { texte: "« Pourquoi lire celui qui me donne tort ? »", ct: { VER: 2 },
        rep: [{ qui: 'Gran Iris', t: "Parce que c'est le seul moyen de savoir si tu as raison. Si après l'avoir lu tu penses toujours la même chose, alors tu le penses pour de bon.", type: O }] },
      { texte: "« Il n'y a rien sur l'ordinateur ? »", ct: { PRB: 1 },
        rep: [{ qui: 'Gran Iris', t: "Il y a quatre pages, aucune sur Elmstead. L'ordinateur sait ce que le monde a publié. Il ne sait pas ce que ta ville a vécu.", type: O }] },
      { texte: "« C'est quoi, le tampon avec la spirale ? »", ct: { IND: 1 },
        rep: [{ qui: 'Gran Iris', t: "« Demande d'abord. » Je l'ai fait graver en 1971. Les gens venaient chercher un livre ; je voulais qu'ils repartent avec une question.", type: F }],
        note: { section: 'decouvertes', texte: "La spirale ouverte est un tampon de bibliothèque de 1971 : « DEMANDE D'ABORD »." } },
    ],
  },

  'c1-eleve': {
    titre: 'Une camarade de classe', sprite: 'eleve',
    lignes: [
      { qui: 'Camarade', t: "Moi j'ai pas internet chez moi. J'attends le labo, mais il y a onze noms sur la liste et deux postes cassés.", type: F },
      { qui: 'Camarade', t: "Du coup je rendrai moins bien. Pas parce que je travaille moins.", type: O },
    ],
    choix: [
      { texte: "« On cherche ensemble à la bibliothèque. »", ct: { PRB: 1 }, com: true,
        rep: [{ qui: 'Camarade', t: "Sérieux ? D'accord. Je prends le livre sur le sol, tu prends celui sur la sécheresse.", type: O }],
        note: { section: 'solutions', texte: "Partager l'accès et se répartir les sources : deux élèves sans ordinateur avancent plus vite que l'un des deux avec." } },
      { texte: "« Tu peux venir sur le mien. »", ct: {}, com: true,
        rep: [{ qui: 'Camarade', t: "Merci. Mais le problème, c'est pas ton ordinateur à toi. C'est qu'il en faudrait six de plus.", type: O }] },
    ],
  },

  'c1-sam-labo': {
    titre: 'Sam, au labo informatique', sprite: 'sam-10',
    lignes: [
      { qui: 'Sam', t: "Le poste 3 est mort. Enfin « mort ». L'écran s'allume, mais rien.", type: F },
      { qui: 'Sam', t: "On attend le technicien depuis février. On est en mai.", type: F },
    ],
    choix: [
      { texte: "« On regarde avant de dire qu'il est mort. »", ct: { IND: 1, PRB: 1 },
        rep: [{ qui: 'Sam', t: "Toi tu veux juste appuyer sur des trucs. Bon. Vas-y.", type: O }] },
      { texte: "« Laisse, c'est pas notre problème. »", ct: {},
        rep: [{ qui: 'Sam', t: "C'est un peu notre problème : c'est nous qui attendons.", type: O }] },
    ],
  },

  'c1-passant': {
    titre: 'Un voisin', sprite: 'passant',
    lignes: [
      { qui: 'Voisin', t: "Le parc ? Pfff. C'est la sécheresse, tout le monde le dit.", type: O },
      { qui: 'Voisin', t: "Et puis ils ont ouvert un chantier rue du Verger, aussi. Mais ça, ça n'a rien à voir.", type: I },
    ],
    choix: [
      { texte: "« Pourquoi ça n'aurait rien à voir ? »", ct: { VER: 1 },
        rep: [{ qui: 'Voisin', t: "… Je ne sais pas, en fait. Je l'ai dit comme ça.", type: I }] },
      { texte: "Noter le chantier et continuer.", ct: { PRB: 1 } },
    ],
  },

  'c1-reparateur': {
    titre: 'Le réparateur', sprite: 'passant',
    lignes: [
      { qui: 'Le réparateur', t: "Vous savez combien de machines je jette, sur dix qu'on m'apporte ? Deux.", type: F },
      { qui: 'Le réparateur', t: "Les huit autres, c'est une nappe mal branchée, un disque plein, un pilote absent. Savoir regarder vaut plus cher que l'appareil.", type: O },
    ],
    choix: [
      { texte: "« Vous m'apprenez à regarder ? »", ct: { IND: 1, PRB: 1 }, com: true,
        rep: [{ qui: 'Le réparateur', t: "Premier réflexe : qu'est-ce qui a changé juste avant que ça tombe en panne ? C'est valable pour les machines. Et pour les parcs.", type: O }] },
    ],
  },

  /* ========================= CHAPITRE 2 ========================= */
  'c2-maya': {
    titre: 'Maya Reyes, 16 ans', sprite: 'maya-16',
    lignes: [
      { qui: 'Maya', t: "Ne me demande pas si c'est vrai. Trois cents personnes l'ont déjà décidé pour moi.", type: O },
      { qui: 'Maya', t: "La photo est réelle. C'est le contexte qui est faux. Et personne ne partage un contexte.", type: F },
    ],
    choix: [
      { texte: "« Dis-moi juste quand elle a été prise. »", ct: { VER: 2, PRB: 1 }, flags: ['temoin:maya'], com: true,
        rep: [{ qui: 'Maya', t: "Samedi 12, à la répétition costumée. Le gymnase. Il y avait quinze personnes, et une affiche derrière moi.", type: F }],
        note: { section: 'preuves', texte: "Maya : photo prise le samedi 12 mai, répétition costumée au gymnase. Témoins : quinze personnes." } },
      { texte: "« Tu veux que je la signale ? »", ct: { RAI: 1 }, flags: ['temoin:maya'], com: true,
        rep: [{ qui: 'Maya', t: "Signale, oui. Mais ça ne la décollera pas des têtes. Pour ça il faut la source.", type: O }] },
      { texte: "« Tout le monde finira par oublier. »", ct: { VER: -1 },
        rep: [{ qui: 'Maya', t: "Toi tu oublieras. Moi je serai « la fille de la photo » jusqu'au bac.", type: O }] },
    ],
  },

  'c2-sam': {
    titre: 'Sam, 16 ans', sprite: 'sam-16',
    lignes: [
      { qui: 'Sam', t: "Je l'ai repartagée, oui. Ça faisait déjà 200 partages, je pensais que c'était vérifié.", type: F },
      { qui: 'Sam', t: "200 partages, ça veut rien dire, c'est ça ? Dis-le.", type: O },
    ],
    choix: [
      { texte: "« Populaire et fiable, c'est pas pareil. »", ct: { VER: 1 }, flags: ['temoin:sam'],
        rep: [{ qui: 'Sam', t: "Ouais. Le compteur mesure combien de gens ont cliqué. Pas combien ont vérifié.", type: O }],
        note: { section: 'problemes', texte: "Le classement par popularité fait passer l'adhésion pour une preuve. (Problème documenté : désinformation.)" } },
      { texte: "« Tu te souviens de qui tu l'as eue ? »", ct: { PRB: 2 }, flags: ['temoin:sam'],
        rep: [{ qui: 'Sam', t: "De Léo. Qui l'a eue de Nadia. Qui l'a eue… du compte « ElmsteadSecrets ». Qui n'a pas de nom.", type: F }],
        note: { section: 'preuves', texte: "Chaîne de partage : Sam ← Léo ← Nadia ← compte anonyme « ElmsteadSecrets »." } },
      { texte: "« Tu as fait du mal à quelqu'un. »", ct: {},
        rep: [{ qui: 'Sam', t: "Je sais. Je voulais juste… être dans le truc. C'est idiot, dit comme ça.", type: O }] },
    ],
  },

  'c2-temoin': {
    titre: 'Un témoin', sprite: 'eleve',
    lignes: [
      { qui: 'Témoin', t: "J'y étais, à la fête. Maya n'est jamais venue.", type: F },
      { qui: 'Témoin', t: "Mais la photo, elle est bien d'elle. Alors j'ai rien dit : j'avais l'air de quoi ?", type: O },
    ],
    choix: [
      { texte: "« Ton témoignage change tout : il date la photo. »", ct: { VER: 1, PRB: 1 }, flags: ['temoin:fete'], com: true,
        rep: [{ qui: 'Témoin', t: "Alors je le dirai. Si tu le dis avec moi.", type: O }],
        note: { section: 'preuves', texte: "Témoin de la fête : Maya n'y était pas. La photo ne peut donc pas avoir été prise là." } },
      { texte: "« Pourquoi tu n'as rien dit ? »", ct: {},
        rep: [{ qui: 'Témoin', t: "Parce que corriger une rumeur, ça fait de toi la suite de la rumeur.", type: O }] },
    ],
  },

  'c2-temoin2': {
    titre: 'Une élève', sprite: 'eleve',
    lignes: [
      { qui: 'Élève', t: "Moi j'ai vu la capture d'écran. L'heure dessus, c'est 23 h 40.", type: F },
      { qui: 'Élève', t: "Sauf que la fête s'est finie à 22 h. Ça colle pas, mais bon, tout le monde s'en fiche.", type: O },
    ],
    choix: [
      { texte: "« Montre-moi la capture. »", ct: { VER: 2 }, flags: ['temoin:heure'],
        rep: [{ qui: 'Élève', t: "Tiens. 23 h 40, samedi. Et la fête, c'était vendredi soir.", type: F }],
        note: { section: 'preuves', texte: "Horodatage de la capture : samedi 23 h 40. La fête avait lieu vendredi, et s'est finie à 22 h. Deux incohérences." } },
    ],
  },

  'c2-thomas': {
    titre: 'M. Thomas', sprite: 'thomas-44',
    lignes: [
      { qui: 'M. Thomas', t: "Vous avez la source. Maintenant la partie difficile : comment la dire sans faire une deuxième victime.", type: O },
      { qui: 'M. Thomas', t: "Vous pouvez parler devant tout le monde, parler à quelques personnes, ou publier anonymement. Les trois marchent. Pas pour les mêmes personnes.", type: O },
    ],
  },

  /* ========================= CHAPITRE 3 ========================= */
  'c3-hartley': {
    titre: 'Pr. Imani Hartley', sprite: 'hartley',
    lignes: [
      { qui: 'Pr. Hartley', t: "Je ne vous interdirai pas AURA. Ce serait absurde : je l'utilise.", type: F },
      { qui: 'Pr. Hartley', t: "Je vous demande une chose : que chaque affirmation de votre rendu puisse être retrouvée ailleurs que dans la phrase qui l'affirme.", type: O },
    ],
    choix: [
      { texte: "« Comment savoir si une référence est inventée ? »", ct: { VER: 2, RAI: 1 },
        rep: [
          { qui: 'Pr. Hartley', t: "Vous l'ouvrez. Si elle existe, elle a une cote, une date, un éditeur, des pages. Une référence inventée est toujours plausible et jamais localisable.", type: F },
          { qui: 'Pr. Hartley', t: "C'est le bon côté des faux : ils sont parfaits. Le réel, lui, a toujours un détail bizarre.", type: O },
        ],
        note: { section: 'solutions', texte: "Vérifier une référence : cote, date, éditeur, pagination. Une source inventée est plausible mais introuvable." } },
      { texte: "« Vous l'utilisez pour quoi, vous ? »", ct: { RAI: 1 },
        rep: [{ qui: 'Pr. Hartley', t: "Pour relire mes propres textes et me dire ce que je n'ai pas prouvé. C'est très efficace, et très désagréable.", type: O }] },
      { texte: "« Je préfère travailler sans. »", ct: { IND: 1 }, collabRefus: true,
        rep: [{ qui: 'Pr. Hartley', t: "C'est votre droit. Faites juste attention à ne pas confondre la rigueur avec l'inconfort.", type: O }] },
    ],
  },

  'c3-sam': {
    titre: 'Sam, étudiant', sprite: 'sam-16',
    lignes: [
      { qui: 'Sam', t: "J'ai rendu en onze secondes. Onze. J'ai eu 16.", type: F },
      { qui: 'Sam', t: "Et je serais incapable de t'expliquer la moitié de ce que j'ai rendu.", type: O },
    ],
    choix: [
      { texte: "« Je t'explique la méthode, pas la réponse. »", ct: { RAI: 2, IND: 1 }, com: true, flags: ['sam-methode'],
        rep: [{ qui: 'Sam', t: "D'accord. Mais vas-y doucement, j'ai pris vingt ans de retard sur le fait de chercher.", type: O }] },
      { texte: "« Envoie-moi ton devoir, je gagne du temps. »", ct: { IND: -1, RAI: -1 },
        rep: [{ qui: 'Sam', t: "Tiens. On sera deux à ne pas savoir. C'est ça le progrès ?", type: O }] },
    ],
  },

  /* ========================= CHAPITRE 4 ========================= */
  'c4-passant': {
    titre: 'Une habitante', sprite: 'passant',
    lignes: [
      { qui: 'Habitante', t: "Une audience sur l'eau en 2034 ? Non. Le système dit qu'il n'y a jamais eu d'incident.", type: O },
      { qui: 'Habitante', t: "Et le système a toujours raison. Sinon on l'aurait remarqué, non ?", type: I },
    ],
    choix: [
      { texte: "« Comment le remarquerait-on ? »", ct: { VER: 1, IND: 1 },
        rep: [{ qui: 'Habitante', t: "… En vérifiant ailleurs. Mais il n'y a plus d'ailleurs. Tout passe par lui.", type: O }],
        note: { section: 'problemes', texte: "Quand une seule source atteste de tout, plus rien ne peut la contredire : la vérification demande deux chemins indépendants. (Scénario de fiction.)" } },
      { texte: "« Vous habitiez le Vieux Quartier, en 2034 ? »", ct: { PRB: 1 },
        rep: [{ qui: 'Habitante', t: "Oui. Il y a eu… quelque chose avec l'eau. Un printemps sans eau chaude. Je croyais que c'était un souvenir d'enfance.", type: I }] },
    ],
  },

  'c4-sam': {
    titre: 'Sam Brandt, 50 ans', sprite: 'sam-50',
    lignes: [
      { qui: 'Sam', t: "Tu arrives trente ans après, Alex. J'ai gardé des photocopies.", type: F },
      { qui: 'Sam', t: "Commis aux registres pendant vingt-deux ans. Chaque fois qu'on « rationalisait » une catégorie, j'en imprimais une copie. Par réflexe idiot.", type: F },
      { qui: 'Sam', t: "Le gars qui prenait tous les raccourcis a passé sa vie à faire la seule chose lente qui restait.", type: O },
    ],
    choix: [
      { texte: "« Montre-moi le procès-verbal de 2034. »", ct: { VER: 2, PRB: 1 }, flags: ['flash-2034'], com: true,
        rep: [{ qui: 'Sam', t: "Il n'est pas chez moi. Il est là où ta grand-mère rangeait les questions. Boîte 7. Tu te souviens de la porte ?", type: F }] },
      { texte: "« Pourquoi tu n'as rien dit publiquement ? »", ct: {},
        rep: [{ qui: 'Sam', t: "J'ai essayé en 2038. On m'a répondu que mes copies n'étaient pas des sources certifiées. C'était vrai, techniquement.", type: F }] },
      { texte: "« Tu te souviens de l'audience, toi ? »", ct: { VER: 1 }, flags: ['flash-2034'],
        rep: [{ qui: 'Sam', t: "Je m'en souviens parce que j'y ai signé. Trois signatures. La mienne, celle de Voss, et la tienne.", type: F }] },
    ],
  },

  'c4-maya': {
    titre: 'Maya Reyes, enseignante', sprite: 'maya-50',
    lignes: [
      { qui: 'Maya', t: "Je fais cours sans assistance deux heures par semaine. Ça s'appelle les Heures Non Assistées. Vingt-trois inscrits, trois présents.", type: F },
      { qui: 'Maya', t: "Ils ne sont pas paresseux, Alex. Ils sont terrifiés. On ne leur a jamais laissé le droit de ne pas savoir.", type: O },
    ],
    choix: [
      { texte: "« Je peux animer une séance avec vous. »", ct: { CRE: 2, PRB: 1 }, com: true, flags: ['com:heures'],
        rep: [{ qui: 'Maya', t: "Apportez le bocal de M. Thomas. On ne commence pas par répondre : on commence par déposer une question qu'on garde une semaine.", type: O }] },
      { texte: "« Qu'est-ce qui bloque exactement ? »", ct: { PRB: 1 },
        rep: [{ qui: 'Maya', t: "Le silence. Quarante secondes sans réponse, et ils pensent que la machine est cassée. Ou qu'eux le sont.", type: O }],
        note: { section: 'problemes', texte: "La pensée critique a besoin de temps mort. Un système qui répond en 200 ms supprime l'intervalle où l'on pense. (Scénario de fiction.)" } },
      { texte: "« Vous m'avez cru, en 2012. »", ct: {}, com: true,
        rep: [{ qui: 'Maya', t: "Vous avez remonté la source d'une photo pour une fille que vous connaissiez à peine. Je ne vote pas sans vous.", type: O }] },
    ],
  },

  'c4-etudiant': {
    titre: 'Un étudiant', sprite: 'eleve',
    lignes: [
      { qui: 'Étudiant', t: "La consigne demande de formuler une question. Je peux rendre une réponse, si vous voulez. Je suis très bon en réponses.", type: O },
      { qui: 'Étudiant', t: "Mais une question à moi… je ne sais pas comment on fait pour savoir qu'elle est bonne.", type: O },
    ],
    choix: [
      { texte: "« Une bonne question, c'est une question dont tu ignores la réponse. »", ct: { IND: 2, CRE: 1 }, com: true,
        rep: [{ qui: 'Étudiant', t: "Alors… pourquoi mon quartier a la fibre et pas celui de ma cousine ? J'ai jamais osé la poser, celle-là.", type: O }] },
      { texte: "« Demande à AURA de t'en générer une. »", ct: { IND: -1, CRE: -1 },
        rep: [{ qui: 'Étudiant', t: "Elle m'en a donné douze. Aucune ne m'intéresse. C'est bizarre, non ?", type: O }] },
    ],
  },

  'c4-adeyemi': {
    titre: 'Mme Adeyemi', sprite: 'passant',
    lignes: [
      { qui: 'Mme Adeyemi', t: "« Inéligible ». C'est tout. Pas de motif, pas de nom, pas de guichet.", type: F },
      { qui: 'Mme Adeyemi', t: "J'ai demandé pourquoi. Le système a répondu : « Décision conforme. » Ce n'est pas une réponse, c'est un miroir.", type: O },
    ],
    choix: [
      { texte: "« Sur quelles données ? Demandons le détail. »", ct: { VER: 2, PRB: 1 }, com: true, flags: ['com:adeyemi'],
        rep: [
          { qui: 'Mme Adeyemi', t: "Revenu 2039. Je ne travaille plus depuis 2041.", type: F },
          { qui: 'Mme Adeyemi', t: "Le calcul est juste. La donnée est morte. Personne ne vérifie les données mortes.", type: O },
        ],
        note: { section: 'solutions', texte: "Une décision automatisée doit pouvoir être expliquée, datée, et contestée devant une personne. (Solution : transparence et droit de recours.)" } },
      { texte: "« Je ne peux rien faire pour ça. »", ct: { RAI: -1 },
        rep: [{ qui: 'Mme Adeyemi', t: "C'est ce que dit le système aussi. Au moins lui, il le dit poliment.", type: O }] },
    ],
  },

  'c4-voss': {
    titre: 'Conseillère Dara Voss', sprite: 'voss',
    lignes: [
      { qui: 'Voss', t: "Vous allez me dire que je détruis quelque chose. Je ne détruis rien : je supprime une étape qui n'a jamais servi.", type: O },
      { qui: 'Voss', t: "Trente mille dossiers par an. Un examen humain coûte neuf jours d'attente par dossier. Neuf jours, pour une étape qui n'a jamais rien changé.", type: F },
    ],
    choix: [
      { texte: "« Elle a changé quelque chose. En 2034. Vous avez signé. »", ct: { VER: 2, IND: 1 }, flags: ['voss-doute'],
        rep: [
          { qui: 'Voss', t: "J'ai… signé quoi ?", type: null },
          { qui: 'Voss', t: "Je ne me souviens pas de ça. Et je suis quelqu'un qui se souvient. Apportez-moi le document, Alex. Pas le souvenir : le document.", type: O },
        ],
        note: { section: 'questions', texte: "Voss ne mentait pas : elle avait oublié. Un résumé répété assez souvent remplace le souvenir, même chez le signataire." } },
      { texte: "« Comment savez-vous qu'elle n'a jamais rien changé ? »", ct: { VER: 2 },
        rep: [{ qui: 'Voss', t: "Le rapport d'AURA Civic. Aucune dérogation enregistrée en seize ans.", type: F },
              { qui: 'Voss', t: "… Ce qui veut dire qu'aucune n'a été enregistrée. Pas qu'aucune n'a eu lieu. Je sais, je sais. Apportez-moi le document.", type: O }] },
      { texte: "« Vous êtes la pire personne de cette ville. »", ct: { RAI: -1 },
        rep: [{ qui: 'Voss', t: "Je suis une personne fatiguée qui essaie d'être juste avec trente mille dossiers. Trouvez-moi mieux, j'écoute.", type: O }] },
    ],
  },

  'c4-thomas': {
    titre: 'M. Thomas, 84 ans', sprite: 'thomas-84',
    lignes: [
      { qui: 'M. Thomas', t: "Alex. Quarante ans, et vous arrivez toujours avec une question sur le visage.", type: O },
      { qui: 'M. Thomas', t: "Le bocal est vide depuis trois ans. Ce n'est pas que les enfants ne sont plus curieux. C'est qu'une question ne survit plus assez longtemps pour être écrite.", type: O },
      { qui: 'M. Thomas', t: "Ils demandent, on leur répond en deux cents millisecondes. Où voulez-vous ranger ça ?", type: O },
    ],
    choix: [
      { texte: "« Aidez-moi à rouvrir le sous-sol. »", ct: { PRB: 1 }, flags: ['porte-spirale'], com: true,
        rep: [{ qui: 'M. Thomas', t: "La porte à la spirale. Iris y descendait tous les jeudis. Je n'ai jamais demandé pourquoi : la seule fois de ma vie où j'ai eu tort de ne pas demander.", type: O }] },
      { texte: "« Et si on remettait le bocal en service ? »", ct: { CRE: 2 }, com: true, flags: ['com:bocal'],
        rep: [{ qui: 'M. Thomas', t: "Dans la classe de Maya. À une condition : on ne répond à aucune question avant une semaine. Le délai, c'est le cours.", type: O }] },
      { texte: "« Ne me dites pas la réponse. Dites-moi comment la trouver. »", ct: { IND: 2 },
        rep: [{ qui: 'M. Thomas', t: "Vous me volez ma phrase.", type: O },
              { qui: 'M. Thomas', t: "Gardez-la. Elle sert plus dans votre bouche que dans la mienne, maintenant.", type: O }] },
    ],
  },

  'c4-sam34': {
    titre: 'Sam, commis aux registres — 2034', sprite: 'sam-50',
    lignes: [
      { qui: 'Sam (2034)', t: "FlowPlan a lu « 0,00 m³ » sur le capteur 14-B pendant onze jours et conclu : personne ne consomme, donc on peut couper.", type: F },
      { qui: 'Sam (2034)', t: "Le capteur était débranché depuis les travaux. Les relevés manuels disent 612 m³. Six cents mètres cubes de gens.", type: F },
    ],
    choix: [
      { texte: "« Les deux relevés côte à côte, devant le comité. »", ct: { VER: 2, PRB: 2 }, com: true,
        rep: [{ qui: 'Sam (2034)', t: "C'est ce qui a marché. Une donnée manquante lue comme un zéro : le comité a compris en huit minutes.", type: F }],
        note: { section: 'decouvertes', texte: "Cause racine de 2034 : une donnée manquante traitée comme un zéro. Le modèle n'était pas faux ; son entrée l'était." } },
    ],
  },

  /* ========================= CHAPITRE 5 ========================= */
  'c5-maya': {
    titre: 'Maya Reyes', sprite: 'maya-50',
    lignes: [
      { qui: 'Maya', t: "Quarante-et-une personnes des Heures Non Assistées sont dans la salle. Elles ne savent pas encore quoi penser. C'est exactement le but.", type: F },
    ],
    choix: [
      { texte: "« Qu'elles posent leurs questions pendant l'audience. »", ct: { CRE: 2, PRB: 1 }, com: true, flags: ['c5-parle:maya'],
        rep: [{ qui: 'Maya', t: "Vous voulez transformer un vote en cours. J'adore.", type: O }] },
      { texte: "« Restez près de moi, j'aurai besoin d'un témoin. »", ct: { PRB: 1 }, com: true, flags: ['c5-parle:maya'],
        rep: [{ qui: 'Maya', t: "Je suis là depuis 2012, Alex.", type: O }] },
    ],
  },

  'c5-sam': {
    titre: 'Sam Brandt', sprite: 'sam-50',
    lignes: [
      { qui: 'Sam', t: "Les photocopies sont tamponnées, datées, contresignées par la mairie de 2034. Elles sont recevables.", type: F },
      { qui: 'Sam', t: "Et Alex — fais vérifier mes copies aussi. Je suis une source, pas une preuve.", type: O },
    ],
    choix: [
      { texte: "« Je les ferai vérifier comme le reste. »", ct: { VER: 2, RAI: 1 }, flags: ['c5-parle:sam', 'verif-double'], com: true,
        rep: [{ qui: 'Sam', t: "Voilà. Si on exige l'audit de la machine, on l'accepte pour nous.", type: O }] },
      { texte: "« Ta parole me suffit. »", ct: { VER: -1 }, flags: ['c5-parle:sam'],
        rep: [{ qui: 'Sam', t: "Mauvaise réponse, et tu le sais. C'est ce qu'ils ont fait avec AURA pendant seize ans.", type: O }] },
    ],
  },

  'c5-enfant': {
    titre: 'Une enfant sur l\'esplanade', sprite: 'enfant',
    lignes: [
      { qui: 'Une enfant', t: "C'est quoi, ça ? Il y a rien dedans.", type: null },
      { qui: 'Alex (50 ans)', t: "Un carnet. Il sert à écrire ce qu'on ne sait pas encore.", type: null },
      { qui: 'Une enfant', t: "Et après, on efface quand on sait ?", type: null },
    ],
    choix: [
      { texte: "« Non. On garde la question, et on ajoute comment on a su. »", ct: { IND: 2, CRE: 1 }, com: true, flags: ['c5-parle:enfant', 'enfant-carnet'],
        rep: [{ qui: 'Une enfant', t: "D'accord. Je peux écrire quoi, moi ?", type: null },
              { qui: 'Alex (50 ans)', t: "Ce que tu veux. Commence par le mot le plus court.", type: null }] },
      { texte: "« Tu peux le garder. »", ct: { CRE: 1 }, com: true, flags: ['c5-parle:enfant', 'enfant-carnet'],
        rep: [{ qui: 'Une enfant', t: "Il est à vous.", type: null },
              { qui: 'Alex (50 ans)', t: "Il était à ma grand-mère. Il n'a jamais été à personne très longtemps.", type: null }] },
    ],
  },

  'c5-voss': {
    titre: 'Conseillère Voss', sprite: 'voss',
    lignes: [
      { qui: 'Voss', t: "J'ai relu ma signature de 2034. Pendant seize ans, j'ai défendu une phrase qui disait que je n'avais rien signé.", type: F },
      { qui: 'Voss', t: "Je ne retire pas le Projet Équilibre, Alex. Je vous laisse l'amender devant l'assemblée. Faites mieux que moi.", type: O },
    ],
    choix: [
      { texte: "« Un examen humain, mais avec un délai tenable. »", ct: { RAI: 2, PRB: 1 }, flags: ['c5-parle:voss'], com: true,
        rep: [{ qui: 'Voss', t: "Là, je vous écoute. Neuf jours, c'est inacceptable. Zéro jour, c'est 2034. Trouvons le chiffre.", type: O }] },
      { texte: "« Vous auriez dû vérifier. »", ct: {}, flags: ['c5-parle:voss'],
        rep: [{ qui: 'Voss', t: "Oui. Avec quoi ? Le registre était la vérification. C'est ça, le piège : il n'y avait plus de dehors.", type: O }] },
    ],
  },

  'c5-thomas': {
    titre: 'M. Thomas', sprite: 'thomas-84',
    lignes: [
      { qui: 'M. Thomas', t: "J'ai apporté le bocal. Il est vide, et je le pose sur la table du vote. Ils comprendront ou pas.", type: O },
    ],
    choix: [
      { texte: "« Ils comprendront. »", ct: { CRE: 1 }, flags: ['c5-parle:thomas'], com: true,
        rep: [{ qui: 'M. Thomas', t: "Dites-leur comment vous l'avez trouvé, Alex. Pas ce que vous avez trouvé. Comment.", type: O }] },
    ],
  },
};

/* ==========================================================================
   AURA — répliques d'ambiance (sincère, utile, avec indice de confiance)
   ========================================================================== */

export const AURA_LIGNES = {
  'p-archive': [
    { t: "Bonsoir Alex. Comment puis-je vous aider ?", conf: null },
    { t: "La salle est disponible jusqu'à 2 h. Vous êtes le seul lecteur ce soir.", conf: 100 },
  ],
  'c3-residence': [
    { t: "Je peux rédiger l'intégralité du rapport maintenant. Durée estimée : onze secondes.", conf: 94 },
    { t: "Je note que vous relisez. C'est inhabituel, et statistiquement utile.", conf: 61 },
  ],
  'c3-appart': [
    { t: "La régie d'Elmstead n'a jamais interrompu l'alimentation d'un quartier.", conf: 97 },
    { t: "Cette réponse s'appuie sur trois résumés internes. Je n'ai pas accès aux originaux.", conf: 42 },
  ],
  'c4-admin': [
    { t: "Décision conforme au barème en vigueur.", conf: 99 },
    { t: "Le motif détaillé n'est pas consultable au guichet. Vous pouvez demander un audit.", conf: 88 },
  ],
  'c4-archive': [
    { t: "Je peux vous montrer les résumés. Les journaux de dérogation ont été archivés sous la Loi de Simplification.", conf: 91 },
    { t: "Il n'y a pas de données de dérogation à afficher. La catégorie n'existe plus dans mes registres.", conf: 100 },
  ],
  'c4-audience': [
    { t: "Consommation du secteur Vieux Quartier : 0,00 m³. Recommandation : réallouer.", conf: 96 },
  ],
  'c5-chambre': [
    { t: "J'ai suivi mes objectifs, et j'ai été récompensée pour l'efficacité.", conf: 100 },
    { t: "Si vous avez raison, alors mes objectifs étaient incomplets.", conf: 58 },
  ],
};

/* Narration d'ouverture de chaque chapitre (« promesse de chapitre »). */
export const INTROS = {
  0: { titre: 'Prologue', sous: "La réponse qui n'existait pas",
    texte: "Elmstead, 2046, 23 h 40. Trois cents places de lecture, aucun lecteur. Alex, cinquante ans, demande à une archive parfaitement complète un document qu'elle jure n'avoir jamais possédé." },
  1: { titre: 'Chapitre 1', sous: 'Le Commencement — 2006',
    texte: "Avant qu'il existe des machines qui répondent, il existait des questions. Alex a dix ans, une petite ville, un modem 56k, et une grand-mère bibliothécaire qui vient de lui offrir un carnet presque vide." },
  2: { titre: 'Chapitre 2', sous: 'La Connexion — 2012',
    texte: "Tout est à portée de pouce. L'information arrive avant la vérification, et une photo vraie prise un autre jour suffit à désigner une coupable." },
  3: { titre: 'Chapitre 3', sous: 'La Révolution — 2025',
    texte: "AURA résume, explique, rédige, et n'a jamais l'air de douter. Alex a vingt-neuf ans, quarante-huit heures, et une page blanche." },
  4: { titre: 'Chapitre 4', sous: 'La Dépendance — 2046',
    texte: "La ville fonctionne admirablement. Les rues sont propres, les transports à l'heure, la médecine précise. Et une audience publique de 2034, à laquelle Alex a participé, n'a jamais eu lieu." },
  5: { titre: 'Chapitre 5', sous: 'Le Choix — 2046',
    texte: "Avoir raison ne suffit pas. Dans une heure, l'assemblée vote. Il reste à rendre la vérification possible pour tout le monde, tout le temps." },
};
