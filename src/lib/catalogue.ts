import { creatures } from "../data/creatures";
import { plats } from "../data/plats";
import { recettes } from "../data/recettes";
import { ressources } from "../data/ressources";
import type { Creature, Plat, Recette, Ressource } from "../data/types";
import { enAdresse } from "./texte";

export const recetteDe: ReadonlyMap<string, Recette> = new Map(recettes.map((r) => [r.en, r]));
export const ressourceDe: ReadonlyMap<string, Ressource> = new Map(ressources.map((r) => [r.en, r]));
export const platDe: ReadonlyMap<string, Plat> = new Map(plats.map((p) => [p.en, p]));
export const creatureDe: ReadonlyMap<string, Creature> = new Map(creatures.map((c) => [c.id, c]));

/** Ingrédients « au choix » : leur nom français, et l'objet dont on emprunte l'icône. */
export const ingredientsAuChoix: Record<string, { fr: string; icone?: string }> = {
  "Any Fruit": { fr: "Fruits, au choix", icone: "Luma Fruit" },
  "Any Vegetable": { fr: "Légumes, au choix", icone: "Yamroot" },
  "Any Mushroom": { fr: "Champignons, au choix", icone: "Redcap Mushroom" },
  "Any Seed": { fr: "Graines, au choix", icone: "Dawnberry Seed" },
  "Any Unprocessed Wood": { fr: "Bois brut, au choix" },
};

export type Objet = Recette | Ressource | Plat;

/** Un objet du jeu à partir de son nom anglais : craft d'abord, puis ressource, puis plat. */
export function trouverObjet(en: string): Objet | undefined {
  return recetteDe.get(en) ?? ressourceDe.get(en) ?? platDe.get(en);
}

/** Le nom à afficher : français si on l'a, anglais sinon. */
export function nomDe(en: string): string {
  const objet = trouverObjet(en);
  return objet ? objet.fr || objet.en : (ingredientsAuChoix[en]?.fr ?? en);
}

/** L'adresse de la fiche d'un objet, ou une chaîne vide s'il n'en a pas. */
export function lienVers(en: string): string {
  const recette = recetteDe.get(en);
  if (recette) return `#craft-${recette.id}`;
  const ressource = ressourceDe.get(en);
  if (ressource) return `#ressource-${enAdresse(ressource.fr)}`;
  return platDe.has(en) ? "#cuisine" : "";
}

/** Crafts et plats qui demandent cet objet, sans doublon. */
export function utilisationsDe(en: string): (Recette | Plat)[] {
  const parNom = new Map([...recettes, ...plats].map((x) => [x.en, x]));
  return [...parNom.values()].filter((x) => x.ingredients.some(([, nom]) => nom === en));
}

export function iconeObjet(en: string): string {
  return `objet:${ingredientsAuChoix[en]?.icone ?? en}`;
}

export function iconeCreature(creature: Creature): string {
  return `bete:${creature.id}`;
}
