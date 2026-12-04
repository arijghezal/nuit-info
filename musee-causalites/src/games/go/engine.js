// Moteur de go : plateau N×N avec bordure, captures, interdiction du suicide,
// règle du ko, décompte par zone (règles chinoises / Tromp-Taylor), komi 7,5.

export const EMPTY = 0;
export const BLACK = 1;
export const WHITE = 2;
export const EDGE = 3;
export const PASS = -1;
export const KOMI = 7.5;

export class Board {
  constructor(n = 9) {
    this.n = n;
    this.w = n + 2;
    this.size = this.w * this.w;
    this.cells = new Int8Array(this.size);
    this.ko = -1;
    this.toMove = BLACK;
    this.passes = 0;
    this.captures = [0, 0, 0];
    this.moveCount = 0;
    this.lastMove = PASS;
    for (let y = 0; y < this.w; y++)
      for (let x = 0; x < this.w; x++)
        if (x === 0 || y === 0 || x === this.w - 1 || y === this.w - 1) this.cells[y * this.w + x] = EDGE;
    this.smark = new Int32Array(this.size);
    this.lmark = new Int32Array(this.size);
    this.gen = 0;
    this.stack = new Int32Array(this.size);
    this.gbuf = new Int32Array(this.size);
    this.glen = 0;
    this.lastLib = -1;
    this.points = [];
    for (let y = 1; y <= n; y++) for (let x = 1; x <= n; x++) this.points.push(y * this.w + x);
  }

  pos(x, y) { return (y + 1) * this.w + (x + 1); }
  xy(p) { return [(p % this.w) - 1, Math.floor(p / this.w) - 1]; }

  clone() {
    const b = new Board(this.n);
    b.copyFrom(this);
    return b;
  }

  copyFrom(o) {
    this.cells.set(o.cells);
    this.ko = o.ko;
    this.toMove = o.toMove;
    this.passes = o.passes;
    this.captures[1] = o.captures[1];
    this.captures[2] = o.captures[2];
    this.moveCount = o.moveCount;
    this.lastMove = o.lastMove;
  }

  // Compte les libertés du groupe en p ; si collect, remplit gbuf/glen avec ses pierres.
  libs(p, collect = false) {
    const c = this.cells[p];
    const g = ++this.gen;
    const w = this.w;
    const cells = this.cells;
    let sp = 0;
    let n = 0;
    let libs = 0;
    this.stack[sp++] = p;
    this.smark[p] = g;
    while (sp) {
      const q = this.stack[--sp];
      if (collect) this.gbuf[n++] = q;
      const nb0 = q + 1, nb1 = q - 1, nb2 = q + w, nb3 = q - w;
      for (let k = 0; k < 4; k++) {
        const r = k === 0 ? nb0 : k === 1 ? nb1 : k === 2 ? nb2 : nb3;
        const v = cells[r];
        if (v === EMPTY) {
          if (this.lmark[r] !== g) { this.lmark[r] = g; libs++; this.lastLib = r; }
        } else if (v === c && this.smark[r] !== g) {
          this.smark[r] = g;
          this.stack[sp++] = r;
        }
      }
    }
    this.glen = n;
    return libs;
  }

  // Joue un coup. Renvoie false (et ne modifie rien) si illégal.
  play(p, color = this.toMove) {
    if (p === PASS) {
      this.ko = -1;
      this.passes++;
      this.toMove = 3 - color;
      this.moveCount++;
      this.lastMove = PASS;
      return true;
    }
    const cells = this.cells;
    if (cells[p] !== EMPTY || p === this.ko) return false;
    const opp = 3 - color;
    const w = this.w;
    cells[p] = color;
    let captured = 0;
    let capPos = -1;
    const nbs = [p + 1, p - 1, p + w, p - w];
    for (let k = 0; k < 4; k++) {
      const r = nbs[k];
      if (cells[r] === opp && this.libs(r, true) === 0) {
        for (let i = 0; i < this.glen; i++) cells[this.gbuf[i]] = EMPTY;
        captured += this.glen;
        capPos = this.gbuf[0];
      }
    }
    if (captured === 0 && this.libs(p) === 0) {
      cells[p] = EMPTY; // suicide interdit
      return false;
    }
    this.ko = -1;
    if (captured === 1) {
      const l = this.libs(p, true);
      if (l === 1 && this.glen === 1) this.ko = capPos;
    }
    this.captures[color] += captured;
    this.passes = 0;
    this.toMove = opp;
    this.moveCount++;
    this.lastMove = p;
    return true;
  }

  isLegal(p, color = this.toMove) {
    if (p === PASS) return true;
    if (this.cells[p] !== EMPTY || p === this.ko) return false;
    const tmp = this.clone();
    return tmp.play(p, color);
  }

  // Œil (heuristique classique) : voisins de la même couleur, diagonales majoritairement amies.
  isEye(p, color) {
    const c = this.cells;
    const w = this.w;
    if (c[p] !== EMPTY) return false;
    const n = [c[p + 1], c[p - 1], c[p + w], c[p - w]];
    for (let i = 0; i < 4; i++) if (n[i] !== color && n[i] !== EDGE) return false;
    const d = [c[p + w + 1], c[p + w - 1], c[p - w + 1], c[p - w - 1]];
    let opp = 0;
    let edge = 0;
    for (let i = 0; i < 4; i++) {
      if (d[i] === EDGE) edge++;
      else if (d[i] === 3 - color) opp++;
    }
    return edge > 0 ? opp === 0 : opp <= 1;
  }

  // Décompte par zone. dead : Set de positions considérées mortes (retirées).
  score(dead = null) {
    const cells = Int8Array.from(this.cells);
    if (dead) for (const p of dead) cells[p] = EMPTY;
    const owner = new Int8Array(this.size);
    let b = 0;
    let wt = 0;
    const seen = new Uint8Array(this.size);
    for (const p of this.points) {
      if (cells[p] === BLACK) { b++; owner[p] = BLACK; continue; }
      if (cells[p] === WHITE) { wt++; owner[p] = WHITE; continue; }
      if (seen[p]) continue;
      const region = [];
      let touch = 0;
      const st = [p];
      seen[p] = 1;
      while (st.length) {
        const q = st.pop();
        region.push(q);
        for (const r of [q + 1, q - 1, q + this.w, q - this.w]) {
          const v = cells[r];
          if (v === EMPTY && !seen[r]) { seen[r] = 1; st.push(r); }
          else if (v === BLACK) touch |= 1;
          else if (v === WHITE) touch |= 2;
        }
      }
      const who = touch === 1 ? BLACK : touch === 2 ? WHITE : EMPTY;
      for (const q of region) owner[q] = who;
      if (who === BLACK) b += region.length;
      if (who === WHITE) wt += region.length;
    }
    return { black: b, white: wt + KOMI, owner };
  }

  groupAt(p) {
    if (this.cells[p] !== BLACK && this.cells[p] !== WHITE) return [];
    this.libs(p, true);
    return Array.from(this.gbuf.subarray(0, this.glen));
  }
}

// ---------- Recherche arborescente Monte-Carlo (UCT + RAVE) ----------

function randInt(n) { return (Math.random() * n) | 0; }

// Partie aléatoire « raisonnable » : jamais combler ses propres yeux, captures prioritaires.
function playout(board, amaf, maxMoves) {
  const pts = board.points;
  const cand = new Int32Array(pts.length);
  let moves = 0;
  while (board.passes < 2 && moves < maxMoves) {
    const color = board.toMove;
    let played = false;
    // Heuristique : capturer le groupe adverse qui vient de jouer s'il est en atari.
    const last = board.lastMove;
    if (last !== PASS && board.cells[last] === 3 - color && Math.random() < 0.9) {
      if (board.libs(last) === 1) {
        const lib = board.lastLib;
        if (board.play(lib, color)) {
          if (amaf[lib] === 0) amaf[lib] = color;
          played = true;
        }
      }
    }
    if (!played) {
      let k = 0;
      for (let i = 0; i < pts.length; i++) if (board.cells[pts[i]] === EMPTY) cand[k++] = pts[i];
      while (k > 0) {
        const i = randInt(k);
        const p = cand[i];
        cand[i] = cand[--k];
        if (board.isEye(p, color)) continue;
        if (board.play(p, color)) {
          if (amaf[p] === 0) amaf[p] = color;
          played = true;
          break;
        }
      }
      if (!played) board.play(PASS, color);
    }
    moves++;
  }
  // Décompte rapide (fin de partie aléatoire : les cases vides sont des yeux)
  const c = board.cells;
  const w = board.w;
  let s = 0;
  for (let i = 0; i < pts.length; i++) {
    const p = pts[i];
    const v = c[p];
    if (v === BLACK) s++;
    else if (v === WHITE) s--;
    else {
      let b = 0, wh = 0;
      const nb = [c[p + 1], c[p - 1], c[p + w], c[p - w]];
      for (let j = 0; j < 4; j++) { if (nb[j] === BLACK) b++; else if (nb[j] === WHITE) wh++; }
      if (b && !wh) s++;
      else if (wh && !b) s--;
    }
  }
  return s - KOMI;
}

function finalOwner(board) {
  const c = board.cells;
  const w = board.w;
  const out = new Int8Array(board.size);
  for (const p of board.points) {
    const v = c[p];
    if (v === BLACK || v === WHITE) out[p] = v;
    else {
      let b = 0, wh = 0;
      for (const r of [p + 1, p - 1, p + w, p - w]) { if (c[r] === BLACK) b++; else if (c[r] === WHITE) wh++; }
      out[p] = b && !wh ? BLACK : wh && !b ? WHITE : 0;
    }
  }
  return out;
}

class Node {
  constructor(move, parent, mover) {
    this.move = move;
    this.parent = parent;
    this.mover = mover; // couleur qui a joué move
    this.children = [];
    this.untried = null;
    this.n = 0;
    this.w = 0;
    this.rn = 0;
    this.rw = 0;
  }
}

function candidates(board) {
  const color = board.toMove;
  const out = [];
  for (const p of board.points) {
    if (board.cells[p] !== EMPTY || p === board.ko) continue;
    if (board.isEye(p, color)) continue;
    if (board.isLegal(p, color)) out.push(p);
  }
  return out;
}

export function search(root, { playouts = 2000, timeMs = 4000 } = {}) {
  const t0 = performance.now();
  const color = root.toMove;
  const rootNode = new Node(PASS, null, 3 - color);
  rootNode.untried = candidates(root);
  const legal = rootNode.untried.slice();
  if (legal.length === 0) return { move: PASS, winrate: 0.5, visits: 0, ownership: null, legal: 0 };
  const board = root.clone();
  const amaf = new Int8Array(root.size);
  const own = new Float32Array(root.size);
  const K = 300;
  let it = 0;
  for (; it < playouts; it++) {
    if ((it & 63) === 0 && performance.now() - t0 > timeMs) break;
    board.copyFrom(root);
    amaf.fill(0);
    let node = rootNode;
    // Sélection
    while (node.untried !== null && node.untried.length === 0 && node.children.length) {
      let best = null;
      let bestV = -Infinity;
      const lnN = Math.log(node.n + 1);
      for (const ch of node.children) {
        const q = ch.n ? ch.w / ch.n : 0.5;
        const rq = ch.rn ? ch.rw / ch.rn : 0.5;
        const beta = ch.rn ? Math.sqrt(K / (3 * ch.n + K)) : 0;
        const v = (1 - beta) * q + beta * rq + 0.35 * Math.sqrt(lnN / (ch.n + 1));
        if (v > bestV) { bestV = v; best = ch; }
      }
      board.play(best.move, board.toMove);
      if (amaf[best.move] === 0 && best.move !== PASS) amaf[best.move] = best.mover;
      node = best;
    }
    // Expansion
    if (node.untried === null) node.untried = candidates(board);
    if (node.untried.length) {
      const i = randInt(node.untried.length);
      const m = node.untried[i];
      node.untried[i] = node.untried[node.untried.length - 1];
      node.untried.pop();
      const mover = board.toMove;
      if (board.play(m, mover)) {
        amaf[m] = amaf[m] || mover;
        const child = new Node(m, node, mover);
        node.children.push(child);
        node = child;
      }
    }
    // Simulation
    const result = playout(board, amaf, 200);
    const winner = result > 0 ? BLACK : WHITE;
    const fo = finalOwner(board);
    for (const p of root.points) own[p] += fo[p] === BLACK ? 1 : fo[p] === WHITE ? -1 : 0;
    // Rétropropagation (+ RAVE)
    for (let nd = node; nd; nd = nd.parent) {
      nd.n++;
      if (nd.mover === winner) nd.w++;
      for (const ch of nd.children) {
        if (amaf[ch.move] === ch.mover) {
          ch.rn++;
          if (ch.mover === winner) ch.rw++;
        }
      }
    }
  }
  let best = null;
  for (const ch of rootNode.children) if (!best || ch.n > best.n) best = ch;
  const ownership = Array.from(root.points, (p) => own[p] / Math.max(1, it));
  const top = rootNode.children
    .filter((c) => c.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 5)
    .map((c) => ({ move: c.move, visits: c.n, winrate: c.w / c.n }));
  return {
    move: best ? best.move : PASS,
    winrate: best && best.n ? best.w / best.n : 0.5,
    visits: it,
    ownership,
    top,
    legal: legal.length,
  };
}
