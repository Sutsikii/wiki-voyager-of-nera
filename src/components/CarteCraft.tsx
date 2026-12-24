import type { Recette } from "../data/types";
import { IconeObjet } from "./Icone";
import { NomAnglais } from "./NomAnglais";

export function CarteCraft({ recette }: { recette: Recette }) {
  return (
    <a className="ccraft" href={`#craft-${recette.id}`}>
      <IconeObjet en={recette.en} />
      <span>
        <b>{recette.fr || recette.en}</b>
        <NomAnglais objet={recette} />
      </span>
      <small>{recette.niveau ? `niv. ${recette.niveau}` : ""}</small>
    </a>
  );
}
