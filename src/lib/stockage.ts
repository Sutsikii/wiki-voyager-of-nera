/** Lecture et écriture dans le navigateur. Ne plante jamais : le stockage peut être plein, bloqué ou abîmé. */
export function lireStockage<T>(cle: string, defaut: T): T {
  try {
    return (JSON.parse(localStorage.getItem(cle) ?? "null") as T | null) ?? defaut;
  } catch {
    return defaut;
  }
}

export function ecrireStockage(cle: string, valeur: unknown): void {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // Navigation privée ou stockage plein : le site marche, il n'enregistre juste pas.
  }
}
