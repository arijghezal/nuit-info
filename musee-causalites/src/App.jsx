import { useRoute } from './router.js';
import Accueil from './pages/Accueil.jsx';
import Frise from './pages/Frise.jsx';
import Room from './pages/Room.jsx';
import Fin from './pages/Fin.jsx';
import Annexe from './pages/Annexe.jsx';
import Controle from './pages/Controle.jsx';
import { Toasts } from './components/Layout.jsx';
import Compagnon from './components/Compagnon.jsx';

export default function App() {
  const { name, param } = useRoute();
  let page;
  if (name === 'frise') page = <Frise />;
  else if (name === 'salle') page = <Room key={param} id={param} />;
  else if (name === 'fin') page = <Fin />;
  else if (name === 'annexe') page = <Annexe />;
  else if (name === 'controle') page = <Controle focus={param} />;
  else page = <Accueil />;
  return (
    <>
      {page}
      <Toasts />
      {/* Hors du routeur : l'iframe d'EVOLVE survit au changement de salle. */}
      <Compagnon />
    </>
  );
}
