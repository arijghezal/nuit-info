/* ==========================================================================
   LA DERNIÈRE PENSÉE HUMAINE — direction artistique pixel
   Résolution de base 320 x 180, tuiles 16 x 16, personnages 20-24 px,
   mise à l'échelle entière (PARTIE XVI du document de conception).

   Tout est dessiné par code au pixel près : aucune image externe.
   ========================================================================== */

export const VIEW_W = 320;
export const VIEW_H = 180;
export const TILE = 16;

/* ---------- Palettes des deux mondes (section 6 et 7) ---------- */

export const WORLD_A = {
  id: 'A',
  jaune: '#f2c14e',
  vert: '#6ba368',
  brun: '#8b5e3c',
  ciel: '#5ba4e6',
  cielHaut: '#4e8fd6',
  cielBas: '#a8d4f2',
  sol: '#6b4a2e',
  solHaut: '#7d8f4e',
  mur: '#d9c7a8',
  murOmbre: '#b9a384',
  bois: '#8b5e3c',
  boisClair: '#b8834f',
  pierre: '#9a9488',
  lumiere: 'rgba(242,193,78,.16)',
  ombre: 'rgba(60,40,20,.25)',
  texte: '#2b1d12',
};

export const WORLD_B = {
  id: 'B',
  neon: '#2d9cff',
  violet: '#8e5bff',
  cyan: '#2de2e6',
  sombre: '#1e2230',
  cielHaut: '#141824',
  cielBas: '#2a3147',
  sol: '#232838',
  solHaut: '#343b52',
  mur: '#272d40',
  pierre: '#343b52',
  lumiere: 'rgba(45,226,230,.12)',
  ombre: 'rgba(0,0,0,.4)',
  texte: '#dff3ff',
  // Les objets hérités du monde A (bancs, pupitres, tableaux) existent encore
  // en 2046 : on leur donne des teintes froides plutôt que de les interdire.
  brun: '#4a4254',
  boisClair: '#5e5668',
  vert: '#4a7a6a',
  jaune: '#c9a85e',
  ciel: '#3a4f7a',
};

/** Le carnet reste toujours jaune chaud, dans les deux mondes (motif « Lumière »). */
export const CARNET_JAUNE = '#f2c14e';

/* ---------- Utilitaires de dessin pixel ---------- */

const px = (c, x, y, w, h, color) => {
  c.fillStyle = color;
  c.fillRect(x | 0, y | 0, w | 0, h | 0);
};

/** Dessine une grille de caractères : chaque caractère = 1 pixel. */
export function drawCells(c, rows, pal, ox, oy, flip = false) {
  const w = rows[0].length;
  for (let y = 0; y < rows.length; y++) {
    const line = rows[y];
    for (let x = 0; x < line.length; x++) {
      const col = pal[line[x]];
      if (!col) continue;
      px(c, ox + (flip ? w - 1 - x : x), oy + y, 1, 1, col);
    }
  }
}

/** Bruit déterministe : même décor à chaque visite. */
export function rng(seed) {
  let s = (seed * 2654435761) % 4294967296;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

/* ==========================================================================
   PERSONNAGES
   Générés à partir d'un jeu de paramètres : un seul routine de dessin
   produit les cinq âges d'Alex et tous les PNJ, avec la même grammaire
   visuelle (section 51 du document).
   ========================================================================== */

export const PEAU = { clair: '#f0c39a', moyen: '#c98a5e', fonce: '#8d5a3b', age: '#e6bda0' };

/**
 * @param {object} p  silhouette : taille, couleurs, coiffure, posture
 */
export function drawPerson(c, p, ox, oy, frame = 0, dir = 1, action = 'idle') {
  const h = p.h ?? 22;                 // hauteur totale en pixels
  const peau = p.peau ?? PEAU.clair;
  const peauOmbre = shade(peau, -28);
  const haut = p.haut ?? '#5ba4e6';    // vêtement du torse
  const hautOmbre = shade(haut, -34);
  const bas = p.bas ?? '#3f4c6b';      // jambes
  const cheveux = p.cheveux ?? '#3a2a1c';
  const flip = dir < 0;

  // proportions : tête ~ h/3.1, torse ~ h/2.6, jambes le reste
  const tete = Math.max(5, Math.round(h / 3.1));
  const torse = Math.round(h * 0.34);
  const jambes = h - tete - torse;
  const larg = Math.max(5, Math.round(h * 0.30));
  const cx = ox + 0;                   // origine = bord gauche du sprite
  let y = oy;

  // ---- marche : balancier sur 4 images
  const cycle = [0, 1, 0, -1][frame % 4];
  const pas = action === 'walk' ? cycle : 0;
  const souffle = action === 'idle' && frame % 4 >= 2 ? 1 : 0;
  y += souffle;

  const penche = p.courbe ?? 0;        // dos voûté (Gran Iris, M. Thomas âgé)

  // ---- cheveux arrière + tête
  const tx = cx + Math.round((larg - tete) / 2) + (flip ? -1 : 1) * 0;
  px(c, tx, y, tete, tete, peau);
  px(c, flip ? tx : tx + tete - 1, y + 1, 1, tete - 2, peauOmbre);

  // coiffure
  const cheveuxH = p.chauve ? 1 : Math.max(2, Math.round(tete * 0.42));
  px(c, tx, y, tete, cheveuxH, cheveux);
  if (p.coiffe === 'long') {
    px(c, tx - 1, y + 1, 1, tete + 2, cheveux);
    px(c, tx + tete, y + 1, 1, tete + 2, cheveux);
  } else if (p.coiffe === 'chignon') {
    px(c, tx + (flip ? -1 : tete), y + 1, 2, 2, cheveux);
  } else if (p.coiffe === 'bouclé') {
    px(c, tx - 1, y + 1, 1, 2, cheveux);
    px(c, tx + tete, y + 1, 1, 2, cheveux);
    px(c, tx + 1, y - 1, tete - 2, 1, cheveux);
  }
  if (p.chauve) {
    px(c, tx, y + 1, 1, 2, cheveux);
    px(c, tx + tete - 1, y + 1, 1, 2, cheveux);
  }

  // yeux (regard dans la direction de marche)
  const oeil = flip ? tx + 1 : tx + tete - 2;
  px(c, oeil, y + cheveuxH + 1, 1, 1, '#2b1d12');
  if (tete >= 7) px(c, flip ? oeil + 2 : oeil - 2, y + cheveuxH + 1, 1, 1, '#2b1d12');
  if (p.lunettes) {
    px(c, tx, y + cheveuxH + 1, tete, 1, '#4a4a55');
    px(c, oeil - 1, y + cheveuxH, 3, 3, 'rgba(220,240,255,.35)');
  }

  y += tete;

  // ---- torse
  const tox = cx + Math.round(penche) * (flip ? 1 : -1);
  px(c, tox, y, larg, torse, haut);
  px(c, flip ? tox : tox + larg - 1, y, 1, torse, hautOmbre);
  if (p.veste) {
    px(c, tox, y, 1, torse, shade(haut, -45));
    px(c, tox + larg - 1, y, 1, torse, shade(haut, -45));
  }
  if (p.echarpe) px(c, tox - 1, y, larg + 2, 2, p.echarpe);

  // ---- bras
  const brasY = y + 1;
  const brasL = Math.max(3, torse - 2);
  const bAvant = action === 'walk' ? -pas : action === 'interact' ? -2 : 0;
  const bArriere = action === 'walk' ? pas : 0;
  px(c, flip ? tox - 1 : tox + larg, brasY + bAvant, 1, brasL, haut);
  px(c, flip ? tox - 1 : tox + larg, brasY + bAvant + brasL, 1, 1, peau);
  px(c, flip ? tox + larg : tox - 1, brasY + bArriere, 1, brasL, hautOmbre);
  px(c, flip ? tox + larg : tox - 1, brasY + bArriere + brasL, 1, 1, peauOmbre);

  // carnet jaune à la main (signature d'Alex)
  if (p.carnet && action !== 'walk') {
    px(c, flip ? tox - 3 : tox + larg, brasY + brasL - 1, 3, 4, CARNET_JAUNE);
    px(c, flip ? tox - 3 : tox + larg, brasY + brasL - 1, 1, 4, shade(CARNET_JAUNE, -40));
  }

  y += torse;

  // ---- jambes
  const jx = cx;
  const demi = Math.max(2, Math.floor(larg / 2) - (larg % 2 ? 0 : 0));
  px(c, jx + 1, y, demi - 1, jambes - 1 + Math.abs(pas) * -1, bas);
  px(c, jx + larg - demi, y, demi - 1, jambes - 1 - Math.abs(pas) * 0, shade(bas, -25));
  if (action === 'walk') {
    px(c, jx + 1 + (flip ? -pas : pas), y + jambes - 2, demi - 1, 1, bas);
    px(c, jx + larg - demi - (flip ? -pas : pas), y + jambes - 2, demi - 1, 1, shade(bas, -25));
  }
  // chaussures
  px(c, jx + (flip ? -1 : 0) + (action === 'walk' ? (flip ? -pas : pas) : 0), y + jambes - 1, demi + 1, 1, p.chaussures ?? '#3a2a1c');
  px(c, jx + larg - demi - (action === 'walk' ? (flip ? -pas : pas) : 0), y + jambes - 1, demi + 1, 1, p.chaussures ?? '#3a2a1c');

  return { w: larg + 2, h };
}

/** Éclaircit (+) ou assombrit (−) une couleur hexadécimale. */
export function shade(hex, amount) {
  if (typeof hex !== 'string' || hex[0] !== '#') return hex ?? '#000';
  const n = parseInt(hex.slice(1), 16);
  const cl = (v) => Math.max(0, Math.min(255, v + amount));
  return `rgb(${cl((n >> 16) & 255)},${cl((n >> 8) & 255)},${cl(n & 255)})`;
}

/* ---------- Fiches des personnages (section 51) ---------- */

export const PERSONNAGES = {
  'alex-10': { h: 25, peau: PEAU.clair, haut: '#e0683f', bas: '#3f6bb0', cheveux: '#4a2f1d', carnet: true },
  'alex-16': { h: 29, peau: PEAU.clair, haut: '#5ba4e6', bas: '#2f3b57', cheveux: '#4a2f1d', coiffe: 'bouclé' },
  'alex-24': { h: 31, peau: PEAU.clair, haut: '#6ba368', bas: '#2a3246', cheveux: '#4a2f1d' },
  'alex-30': { h: 31, peau: PEAU.clair, haut: '#4c6b8a', bas: '#232a3c', cheveux: '#42301f', veste: true },
  'alex-50': { h: 31, peau: PEAU.age, haut: '#3c5a7a', bas: '#1f2634', cheveux: '#9aa3ae', veste: true, carnet: true, courbe: 0 },
  iris: { h: 28, peau: PEAU.age, haut: '#9b6fb5', bas: '#5a4a63', cheveux: '#d2cec4', coiffe: 'chignon', lunettes: true, courbe: 1 },
  'sam-10': { h: 25, peau: PEAU.moyen, haut: '#f2c14e', bas: '#4a5a3a', cheveux: '#2b1b12' },
  'sam-16': { h: 29, peau: PEAU.moyen, haut: '#f2c14e', bas: '#333f52', cheveux: '#2b1b12' },
  'sam-50': { h: 30, peau: PEAU.moyen, haut: '#8a7f6a', bas: '#2a2f3c', cheveux: '#55504a', courbe: 1 },
  'thomas-44': { h: 31, peau: PEAU.clair, haut: '#8b5e3c', bas: '#3a3a44', cheveux: '#5a4634', lunettes: true, veste: true },
  'thomas-84': { h: 28, peau: PEAU.age, haut: '#7a6a5a', bas: '#3a3a44', cheveux: '#eceae6', lunettes: true, courbe: 2, chauve: false },
  'maya-16': { h: 29, peau: PEAU.fonce, haut: '#d94f72', bas: '#2f3b57', cheveux: '#1d1512', coiffe: 'long' },
  'maya-50': { h: 31, peau: PEAU.fonce, haut: '#2de2e6', bas: '#232a3c', cheveux: '#2b2320', coiffe: 'chignon' },
  okafor: { h: 31, peau: PEAU.fonce, haut: '#6ba368', bas: '#6b5a3c', cheveux: '#2b2320', chauve: true },
  hartley: { h: 30, peau: PEAU.moyen, haut: '#8e5bff', bas: '#2a2f3c', cheveux: '#241a14', coiffe: 'chignon', lunettes: true },
  voss: { h: 31, peau: PEAU.clair, haut: '#46506b', bas: '#1f2430', cheveux: '#6a6f7a', veste: true },
  enfant: { h: 22, peau: PEAU.moyen, haut: '#2de2e6', bas: '#3f4c6b', cheveux: '#2b1b12', carnet: true },
  passant: { h: 30, peau: PEAU.moyen, haut: '#7a8ba3', bas: '#333a4a', cheveux: '#3a2f26' },
  eleve: { h: 28, peau: PEAU.clair, haut: '#c7d3e6', bas: '#2f3b57', cheveux: '#4a3a2a' },
};

/* ---------- AURA : hologramme, pas un personnage (section 51) ---------- */

export function drawAura(c, x, y, t, intensite = 1) {
  const pulse = 0.6 + 0.4 * Math.sin(t / 420);
  const cy = y - 10 + Math.sin(t / 700) * 1.5;
  c.save();
  c.globalAlpha = 0.85 * intensite;
  // noyau
  px(c, x - 1, cy - 1, 3, 3, '#dffcff');
  px(c, x - 3, cy, 7, 1, WORLD_B.cyan);
  px(c, x, cy - 3, 1, 7, WORLD_B.cyan);
  // anneau (losange de 9 px)
  c.globalAlpha = 0.55 * pulse * intensite;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + t / 900;
    px(c, x + Math.round(Math.cos(a) * 6), cy + Math.round(Math.sin(a) * 4), 1, 1, WORLD_B.neon);
  }
  // lignes de balayage
  c.globalAlpha = 0.2 * intensite;
  for (let i = -8; i <= 8; i += 3) px(c, x - 7, cy + i, 15, 1, WORLD_B.cyan);
  c.restore();
}

/* ==========================================================================
   DÉCORS — un peintre par type d'objet.
   Chaque fonction dessine à partir du pied de l'objet (x, solY).
   ========================================================================== */

const T = {
  /* ---- Monde A : chaud, vécu (section 49) ---- */
  arbre(c, x, y, p, r) {
    const hT = 46 + Math.round(r() * 20);
    px(c, x, y - hT, 4, hT, p.brun);
    px(c, x, y - hT, 1, hT, shade(p.brun, -34));
    px(c, x + 3, y - hT + 6, 5, 2, shade(p.brun, -18));   // branche
    px(c, x - 4, y - hT + 14, 5, 2, shade(p.brun, -18));
    const rr = 19 + Math.round(r() * 7);
    const cx2 = x + 2;
    const cy2 = y - hT - 8;
    for (let i = 0; i < 230; i++) {
      const a = r() * Math.PI * 2;
      const d = Math.sqrt(r()) * rr;
      const fx = cx2 + Math.round(Math.cos(a) * d);
      const fy = cy2 + Math.round(Math.sin(a) * d * 0.78);
      const t2 = r();
      px(c, fx, fy, 2, 2, t2 > 0.78 ? shade(p.vert, 30) : t2 > 0.3 ? p.vert : shade(p.vert, -26));
    }
    px(c, x - 5, y - 1, 14, 1, shade(p.vert, -42));
  },
  buisson(c, x, y, p, r) {
    for (let i = 0; i < 16; i++) {
      px(c, x + Math.round(r() * 12), y - 1 - Math.round(r() * 7), 2, 2, r() > 0.5 ? p.vert : shade(p.vert, -22));
    }
  },
  fleurs(c, x, y, p, r) {
    for (let i = 0; i < 6; i++) {
      const fx = x + i * 3;
      px(c, fx, y - 4, 1, 4, shade(p.vert, -10));
      px(c, fx - 1, y - 6, 3, 2, ['#e8637f', '#f2c14e', '#dfe8f2'][Math.floor(r() * 3)]);
    }
  },
  plantemorte(c, x, y, p) {
    px(c, x + 2, y - 7, 1, 7, '#7a6a4a');
    px(c, x, y - 7, 5, 1, '#8a7554');
    px(c, x + 4, y - 5, 2, 1, '#8a7554');
    px(c, x - 1, y - 1, 9, 1, '#6a5c42');
  },
  banc(c, x, y, p) {
    px(c, x, y - 7, 18, 2, p.boisClair);
    px(c, x, y - 12, 18, 2, p.boisClair);
    px(c, x + 1, y - 7, 2, 7, shade(p.brun, -20));
    px(c, x + 15, y - 7, 2, 7, shade(p.brun, -20));
  },
  lampadaire(c, x, y, p) {
    px(c, x + 1, y - 34, 2, 34, '#4a4f58');
    px(c, x - 1, y - 38, 6, 4, '#5a6068');
    px(c, x, y - 36, 4, 2, '#fff2c0');
  },
  maison(c, x, y, p, r, o = {}) {
    const w = o.w ?? 72;
    const h = o.h ?? 84;
    px(c, x, y - h, w, h, p.mur);
    px(c, x, y - h, w, 2, shade(p.mur, -30));
    px(c, x, y - 4, w, 4, shade(p.mur, -22));
    // toit
    for (let i = 0; i < 10; i++) px(c, x - 4 + i, y - h - i, w + 8 - i * 2, 1, '#9a5a44');
    // fenêtres
    for (let etage = 0; etage < (h > 70 ? 2 : 1); etage++) {
      for (let i = 0; i < (o.fen ?? 2); i++) {
        const fx = x + 10 + i * 26;
        const fy = y - h + 14 + etage * 30;
        px(c, fx - 1, fy - 1, 16, 14, shade(p.mur, -34));
        px(c, fx, fy, 14, 12, o.nuit ? '#f2c14e' : '#bcd8ef');
        px(c, fx + 6, fy, 1, 12, shade(p.mur, -45));
        px(c, fx, fy + 5, 14, 1, shade(p.mur, -45));
      }
    }
    px(c, x, y - 30, w, 1, shade(p.mur, -34));   // bandeau d'étage
    // porte
    px(c, x + w - 20, y - 26, 13, 26, p.brun);
    px(c, x + w - 10, y - 15, 1, 1, p.jaune);
  },
  ecole(c, x, y, p, r) {
    T.maison(c, x, y, p, r, { w: 120, h: 72, fen: 4 });
    px(c, x + 44, y - 92, 32, 20, shade(p.mur, -12));
    px(c, x + 56, y - 86, 9, 9, '#f7f3e8');  // horloge
    px(c, x + 60, y - 84, 1, 4, '#2b1d12');
    px(c, x + 60, y - 82, 3, 1, '#2b1d12');
  },
  bibliotheque(c, x, y, p, r) {
    px(c, x, y - 80, 110, 80, shade(p.mur, 10));
    for (let i = 0; i < 5; i++) px(c, x + 8 + i * 20, y - 70, 6, 70, shade(p.pierre, 18)); // colonnes
    for (let i = 0; i < 12; i++) px(c, x - 2 + i, y - 80 - i, 114 - i * 2, 1, shade(p.pierre, -10));
    px(c, x + 46, y - 30, 18, 30, p.brun);
  },
  etagere(c, x, y, p, r) {
    px(c, x, y - 52, 30, 52, shade(p.brun, -14));
    for (let et = 0; et < 4; et++) {
      const ey = y - 50 + et * 13;
      px(c, x + 1, ey + 11, 28, 2, shade(p.brun, -34));
      let bx = x + 2;
      while (bx < x + 27) {
        const bw = 2 + Math.floor(r() * 2);
        const bh = 8 + Math.floor(r() * 3);
        px(c, bx, ey + 11 - bh, bw, bh, ['#9b4a4a', '#3f6b8a', '#6b8a4a', '#8a6b3f', '#6b4a8a'][Math.floor(r() * 5)]);
        bx += bw + 1;
      }
    }
  },
  bureau(c, x, y, p) {
    px(c, x, y - 14, 34, 3, p.boisClair);
    px(c, x + 1, y - 11, 2, 11, shade(p.brun, -20));
    px(c, x + 31, y - 11, 2, 11, shade(p.brun, -20));
  },
  crt(c, x, y, p, r, o = {}) {
    px(c, x, y - 14, 3, 14, '#b8b0a0');       // table déjà posée ailleurs
    px(c, x, y - 32, 26, 22, '#ded6c4');      // boîtier
    px(c, x + 2, y - 30, 22, 16, o.on ? '#2f5a8a' : '#4a4a52');
    if (o.on) {
      px(c, x + 4, y - 28, 14, 1, '#bcd8ef');
      px(c, x + 4, y - 25, 18, 1, '#8ab4dd');
      px(c, x + 4, y - 22, 10, 1, '#8ab4dd');
    }
    px(c, x + 2, y - 13, 22, 2, '#c4bcaa');
    px(c, x + 6, y - 10, 18, 4, '#ded6c4');   // clavier
  },
  ecranplat(c, x, y, p, r, o = {}) {
    px(c, x + 10, y - 12, 4, 12, '#3a3f4a');
    px(c, x, y - 30, 24, 18, '#2a2f38');
    px(c, x + 1, y - 29, 22, 16, o.on ? '#2d4b8f' : '#1a1f28');
    if (o.on) for (let i = 0; i < 4; i++) px(c, x + 3, y - 27 + i * 4, 10 + i * 3, 1, '#9ec8f0');
  },
  tableau(c, x, y, p) {
    px(c, x, y - 56, 72, 34, '#2f4a3a');
    px(c, x, y - 56, 72, 2, p.brun);
    px(c, x, y - 24, 72, 2, p.brun);
    px(c, x + 6, y - 48, 26, 1, '#e8e4d8');
    px(c, x + 6, y - 44, 40, 1, '#cfd8c8');
    px(c, x + 6, y - 40, 18, 1, '#cfd8c8');
    px(c, x + 52, y - 46, 8, 8, '#e8e4d8');  // spirale au tableau
  },
  pupitre(c, x, y, p) {
    px(c, x, y - 12, 20, 3, p.boisClair);
    px(c, x + 1, y - 9, 2, 9, shade(p.brun, -26));
    px(c, x + 17, y - 9, 2, 9, shade(p.brun, -26));
    px(c, x, y - 22, 20, 2, shade(p.brun, -10));
  },
  etang(c, x, y, p, r, o = {}) {
    px(c, x, y - 3, 48, 3, o.sale ? '#5a6a4a' : '#4e8fd6');
    px(c, x + 3, y - 4, 42, 1, o.sale ? '#6a7a56' : '#78b4e8');
    for (let i = 0; i < 5; i++) px(c, x + 6 + i * 9, y - 2, 3, 1, 'rgba(255,255,255,.3)');
  },
  bidon(c, x, y, p) {
    px(c, x, y - 14, 11, 14, '#6b7a4a');
    px(c, x, y - 14, 11, 2, '#8a9a60');
    px(c, x + 2, y - 11, 7, 1, '#4a5a32');
    px(c, x + 11, y - 2, 8, 1, '#7a8a4a');   // flaque qui fuit
    px(c, x + 13, y - 1, 10, 1, '#6a7a3a');
  },
  poubelle(c, x, y, p) {
    px(c, x, y - 16, 13, 16, '#5a6068');
    px(c, x - 1, y - 18, 15, 2, '#6a7078');
    px(c, x + 2, y - 13, 1, 10, '#4a5058');
  },
  kiosque(c, x, y, p, r) {
    px(c, x, y - 34, 44, 34, '#b06a4a');
    px(c, x - 3, y - 38, 50, 4, '#8a4a34');
    px(c, x + 4, y - 28, 36, 14, '#f0e8d4');
    for (let i = 0; i < 4; i++) px(c, x + 6, y - 26 + i * 3, 30 - i * 4, 1, '#8a8276');
    px(c, x + 2, y - 10, 40, 2, '#8a4a34');
  },
  voiture(c, x, y, p, r, o = {}) {
    const col = o.col ?? ['#c44a4a', '#4a6ac4', '#dfdfdf', '#4a8a5a'][Math.floor(r() * 4)];
    px(c, x + 1, y - 13, 44, 9, col);
    px(c, x, y - 11, 46, 6, col);
    px(c, x + 9, y - 22, 27, 9, col);
    px(c, x + 11, y - 21, 11, 7, '#bcd8ef');
    px(c, x + 24, y - 21, 10, 7, '#bcd8ef');
    px(c, x + 9, y - 22, 27, 1, shade(col, 26));
    px(c, x, y - 6, 46, 2, shade(col, -55));
    px(c, x + 44, y - 12, 2, 2, '#ffe7a8');            // phare
    px(c, x, y - 12, 2, 2, '#e07a6a');
    for (const wx of [x + 7, x + 32]) {
      px(c, wx, y - 7, 8, 7, '#2b2b30');
      px(c, wx + 2, y - 5, 4, 4, '#6a6a74');
    }
  },
  bus(c, x, y, p) {
    px(c, x, y - 28, 78, 24, '#f2c14e');
    px(c, x + 4, y - 24, 70, 10, '#bcd8ef');
    for (let i = 0; i < 5; i++) px(c, x + 16 + i * 14, y - 24, 1, 10, '#8a7a4a');
    px(c, x + 6, y - 4, 7, 4, '#2b2b30');
    px(c, x + 62, y - 4, 7, 4, '#2b2b30');
  },

  /* ---- Monde B : avancé, propre, mais encore humain (section 50) ---- */
  tour(c, x, y, p, r, o = {}) {
    const h = o.h ?? 120;
    const w = o.w ?? 46;
    px(c, x, y - h, w, h, p.mur);
    px(c, x, y - h, w, 1, shade(p.neon, -40));
    for (let fy = y - h + 6; fy < y - 8; fy += 7) {
      for (let fx = x + 4; fx < x + w - 5; fx += 8) {
        const on = r() > 0.45;
        px(c, fx, fy, 5, 4, on ? (r() > 0.7 ? p.cyan : p.neon) : '#1b2030');
      }
    }
    px(c, x + w / 2 - 1, y - h - 8, 2, 8, p.neon);
    px(c, x + w / 2 - 2, y - h - 10, 4, 2, p.cyan);
  },
  terminal(c, x, y, p, r, o = {}) {
    px(c, x, y - 26, 14, 26, '#2a3043');
    px(c, x + 1, y - 24, 12, 16, o.off ? '#1a1f2c' : '#0f2a4a');
    if (!o.off) {
      px(c, x + 3, y - 22, 8, 1, p.cyan);
      px(c, x + 3, y - 19, 6, 1, p.neon);
      px(c, x + 3, y - 16, 9, 1, p.neon);
    }
    px(c, x - 2, y - 30, 18, 4, '#343b52');
  },
  holopub(c, x, y, p, r, t = 0) {
    const h = 34;
    const a = 0.4 + 0.25 * Math.sin(t / 500 + x);
    px(c, x + 6, y - 14, 2, 14, '#343b52');
    c.save();
    c.globalAlpha = a;
    px(c, x, y - 14 - h, 30, h, p.violet);
    c.globalAlpha = a + 0.25;
    px(c, x + 3, y - 14 - h + 5, 24, 2, p.cyan);
    px(c, x + 3, y - 14 - h + 11, 18, 2, '#dff3ff');
    px(c, x + 3, y - 14 - h + 17, 22, 2, p.cyan);
    px(c, x + 3, y - 14 - h + 25, 12, 2, '#dff3ff');
    c.restore();
  },
  drone(c, x, y, p, r, t = 0) {
    const dy = Math.round(Math.sin(t / 300 + x) * 2);
    px(c, x, y + dy, 10, 4, '#3a4257');
    px(c, x + 1, y + dy + 4, 8, 1, '#2a3043');
    px(c, x - 3, y + dy - 1, 4, 1, 'rgba(45,226,230,.6)');
    px(c, x + 9, y + dy - 1, 4, 1, 'rgba(45,226,230,.6)');
    px(c, x + 4, y + dy + 1, 2, 2, p.cyan);
  },
  vehiculeauto(c, x, y, p, r, t = 0) {
    px(c, x, y - 11, 52, 8, '#39415a');
    px(c, x + 6, y - 17, 40, 7, '#4a5472');
    px(c, x + 9, y - 16, 34, 5, 'rgba(45,226,230,.35)');
    px(c, x, y - 7, 52, 1, p.cyan);
    px(c, x + 2, y - 3, 48, 1, 'rgba(45,156,255,.35)');
  },
  banccyan(c, x, y, p) {
    px(c, x, y - 8, 22, 2, '#3a4257');
    px(c, x, y - 7, 22, 1, 'rgba(45,226,230,.4)');
    px(c, x + 2, y - 6, 2, 6, '#2f3648');
    px(c, x + 18, y - 6, 2, 6, '#2f3648');
  },
  etagerevide(c, x, y, p, r) {
    px(c, x, y - 52, 30, 52, '#2b3144');
    for (let et = 0; et < 4; et++) {
      const ey = y - 50 + et * 13;
      px(c, x + 1, ey + 11, 28, 2, '#232838');
      if (r() > 0.68) px(c, x + 3 + Math.floor(r() * 16), ey + 11 - 8, 3, 8, '#4a4236');
    }
    px(c, x + 4, y - 30, 22, 1, 'rgba(255,255,255,.07)');  // poussière
  },
  casier(c, x, y, p) {
    px(c, x, y - 40, 24, 40, '#2f3648');
    px(c, x + 11, y - 40, 1, 40, '#232838');
    px(c, x + 4, y - 26, 3, 1, p.cyan);
    px(c, x + 16, y - 26, 3, 1, p.cyan);
  },
  pupitreauto(c, x, y, p) {
    px(c, x, y - 12, 20, 3, '#39415a');
    px(c, x + 1, y - 9, 2, 9, '#2a3043');
    px(c, x + 17, y - 9, 2, 9, '#2a3043');
    px(c, x + 3, y - 20, 14, 8, 'rgba(45,156,255,.4)');
  },
  sas(c, x, y, p) {
    px(c, x, y - 48, 26, 48, '#1a1f2c');
    px(c, x, y - 48, 26, 1, p.neon);
    px(c, x, y - 1, 26, 1, p.neon);
    px(c, x + 12, y - 44, 2, 40, 'rgba(45,226,230,.5)');
  },
  coffre(c, x, y, p) {
    px(c, x, y - 18, 22, 18, '#5a5a62');
    px(c, x, y - 18, 22, 2, '#7a7a82');
    px(c, x + 8, y - 11, 6, 5, '#3a3a42');
    px(c, x + 10, y - 10, 2, 3, '#f2c14e');
    px(c, x + 2, y - 15, 5, 1, '#9a9aa2');
  },
  carton(c, x, y, p, r) {
    const w = 12 + Math.floor(r() * 8);
    px(c, x, y - 12, w, 12, '#8a6b4a');
    px(c, x, y - 12, w, 1, '#a68255');
    px(c, x + 2, y - 8, w - 4, 1, '#6b5238');
  },
  jarre(c, x, y, p) {
    px(c, x, y - 14, 14, 14, 'rgba(220,235,250,.5)');
    px(c, x, y - 16, 14, 2, '#b8b0a0');
    for (let i = 0; i < 7; i++) px(c, x + 2 + (i % 4) * 3, y - 4 - Math.floor(i / 4) * 3, 2, 2, '#f2c14e');
  },
};

export const PROPS = T;

/* ---------- Ciels et parallaxe ---------- */

export function drawSky(c, p, camX, t, preset) {
  const g = c.createLinearGradient(0, 0, 0, VIEW_H);
  if (preset === 'aube') { g.addColorStop(0, '#2a3147'); g.addColorStop(0.55, '#7a6a8a'); g.addColorStop(1, '#f0a070'); }
  else if (preset === 'nuit') { g.addColorStop(0, '#0c1020'); g.addColorStop(1, '#1e2230'); }
  else if (preset === 'interieur') { g.addColorStop(0, shade(p.mur, -8)); g.addColorStop(1, shade(p.mur, -26)); }
  else if (preset === 'interieurB') { g.addColorStop(0, '#1a1f2c'); g.addColorStop(1, '#121620'); }
  else if (p.id === 'B') {
    // 2046 : le futur n'a pas l'air détruit. Matin propre, lumière bleutée.
    g.addColorStop(0, '#1c2742'); g.addColorStop(0.55, '#3a4f7a'); g.addColorStop(1, '#7a90b8');
  }
  else { g.addColorStop(0, p.cielHaut); g.addColorStop(1, p.cielBas); }
  c.fillStyle = g;
  c.fillRect(0, 0, VIEW_W, VIEW_H);

  if (preset === 'nuit' || preset === 'aube') {
    const r = rng(11);
    for (let i = 0; i < 42; i++) {
      const sx = (r() * 900 - camX * 0.08) % VIEW_W;
      px(c, sx < 0 ? sx + VIEW_W : sx, r() * 70, 1, 1, 'rgba(255,255,255,.65)');
    }
  }
  if (preset === 'jour' && p.id === 'B') {
    // brume lumineuse et drones lointains, pas de nuages blancs
    for (let i = 0; i < 4; i++) {
      const hx = ((i * 180 - camX * 0.1) % 700 + 700) % 700 - 60;
      px(c, hx, 60 + i * 9, 150, 10, 'rgba(45,156,255,.06)');
    }
    const rd = rng(31);
    for (let i = 0; i < 5; i++) {
      let dx = (rd() * 800 - camX * 0.3 + t / 180) % (VIEW_W + 40) - 20;
      if (dx < -20) dx += VIEW_W + 40;
      const dy = 16 + rd() * 44;
      px(c, dx, dy, 3, 1, 'rgba(45,226,230,.5)');
      px(c, dx + 1, dy - 1, 1, 1, 'rgba(223,252,255,.7)');
    }
  }
  if (preset === 'jour' && p.id !== 'B') {
    const soleil = '#fff2c0';
    if (soleil) {
      const sx = 248 - ((camX * 0.04) % 40);
      px(c, sx - 7, 24, 15, 15, 'rgba(255,245,200,.22)');
      px(c, sx - 5, 26, 11, 11, soleil);
      px(c, sx - 6, 28, 13, 7, soleil);
    }
    // oiseaux
    const ro = rng(23);
    for (let i = 0; i < 4; i++) {
      let bx = (ro() * 700 - camX * 0.22 + t / 220) % (VIEW_W + 40) - 20;
      if (bx < -20) bx += VIEW_W + 40;
      const by = 18 + ro() * 34 + Math.sin(t / 600 + i) * 1.5;
      px(c, bx, by, 2, 1, 'rgba(60,70,90,.55)');
      px(c, bx + 2, by - 1, 2, 1, 'rgba(60,70,90,.55)');
      px(c, bx + 4, by, 2, 1, 'rgba(60,70,90,.55)');
    }
    // nuages (parallaxe lente)
    const r = rng(5);
    for (let i = 0; i < 8; i++) {
      const base = r() * 1200;
      const cy = 14 + r() * 36;
      let cx = (base - camX * 0.12 + t / 90) % (VIEW_W + 120) - 60;
      if (cx < -60) cx += VIEW_W + 120;
      for (let k = 0; k < 5; k++) px(c, cx + k * 7, cy + (k === 2 ? -3 : 0), 12, 5, 'rgba(255,255,255,.55)');
    }
  }
}

/** Silhouettes de fond, deuxième plan de parallaxe. */
export function drawBackdrop(c, p, camX, t, preset, seed, groundY = 150) {
  const r = rng(seed);
  if (p.id === 'A') {
    // collines lointaines
    for (let i = 0; i < 7; i++) {
      const x = ((i * 120 + r() * 40 - camX * 0.14) % 1100 + 1100) % 1100 - 90;
      const h = 22 + r() * 20;
      for (let k = 0; k < h; k++) px(c, x + k, groundY - 10 - h + k, 150 - k * 2, 1, 'rgba(110,128,120,.3)');
    }
    // deuxième plan bâti
    for (let i = 0; i < 10; i++) {
      const x = ((i * 86 + r() * 30 - camX * 0.35) % 1100 + 1100) % 1100 - 70;
      const h = 48 + r() * 52;
      px(c, x, groundY - 12 - h, 56 + r() * 26, h + 12, 'rgba(126,138,158,.42)');
      for (let fy = groundY - 8 - h; fy < groundY - 20; fy += 12) {
        if (r() > 0.45) px(c, x + 8, fy, 7, 6, 'rgba(255,255,255,.14)');
      }
    }
    px(c, 0, groundY - 12, VIEW_W, 12, 'rgba(104,128,92,.38)');
  } else {
    for (let i = 0; i < 13; i++) {
      const x = ((i * 72 + r() * 40 - camX * 0.35) % 1200 + 1200) % 1200 - 80;
      const h = 70 + r() * 100;
      const w2 = 36 + r() * 22;
      px(c, x, groundY - 12 - h, w2, h + 12, 'rgba(44,56,86,.8)');
      px(c, x, groundY - 12 - h, 1, h + 12, 'rgba(90,120,170,.5)');
      for (let fy = groundY - 8 - h; fy < groundY - 20; fy += 9) {
        for (let fx = x + 4; fx < x + w2 - 4; fx += 7) {
          if (r() > 0.55) px(c, fx, fy, 3, 3, r() > 0.7 ? 'rgba(45,226,230,.5)' : 'rgba(45,156,255,.4)');
        }
      }
    }
    px(c, 0, groundY - 12, VIEW_W, 12, 'rgba(26,32,50,.92)');
  }
}
