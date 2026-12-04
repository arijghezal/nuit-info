import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: './',
  worker: { format: 'es' },
  /*
    Le port est figé, et c'est volontaire.

    EVOLVE n'accepte la progression que depuis une origine exacte, inscrite
    dans son build. Si Vite choisissait un port libre au hasard, l'origine du
    musée changerait d'un lancement à l'autre et la poignée de main cesserait
    de fonctionner sans rien dire. `strictPort` préfère un échec bruyant à un
    compagnon silencieusement bloqué en génération 1.

    Pour en changer, il faut le changer AUSSI dans le build d'EVOLVE
    (VITE_MUSEUM_ORIGIN) — voir docs/compagnon-evolve.md.
  */
  server: {
    port: 5174,
    strictPort: true,
  },
});
