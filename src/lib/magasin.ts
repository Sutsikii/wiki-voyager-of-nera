import { useSyncExternalStore } from "react";
import { ecrireStockage, lireStockage } from "./stockage";

/** Une valeur partagée entre plusieurs composants, et gardée quand on change de page. */
export interface Magasin<T> {
  lire(): T;
  ecrire(valeur: T | ((avant: T) => T)): void;
  abonner(rappel: () => void): () => void;
}

/** Avec une `cle`, la valeur est aussi enregistrée dans le navigateur du joueur. */
export function creerMagasin<T>(initial: T, cle?: string): Magasin<T> {
  let valeur = cle ? lireStockage(cle, initial) : initial;
  const abonnes = new Set<() => void>();
  return {
    lire: () => valeur,
    ecrire(suivante) {
      valeur = typeof suivante === "function" ? (suivante as (avant: T) => T)(valeur) : suivante;
      if (cle) ecrireStockage(cle, valeur);
      abonnes.forEach((rappel) => rappel());
    },
    abonner(rappel) {
      abonnes.add(rappel);
      return () => abonnes.delete(rappel);
    },
  };
}

export function useMagasin<T>(magasin: Magasin<T>): [T, Magasin<T>["ecrire"]] {
  return [useSyncExternalStore(magasin.abonner, magasin.lire), magasin.ecrire];
}
