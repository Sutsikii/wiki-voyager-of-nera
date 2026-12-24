import type { ReactNode } from "react";
import type { DateIso } from "../data/types";
import { Icone } from "./Icone";
import { Source } from "./Source";

/** Un encadré avec icône, titre, texte et source. */
export function FicheCourte({
  icone,
  titre,
  texte,
  date,
}: {
  icone?: string;
  titre: string;
  texte: ReactNode;
  date?: DateIso;
}) {
  return (
    <div className="fiche-b">
      {icone && <Icone cle={icone} taille="moyenne" />}
      <h3>{titre}</h3>
      <p>{texte}</p>
      <Source date={date} />
    </div>
  );
}
