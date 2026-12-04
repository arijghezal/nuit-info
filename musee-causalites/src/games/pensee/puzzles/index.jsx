import { Ordi, Preuves, Prologue } from './Chap1.jsx';
import { Feed, Rumeur } from './Chap2.jsx';
import { Devoir } from './Chap3.jsx';
import { Archive, Boite } from './Chap4.jsx';
import { Finale } from './Chap5.jsx';

export const PUZZLES = {
  prologue: { C: Prologue, titre: "Le terminal d'archives" },
  preuves: { C: Preuves, titre: 'Présenter une explication' },
  ordi: { C: Ordi, titre: 'Le poste en panne' },
  feed: { C: Feed, titre: 'Le Flux' },
  rumeur: { C: Rumeur, titre: 'Rétablir la vérité' },
  devoir: { C: Devoir, titre: 'Le devoir parfait' },
  archive: { C: Archive, titre: 'Archive restreinte' },
  boite: { C: Boite, titre: 'La boîte 7' },
  finale: { C: Finale, titre: 'Rétablir l\'équilibre' },
};

export default function Puzzle({ id, etat, action, fin }) {
  const p = PUZZLES[id];
  if (!p) return null;
  const { C } = p;
  return <C etat={etat} action={action} fin={fin} />;
}
