import planches from "../data/generated/planches.json";
import { image } from "./images";

/** Numéro de la planche, puis position de l'icône dedans (8 par ligne, 8 lignes). */
const icones = planches.icones as unknown as Record<string, [planche: number, place: number]>;

/** Où trouver le modèle à faire tourner. */
export type Tour = [
  fichier: string,
  premiere: number,
  vues: number,
  bas: number,
  largeur: number,
  colonnes: number,
];
const tours = planches.tours as unknown as Record<string, Tour>;

const PAR_LIGNE = 8;
const PREFIXE_RUBRIQUE = "ile:";

export type TailleIcone = "" | "moyenne" | "grande" | "geante";

export type ImageIcone = { src: string } | { fond: string; position: string } | null;

/**
 * L'image d'une icône. Une clé s'écrit « famille:nom » :
 * ile:<page ou biome>, objet:<nom anglais>, bete:<id>, esprit:<voie>, bateau:<coque>, carte:<catégorie>.
 */
export function imageIcone(cle: string, taille: TailleIcone = ""): ImageIcone {
  if (cle.startsWith(PREFIXE_RUBRIQUE)) {
    const dossier = taille === "grande" || taille === "geante" ? "grandes" : "petites";
    return { src: image(`rubriques/${dossier}/${cle.slice(PREFIXE_RUBRIQUE.length)}.webp`) };
  }
  const icone = icones[cle];
  if (!icone) return null;
  const [planche, place] = icone;
  const pourcent = (rang: number) => `${(rang / (PAR_LIGNE - 1)) * 100}%`;
  return {
    fond: `url(${image(`planches/i${planche}.webp`)})`,
    position: `${pourcent(place % PAR_LIGNE)} ${pourcent(Math.floor(place / PAR_LIGNE))}`,
  };
}

export function tourDe(cle: string): Tour | undefined {
  return tours[cle];
}
