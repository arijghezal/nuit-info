import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { NODES, NODE_BY_ID } from '../data/nodes.js';

const KEY = 'musee-causalites:v1';
const Ctx = createContext(null);

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* stockage indisponible */ }
  return { done: {}, seenIntro: false };
}

export function ProgressProvider({ children }) {
  const [state, setState] = useState(load);
  const [toasts, setToasts] = useState([]);

  const persist = useCallback((updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const pushToast = useCallback((toast) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((t) => [...t, { id, ...toast }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const isDone = useCallback((id) => Boolean(state.done[id]), [state.done]);
  const isUnlocked = useCallback(
    (id) => NODE_BY_ID[id].causes.every((c) => state.done[c]),
    [state.done],
  );

  const complete = useCallback(
    (id, how = 'reussi') => {
      if (state.done[id]) return [];
      const newDone = { ...state.done, [id]: how };
      const unlocked = NODES.filter(
        (n) => !newDone[n.id] && n.causes.includes(id) && n.causes.every((c) => newDone[c]),
      );
      persist((s) => ({ ...s, done: { ...s.done, [id]: how } }));
      return unlocked;
    },
    [state.done, persist],
  );

  const reset = useCallback(() => persist({ done: {}, seenIntro: false }), [persist]);
  const markIntro = useCallback(() => persist((s) => ({ ...s, seenIntro: true })), [persist]);

  const value = useMemo(
    () => ({
      done: state.done,
      doneCount: Object.keys(state.done).length,
      total: NODES.length,
      isDone,
      isUnlocked,
      complete,
      reset,
      seenIntro: state.seenIntro,
      markIntro,
      toasts,
      pushToast,
    }),
    [state, isDone, isUnlocked, complete, reset, markIntro, toasts, pushToast],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useProgress = () => useContext(Ctx);
