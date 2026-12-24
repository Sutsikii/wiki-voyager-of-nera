import type { Fiabilite } from "../data/types";

const STATUTS: Record<Fiabilite, { classe: string; texte: string }> = {
  officiel: { classe: "ok", texte: "Notes officielles" },
  guide: { classe: "moyen", texte: "Guide de 2025, à vérifier" },
  verifier: { classe: "a", texte: "À compléter en jeu" },
  jeu: { classe: "ok", texte: "Lu dans les fichiers du jeu" },
  releve: { classe: "moyen", texte: "Relevé de décembre 2025, à vérifier" },
};

/** D'où vient l'info, et si on peut s'y fier. */
export function Pastille({ statut }: { statut: Fiabilite }) {
  const { classe, texte } = STATUTS[statut];
  return <span className={`statut ${classe}`}>{texte}</span>;
}
