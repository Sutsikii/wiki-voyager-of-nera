import type { Ingredient, Recette } from "../data/types";
import { recetteDe, ressourceDe } from "./catalogue";

/** Nom anglais → quantité. */
export type Quantites = Record<string, number>;

/** Se fabrique à partir d'autre chose, et ne se ramasse pas. */
export function seFabrique(en: string): boolean {
  return recetteDe.has(en) && !ressourceDe.has(en);
}

/**
 * Tout ce qu'il faut ramasser, les plus grosses quantités d'abord.
 * Un ingrédient partagé par plusieurs crafts est compté en une fois : un lot de 5 clous peut servir à deux meubles.
 */
export function totalARamasser(besoins: Ingredient[]): [en: string, quantite: number][] {
  const total: Quantites = {};
  const demander = (en: string, quantite: number) => (total[en] = (total[en] ?? 0) + quantite);
  for (const [quantite, en] of besoins) demander(en, quantite);

  for (const recette of dansLOrdre(besoins.map(([, en]) => en))) {
    const fabrications = Math.ceil(total[recette.en] / recette.quantite);
    delete total[recette.en];
    for (const [nombre, ingredient] of recette.ingredients) demander(ingredient, nombre * fabrications);
  }
  return Object.entries(total).sort((a, b) => b[1] - a[1]);
}

/** Les recettes à faire pour ces objets, chacune après toutes celles qui se servent de son résultat. */
function dansLOrdre(voulus: string[]): Recette[] {
  const vus = new Set<string>();
  const ordre: Recette[] = [];
  const visiter = (en: string) => {
    const recette = recetteDe.get(en);
    if (!recette || !seFabrique(en) || vus.has(en)) return;
    // Une construction ne se défait pas en ressources, sauf si c'est elle qu'on veut.
    if (recette.station === "Build" && !voulus.includes(en)) return;
    vus.add(en);
    for (const [, ingredient] of recette.ingredients) visiter(ingredient);
    ordre.unshift(recette);
  };
  voulus.forEach(visiter);
  return ordre;
}

/** Les ingrédients d'un craft pour en obtenir au moins `voulu`. */
export function ingredientsPour(en: string, voulu: number): Ingredient[] {
  const recette = recetteDe.get(en);
  if (!recette) return [];
  const fabrications = Math.ceil(voulu / recette.quantite);
  return recette.ingredients.map(([nombre, ingredient]) => [nombre * fabrications, ingredient]);
}
