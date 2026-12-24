import { trouverRubrique } from "../data/rubriques";
import { Icone } from "./Icone";

export function PageSuivante({ id }: { id: string }) {
  return (
    <a className="suite" href={`#${id}`}>
      <Icone cle={`ile:${id}`} />
      <span>
        <small>Page suivante</small>
        {trouverRubrique(id).nom}
      </span>
    </a>
  );
}
