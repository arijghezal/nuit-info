/* ==========================================================================
   LA DERNIÈRE PENSÉE HUMAINE — moteur 2D
   Vue de côté, 320 x 180 px, mise à l'échelle entière, tuiles de 16 px.
   Marche, course, saut, interaction de proximité, parallaxe, et les deux
   modes de la mécanique signature (section 17).
   ========================================================================== */

import {
  PROPS, PERSONNAGES, VIEW_H, VIEW_W, WORLD_A, WORLD_B,
  drawAura, drawBackdrop, drawPerson, drawSky, rng, shade,
} from './art.js';

const GRAVITE = 0.42;
const SAUT = -5.2;
const MARCHE = 1.55;
const COURSE = 2.9;
const PORTEE = 26;          // distance d'interaction en pixels

export class Engine {
  constructor(canvas) {
    this.cv = canvas;
    this.cx = canvas.getContext('2d');
    this.cx.imageSmoothingEnabled = false;
    this.keys = new Set();
    this.loc = null;
    this.mode = 'humain';
    this.t = 0;
    this.player = { x: 40, y: 0, vy: 0, dir: 1, frame: 0, anim: 0, action: 'idle', sprite: 'alex-10' };
    this.cam = 0;
    this.prompt = null;
    this.onPrompt = () => {};
    this.onInteract = () => {};
    this.onExit = () => {};
    this.hidden = new Set();
    this.paused = false;
    this.last = 0;
    this.reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    this._kd = (e) => {
      const k = e.key.toLowerCase();
      if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' ', 'a', 'd', 'w', 'z'].includes(k)) e.preventDefault();
      if (this.paused) return;
      this.keys.add(k);
      if (k === ' ' || k === 'enter') this.interagir();
    };
    this._ku = (e) => this.keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', this._kd);
    window.addEventListener('keyup', this._ku);

    this._loop = (ts) => {
      const dt = Math.min(34, ts - (this.last || ts));
      this.last = ts;
      this.t += dt;
      if (!this.paused) this.update(dt / 16.67);
      this.render();
      this.raf = requestAnimationFrame(this._loop);
    };
    this.raf = requestAnimationFrame(this._loop);
  }

  destroy() {
    cancelAnimationFrame(this.raf);
    window.removeEventListener('keydown', this._kd);
    window.removeEventListener('keyup', this._ku);
  }

  setLocation(loc, entreeX = null, sprite = null) {
    this.loc = loc;
    this.pal = loc.world === 'B' ? WORLD_B : WORLD_A;
    if (sprite) this.player.sprite = sprite;
    this.player.x = entreeX ?? 46;
    this.player.y = loc.groundY - (PERSONNAGES[this.player.sprite]?.h ?? 22);
    this.player.vy = 0;
    this.cam = 0;
    this.decor = this.buildDecor(loc);
    this.prompt = null;
    this.onPrompt(null);
  }

  setMode(m) { this.mode = m; }
  setHidden(set) { this.hidden = set; }
  setPaused(p) {
    this.paused = p;
    if (p) this.keys.clear();
  }

  /** Pré-calcule un calque de décor : le parc est identique à chaque visite. */
  buildDecor(loc) {
    const cv = document.createElement('canvas');
    cv.width = loc.w;
    cv.height = VIEW_H;
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    const pal = this.pal;
    const r = rng(loc.back ?? 1);
    const gy = loc.groundY;

    // sol
    const interieur = String(loc.sky).startsWith('interieur');
    const sol = loc.sol ?? (interieur ? 'plancher' : loc.world === 'B' ? 'dalle' : 'herbe');
    c.fillStyle = pal.sol;
    c.fillRect(0, gy, loc.w, VIEW_H - gy);

    if (sol === 'plancher') {
      c.fillStyle = shade(pal.mur, -30);
      c.fillRect(0, gy, loc.w, VIEW_H - gy);
      c.fillStyle = shade(pal.mur, -48);
      c.fillRect(0, gy, loc.w, 2);
      for (let x = 0; x < loc.w; x += 26) {
        c.fillStyle = shade(pal.mur, -40);
        c.fillRect(x, gy + 3, 1, VIEW_H - gy);
        c.fillStyle = 'rgba(255,255,255,.04)';
        c.fillRect(x + 1, gy + 3, 24, 1);
      }
    } else if (sol === 'rue') {
      c.fillStyle = '#6f6a62';
      c.fillRect(0, gy, loc.w, VIEW_H - gy);
      c.fillStyle = '#b8b0a0';                       // trottoir
      c.fillRect(0, gy, loc.w, 7);
      c.fillStyle = '#8f8778';
      c.fillRect(0, gy + 7, loc.w, 2);
      for (let x = 0; x < loc.w; x += 22) {
        c.fillStyle = '#a69e8e';
        c.fillRect(x, gy, 1, 7);
      }
      for (let x = 8; x < loc.w; x += 40) {          // bande centrale
        c.fillStyle = '#d8d0b8';
        c.fillRect(x, gy + 20, 16, 2);
      }
    } else if (sol === 'dalle') {
      c.fillStyle = '#232838';
      c.fillRect(0, gy, loc.w, VIEW_H - gy);
      c.fillStyle = 'rgba(45,226,230,.22)';
      c.fillRect(0, gy, loc.w, 1);
      for (let x = 0; x < loc.w; x += 28) {
        c.fillStyle = 'rgba(45,156,255,.1)';
        c.fillRect(x, gy + 2, 1, VIEW_H - gy);
      }
      c.fillStyle = 'rgba(45,156,255,.06)';          // reflets humides
      for (let i = 0; i < loc.w / 18; i++) c.fillRect(r() * loc.w, gy + 6 + r() * 16, 10 + r() * 14, 1);
    } else {
      c.fillStyle = pal.solHaut;
      c.fillRect(0, gy, loc.w, 5);
      c.fillStyle = shade(pal.solHaut, -22);
      c.fillRect(0, gy + 5, loc.w, 1);
      for (let i = 0; i < loc.w / 3; i++) {          // touffes d'herbe
        const gx = r() * loc.w;
        c.fillStyle = r() > 0.5 ? shade(pal.vert, 14) : shade(pal.vert, -20);
        c.fillRect(gx, gy - 1 - Math.round(r() * 2), 1, 2 + r() * 2);
      }
      for (let i = 0; i < loc.w / 8; i++) {
        c.fillStyle = shade(pal.sol, r() > 0.5 ? 12 : -12);
        c.fillRect(r() * loc.w, gy + 7 + r() * 14, 2 + r() * 3, 1);
      }
    }

    // objets statiques (les animés sont dessinés à chaque image)
    this.animes = [];
    for (const pr of loc.props) {
      const f = PROPS[pr.t];
      if (!f) continue;
      if (pr.t === 'holopub' || pr.t === 'drone') { this.animes.push(pr); continue; }
      f(c, pr.x, gy, pal, r, pr.o ?? {});
    }
    return cv;
  }

  /** Tous les points interactifs visibles dans le mode courant. */
  cibles() {
    const l = this.loc;
    if (!l) return [];
    const out = [];
    for (const th of l.things ?? []) {
      if (this.hidden.has(th.id)) continue;
      out.push(th);
    }
    for (const a of l.actors ?? []) out.push({ ...a, t: 'talk', x: a.x });
    for (const e of l.exits ?? []) out.push({ ...e, t: 'exit', id: `exit-${e.to}` });
    return out;
  }

  update(k) {
    const l = this.loc;
    if (!l) return;
    const p = this.player;
    const sp = PERSONNAGES[p.sprite] ?? PERSONNAGES['alex-10'];
    const sol = l.groundY - sp.h;

    const gauche = this.keys.has('arrowleft') || this.keys.has('a');
    const droite = this.keys.has('arrowright') || this.keys.has('d');
    const court = this.keys.has('shift');
    const saute = this.keys.has('arrowup') || this.keys.has('w') || this.keys.has('z');

    const v = (court ? COURSE : MARCHE) * k;
    let bouge = false;
    if (gauche && !droite) { p.x -= v; p.dir = -1; bouge = true; }
    else if (droite && !gauche) { p.x += v; p.dir = 1; bouge = true; }
    p.x = Math.max(4, Math.min(l.w - 12, p.x));

    if (saute && p.y >= sol - 0.5) p.vy = SAUT;
    p.vy += GRAVITE * k;
    p.y += p.vy * k;
    if (p.y >= sol) { p.y = sol; p.vy = 0; }

    const enAir = p.y < sol - 0.5;
    p.action = enAir ? 'saut' : bouge ? 'walk' : 'idle';
    p.anim += (bouge ? (court ? 0.26 : 0.17) : 0.045) * k;
    p.frame = Math.floor(p.anim) % 4;

    // caméra
    const cible = Math.max(0, Math.min(l.w - VIEW_W, p.x - VIEW_W / 2));
    this.cam += (cible - this.cam) * Math.min(1, 0.14 * k);

    // interaction de proximité
    let best = null, bd = PORTEE;
    for (const c of this.cibles()) {
      const d = Math.abs((c.x ?? 0) - p.x);
      if (d < bd) { bd = d; best = c; }
    }
    const id = best?.id ?? null;
    if (id !== this.prompt?.id) {
      this.prompt = best ? { ...best } : null;
      this.onPrompt(this.prompt);
    }
  }

  interagir() {
    if (!this.prompt) return;
    if (this.prompt.t === 'exit') this.onExit(this.prompt);
    else this.onInteract(this.prompt);
  }

  render() {
    const c = this.cx;
    const l = this.loc;
    if (!l) return;
    const pal = this.pal;
    const cam = Math.round(this.cam);

    drawSky(c, pal, cam, this.reduced ? 0 : this.t, l.sky);
    if (!String(l.sky).startsWith('interieur')) drawBackdrop(c, pal, cam, this.t, l.sky, l.back ?? 1, l.groundY);
    else {
      // intérieur : plafond, mur, lambris, fenêtres à hauteur d'œil
      const futur = pal.id === 'B';
      c.fillStyle = shade(pal.mur, -18);
      c.fillRect(0, 0, VIEW_W, l.groundY);
      // plafond
      c.fillStyle = shade(pal.mur, futur ? -34 : -44);
      c.fillRect(0, 0, VIEW_W, 22);
      c.fillStyle = shade(pal.mur, futur ? -46 : -56);
      c.fillRect(0, 22, VIEW_W, 2);
      // luminaires, qui défilent avec la caméra
      for (let i = -1; i < 4; i++) {
        const x = Math.round(i * 110 - (cam * 0.9) % 110) + 60;
        c.fillStyle = shade(pal.mur, -60);
        c.fillRect(x + 11, 24, 2, 5);
        c.fillStyle = futur ? 'rgba(45,226,230,.75)' : '#fff3cf';
        c.fillRect(x, 29, 24, 3);
        c.fillStyle = futur ? 'rgba(45,226,230,.07)' : 'rgba(255,240,200,.09)';
        c.fillRect(x - 10, 32, 44, l.groundY - 32);
      }
      // fenêtres ou panneaux muraux, à hauteur d'œil
      for (let i = -1; i < 7; i++) {
        const x = Math.round(i * 128 - (cam * 0.55) % 128);
        const fy = l.groundY - 92;
        c.fillStyle = futur ? 'rgba(20,28,46,.9)' : '#9a7a52';
        c.fillRect(x - 2, fy - 2, 56, 42);
        c.fillStyle = futur ? 'rgba(45,156,255,.16)' : 'rgba(188,216,239,.75)';
        c.fillRect(x, fy, 52, 38);
        c.fillStyle = futur ? 'rgba(45,226,230,.3)' : 'rgba(255,255,255,.45)';
        c.fillRect(x, fy, 52, 1);
        c.fillRect(x + 25, fy, 2, 38);
        c.fillRect(x, fy + 18, 52, 2);
      }
      // lambris bas
      const ly = l.groundY - 26;
      c.fillStyle = shade(pal.mur, futur ? -26 : -16);
      c.fillRect(0, ly, VIEW_W, 26);
      c.fillStyle = shade(pal.mur, futur ? -46 : -40);
      c.fillRect(0, ly, VIEW_W, 2);
      for (let x = -(cam % 24); x < VIEW_W; x += 24) {
        c.fillStyle = shade(pal.mur, futur ? -36 : -28);
        c.fillRect(x, ly + 3, 1, 23);
      }
    }

    // décor
    c.drawImage(this.decor, -cam, 0);

    // objets animés
    const r2 = rng(7);
    for (const pr of this.animes ?? []) {
      PROPS[pr.t](c, pr.x - cam, pr.t === 'drone' ? 60 : l.groundY, pal, r2, this.reduced ? 0 : this.t);
    }

    // sorties
    for (const e of l.exits ?? []) {
      const x = e.x - cam;
      if (x < -20 || x > VIEW_W + 20) continue;
      const near = this.prompt?.id === `exit-${e.to}`;
      c.fillStyle = pal.id === 'B' ? 'rgba(45,226,230,.22)' : 'rgba(242,193,78,.3)';
      c.fillRect(x - 6, l.groundY - 30, 13, 30);
      if (this.mode === 'ia' || near) {
        c.fillStyle = pal.id === 'B' ? '#2de2e6' : '#8b5e3c';
        c.fillRect(x - 6, l.groundY - 31, 13, 1);
        this.flecheSortie(c, x, l.groundY - 38, e);
      }
    }

    // points interactifs
    for (const th of l.things ?? []) {
      if (this.hidden.has(th.id)) continue;
      const x = th.x - cam;
      if (x < -16 || x > VIEW_W + 16) continue;
      const cache = th.mode && th.mode !== (this.mode === 'humain' ? 'human' : 'ai');
      const y = l.groundY - 30 + (this.reduced ? 0 : Math.round(Math.sin(this.t / 420 + th.x) * 1.5));
      if (cache) { this.marqueurFaible(c, x, y); continue; }
      if (th.mode === 'human') this.marqueurHumain(c, x, y);
      else if (th.mode === 'ai') this.marqueurIA(c, x, y);
      else this.marqueur(c, x, y, th.t);
    }

    // PNJ
    for (const a of l.actors ?? []) {
      const promene = a.promene && !this.reduced ? Math.round(Math.sin(this.t / 2200) * a.promene) : 0;
      const sp = PERSONNAGES[a.sprite] ?? PERSONNAGES.passant;
      const x = a.x + promene - cam;
      if (x < -24 || x > VIEW_W + 24) continue;
      const fr = Math.floor(this.t / 260 + a.x) % 4;
      const marche = a.promene ? Math.cos(this.t / 2200) : 0;
      drawPerson(
        c, sp, Math.round(x), l.groundY - sp.h,
        a.promene ? fr : (fr >= 2 ? 2 : 0),
        a.promene ? (marche >= 0 ? 1 : -1) : (a.x > this.player.x ? -1 : 1),
        a.promene ? 'walk' : 'idle',
      );
      // ombre
      c.fillStyle = pal.ombre;
      c.fillRect(Math.round(x) - 1, l.groundY - 1, sp.h * 0.4, 1);
    }

    // AURA
    if (l.aura) drawAura(c, l.aura.x - cam, l.groundY - 24, this.t, this.mode === 'ia' ? 1 : 0.55);

    // Alex
    const sp = PERSONNAGES[this.player.sprite] ?? PERSONNAGES['alex-10'];
    c.fillStyle = pal.ombre;
    c.fillRect(Math.round(this.player.x - this.cam) - 1, l.groundY - 1, sp.h * 0.42, 1);
    drawPerson(
      c, sp, Math.round(this.player.x - this.cam), Math.round(this.player.y),
      this.player.frame, this.player.dir,
      this.player.action === 'saut' ? 'interact' : this.player.action,
    );

    // teinte du mode (section 17 : chaud en mode humain, bleu froid en mode IA)
    c.fillStyle = this.mode === 'humain' ? 'rgba(242,193,78,.07)' : 'rgba(45,156,255,.11)';
    c.fillRect(0, 0, VIEW_W, VIEW_H);
    if (this.mode === 'ia') {
      c.fillStyle = 'rgba(45,226,230,.05)';
      for (let y = 0; y < VIEW_H; y += 3) c.fillRect(0, y, VIEW_W, 1);
    }
    // vignette douce
    const g = c.createRadialGradient(VIEW_W / 2, VIEW_H / 2, 60, VIEW_W / 2, VIEW_H / 2, 200);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, pal.id === 'B' ? 'rgba(0,0,0,.35)' : 'rgba(40,24,8,.22)');
    c.fillStyle = g;
    c.fillRect(0, 0, VIEW_W, VIEW_H);

    // bulle d'interaction
    if (this.prompt) {
      const x = Math.round((this.prompt.x ?? 0) - cam);
      const y = l.groundY - (this.prompt.t === 'exit' ? 44 : 40);
      c.fillStyle = this.mode === 'humain' ? '#f2c14e' : '#2de2e6';
      c.fillRect(x - 1, y + 5, 3, 3);
      c.fillRect(x, y, 1, 5);
    }
  }

  marqueur(c, x, y, t) {
    const col = t === 'puzzle' ? '#e0683f' : t === 'item' ? '#f2c14e' : '#ffffff';
    c.fillStyle = 'rgba(0,0,0,.35)';
    c.fillRect(x - 3, y - 3, 7, 7);
    c.fillStyle = col;
    c.fillRect(x - 2, y - 2, 5, 5);
    c.fillStyle = 'rgba(0,0,0,.6)';
    c.fillRect(x, y - 1, 1, 2);
    c.fillRect(x, y + 2, 1, 1);
  }

  marqueurHumain(c, x, y) {
    c.fillStyle = 'rgba(242,193,78,.85)';
    c.fillRect(x - 1, y - 4, 3, 9);
    c.fillRect(x - 4, y - 1, 9, 3);
    c.fillStyle = '#fff6d8';
    c.fillRect(x, y, 1, 1);
  }

  marqueurIA(c, x, y) {
    c.fillStyle = 'rgba(45,226,230,.9)';
    c.fillRect(x - 3, y - 3, 7, 1);
    c.fillRect(x - 3, y + 3, 7, 1);
    c.fillRect(x - 3, y - 3, 1, 7);
    c.fillRect(x + 3, y - 3, 1, 7);
    c.fillStyle = '#dff3ff';
    c.fillRect(x - 1, y - 1, 3, 3);
  }

  marqueurFaible(c, x, y) {
    c.fillStyle = 'rgba(255,255,255,.14)';
    c.fillRect(x - 1, y, 3, 1);
    c.fillRect(x, y - 1, 1, 3);
  }

  flecheSortie(c, x, y, e) {
    c.fillStyle = this.pal.id === 'B' ? 'rgba(45,226,230,.9)' : 'rgba(139,94,60,.9)';
    if (e.haut) { c.fillRect(x, y - 3, 1, 5); c.fillRect(x - 1, y - 2, 3, 1); c.fillRect(x - 2, y - 1, 5, 1); }
    else if (e.bas) { c.fillRect(x, y - 3, 1, 5); c.fillRect(x - 1, y, 3, 1); c.fillRect(x - 2, y - 1, 5, 1); }
    else { c.fillRect(x - 2, y, 5, 1); c.fillRect(x + 1, y - 1, 1, 3); c.fillRect(x + 2, y - 2, 1, 5); }
  }
}

export { VIEW_W, VIEW_H };
