/* Audio minimal, muet par défaut (section 29).
   « Le bruit du stylo ne se fait entendre que quand Alex pense par lui-même. » */

let ctx = null;
let actif = false;

export const setSon = (v) => {
  actif = v;
  if (v && !ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
};
export const sonActif = () => actif;

function ton(freq, dur, type = 'sine', vol = 0.05) {
  if (!actif || !ctx) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  o.connect(g).connect(ctx.destination);
  o.start();
  o.stop(ctx.currentTime + dur);
}

/** Le stylo : mode humain, raisonnement autonome. */
export const sonStylo = () => {
  if (!actif || !ctx) return;
  for (let i = 0; i < 4; i++) setTimeout(() => ton(1400 + Math.random() * 900, 0.035, 'square', 0.018), i * 42);
};
/** Carillon doux : mode IA. */
export const sonChime = () => { ton(880, 0.16, 'sine', 0.04); setTimeout(() => ton(1320, 0.2, 'sine', 0.03), 70); };
export const sonPas = () => ton(110, 0.04, 'triangle', 0.02);
export const sonPorte = () => { ton(220, 0.1, 'triangle', 0.035); setTimeout(() => ton(160, 0.14, 'triangle', 0.03), 90); };
export const sonSucces = () => [0, 90, 180, 300].forEach((d, i) => setTimeout(() => ton([523, 659, 784, 1047][i], 0.22, 'sine', 0.04), d));
export const sonErreur = () => { ton(200, 0.12, 'sawtooth', 0.03); setTimeout(() => ton(150, 0.18, 'sawtooth', 0.025), 100); };
