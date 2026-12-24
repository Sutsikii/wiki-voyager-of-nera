import { familles } from "../data/familles";
import { recettes } from "../data/recettes";
import type { Recette } from "../data/types";
import { recetteDe } from "./catalogue";
import { rayons } from "./rayons";

/** Le niveau d'une recette est celui où elle s'ouvre dans l'Arbre du savoir. */
type RecetteANiveau = Recette & { niveau: number };
const aUnNiveau = (r: Recette | undefined): r is RecetteANiveau => Boolean(r?.niveau);
const recettesANiveau = recettes.filter(aUnNiveau);

export const NIVEAU_MAX = Math.max(...recettesANiveau.map((r) => r.niveau));

/** Construire et décorer : des dizaines de pièces par niveau, qui cacheraient le reste. */
const RAYONS_DE_LA_BASE = new Set(["Murs, sols et toits", "Meubles", "Lumières", "Décoration"]);

/** Un niveau relu dans le navigateur peut être abîmé : on le ramène entre 1 et le maximum. */
export function niveauValide(niveau: number): number {
  return Number.isFinite(niveau) ? Math.max(1, Math.min(NIVEAU_MAX, Math.round(niveau))) : 1;
}

/** Ce qui s'ouvre à ce niveau, avec les pièces de la base à part. */
export function nouveautesDuNiveau(niveau: number): { utiles: Recette[]; pourLaBase: Recette[] } {
  const nouvelles = recettesANiveau
    .filter((r) => r.niveau === niveau)
    .sort((a, b) => rayons.indexOf(a.type) - rayons.indexOf(b.type));
  return {
    utiles: nouvelles.filter((r) => !RAYONS_DE_LA_BASE.has(r.type)),
    pourLaBase: nouvelles.filter((r) => RAYONS_DE_LA_BASE.has(r.type)),
  };
}

export interface Equipement {
  famille: string;
  /** Le plus avancé qu'on peut fabriquer. */
  actuel?: RecetteANiveau;
  prochain?: RecetteANiveau;
}

/** Où en est le joueur dans une famille d'objets, voir data/familles.ts. */
export function equipementAuNiveau(idFamille: string, niveau: number): Equipement {
  const famille = familles.find((f) => f.id === idFamille);
  if (!famille) throw new Error(`Famille inconnue : ${idFamille}`);
  const objets = famille.lignes
    .map(([en]) => recetteDe.get(en))
    .filter(aUnNiveau)
    .sort((a, b) => a.niveau - b.niveau);
  return {
    famille: famille.titre,
    actuel: objets.findLast((r) => r.niveau <= niveau),
    prochain: objets.find((r) => r.niveau > niveau),
  };
}
