// Formatage des nombres à la française (virgule décimale, espace fine comme
// séparateur de milliers).
export const nb = (v, d = 0) => {
  if (!Number.isFinite(v)) return '∞';
  return v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
};
