import type { ReactNode } from "react";
import type { Fait } from "../data/types";
import { Pastille } from "./Pastille";
import { Source } from "./Source";

type Ligne = Omit<Fait, "texte"> & { texte: ReactNode };

/** Une liste d'infos courtes, chacune avec sa source. */
export function Faits({ liste }: { liste: Ligne[] }) {
  return (
    <ul className="faits">
      {liste.map((fait, i) => (
        <li key={i}>
          {fait.texte}
          {fait.statut === "a_verifier" ? <Pastille statut="verifier" /> : <Source date={fait.date} />}
        </li>
      ))}
    </ul>
  );
}
