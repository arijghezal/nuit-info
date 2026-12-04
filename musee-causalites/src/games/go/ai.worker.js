import { Board, search } from './engine.js';

self.onmessage = (e) => {
  const { id, state, playouts, timeMs } = e.data;
  const b = new Board(state.n);
  b.cells.set(state.cells);
  b.ko = state.ko;
  b.toMove = state.toMove;
  b.passes = state.passes;
  b.captures[1] = state.captures[1];
  b.captures[2] = state.captures[2];
  b.moveCount = state.moveCount;
  b.lastMove = state.lastMove;
  const res = search(b, { playouts, timeMs });
  self.postMessage({ id, ...res });
};
