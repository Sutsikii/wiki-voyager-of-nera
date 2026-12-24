/** Petites fonctions d'animation communes aux films. */
export const borner = (v: number, min = 0, max = 1) => Math.max(min, Math.min(max, v));
/** Mélange a et b : k = 0 donne a, k = 1 donne b. */
export const melanger = (a: number, b: number, k: number) => a + (b - a) * k;
/** Départ et arrivée en douceur, de 0 à 1. */
export const lisser = (k: number) => {
  const b = borner(k);
  return b * b * (3 - 2 * b);
};
/** Où en est-on entre les instants a et b, en douceur ? */
export const entre = (a: number, b: number, instant: number) => lisser((instant - a) / (b - a));
/** Dépasse un peu l'arrivée avant de s'y poser. */
export const rebondir = (k: number) => {
  const b = borner(k) - 1;
  return 1 + 2.7 * b ** 3 + 1.7 * b ** 2;
};
