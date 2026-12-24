import type { Ingredient } from "../data/types";
import { recetteDe, ressourceDe } from "./catalogue";

/** Nom anglais → quantité. */
export type Quantites = Record<string, number>;

const PROFONDEUR_MAX = 9;

/** Se fabrique à partir d'autre chose, et ne se ramasse pas. */
export function seFabrique(en: string): boolean {
  return recetteDe.has(en) && !ressourceDe.has(en);
}

/** Ajoute à `total` ce qu'il faut ramasser pour obtenir `quantite` fois l'objet, en remontant ses recettes. */
function ajouter(en: string, quantite: number, total: Quantites, profondeur: number): void {
  const recette = recetteDe.get(en);
  const aRamasser =
    !recette ||
    !seFabrique(en) ||
    profondeur > PROFONDEUR_MAX ||
    (recette.station === "Build" && profondeur > 0);
  if (aRamasser) {
    total[en] = (total[en] ?? 0) + quantite;
    return;
  }
  const fabrications = Math.ceil(quantite / recette.quantite);
  for (const [nombre, ingredient] of recette.ingredients)
    ajouter(ingredient, nombre * fabrications, total, profondeur + 1);
}

/** Tout ce qu'il faut ramasser, les plus grosses quantités d'abord. */
export function totalARamasser(besoins: Ingredient[]): [en: string, quantite: number][] {
  const total: Quantites = {};
  for (const [quantite, en] of besoins) ajouter(en, quantite, total, 0);
  return Object.entries(total).sort((a, b) => b[1] - a[1]);
}

/** Les ingrédients d'un craft pour en obtenir au moins `voulu`. */
export function ingredientsPour(en: string, voulu: number): Ingredient[] {
  const recette = recetteDe.get(en);
  if (!recette) return [];
  const fabrications = Math.ceil(voulu / recette.quantite);
  return recette.ingredients.map(([nombre, ingredient]) => [nombre * fabrications, ingredient]);
}
