import type { ReactNode } from "react";
import { lienVers, nomDe, trouverObjet } from "../lib/catalogue";
import { IconeObjet } from "./Icone";
import { NomAnglais } from "./NomAnglais";

/** Une ligne « icône, quantité, nom » d'une liste d'ingrédients. */
export function LigneIngredient({
  en,
  quantite,
  children,
}: {
  en: string;
  quantite: number;
  children?: ReactNode;
}) {
  const lien = lienVers(en);
  const contenu = (
    <>
      <IconeObjet en={en} />
      <b>{quantite}</b>
      <span>
        {nomDe(en)}
        <NomAnglais objet={trouverObjet(en)} />
      </span>
    </>
  );
  return (
    <li>
      {lien ? <a href={lien}>{contenu}</a> : <span className="nolien">{contenu}</span>}
      {children}
    </li>
  );
}
