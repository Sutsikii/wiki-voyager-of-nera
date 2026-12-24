import type { ComponentType } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { trouverRubrique } from "../data/rubriques";
import type { Entree } from "../lib/recherche/entrees";
import { Base } from "../pages/Base";
import { Bateaux } from "../pages/Bateaux";
import { Combat } from "../pages/Combat";
import { Esprits } from "../pages/Esprits";
import { Plongee } from "../pages/Plongee";
import { PremiereHeure } from "../pages/PremiereHeure";

const PAGES: [id: string, Contenu: ComponentType][] = [
  ["debuter", PremiereHeure],
  ["base", Base],
  ["bateaux", Bateaux],
  ["combat", Combat],
  ["esprits", Esprits],
  ["plongee", Plongee],
];

/**
 * Les paragraphes des pages de guide, pour la recherche.
 * On affiche chaque page hors de l'écran et on lit ses blocs : rien à recopier quand un texte change.
 * À appeler depuis un événement, jamais pendant un rendu.
 */
export function lireLesBlocs(): Entree[] {
  return PAGES.flatMap(([id, Contenu]) => {
    const cadre = document.createElement("div");
    const racine = createRoot(cadre);
    flushSync(() => racine.render(<Contenu />));
    const blocs = [...cadre.querySelectorAll(".bloc[id]")].map((bloc) => ({
      titre: bloc.querySelector("h2")?.textContent ?? "",
      genre: trouverRubrique(id).nom,
      lien: `#${id}`,
      icone: `ile:${id}`,
      texte: bloc.textContent,
      bloc: bloc.id,
    }));
    racine.unmount();
    return blocs;
  });
}
