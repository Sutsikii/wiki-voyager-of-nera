import type { StatutNom } from "../data/types";

const ORIGINES: Partial<Record<StatutNom, string>> = {
  deduit: "Déduit des textes du jeu, à confirmer",
  maison: "Traduit par nous, à confirmer",
};

/** Un avertissement quand le nom français ne vient pas du jeu. */
export function origineDuNom({ fr, statutNom }: { fr: string | null; statutNom: StatutNom }) {
  return fr ? ORIGINES[statutNom] : undefined;
}
