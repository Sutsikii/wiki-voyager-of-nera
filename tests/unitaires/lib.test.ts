import { beforeEach, describe, expect, it } from "vitest";
import type { Ingredient } from "../../src/data/types";
import { ingredientsPour, totalARamasser } from "../../src/lib/fabrication";
import { creerMagasin } from "../../src/lib/magasin";
import { lireStockage } from "../../src/lib/stockage";
import { dateEnFrancais, dureeEnFrancais, enAdresse, normaliser } from "../../src/lib/texte";

describe("fabrication", () => {
  it("remonte jusqu'aux ressources à ramasser", () => {
    // 1 ficelle demande 8 fibres.
    expect(totalARamasser([[3, "Twine"]])).toEqual([["Plant Fiber", 24]]);
  });
  it("multiplie les ingrédients par la quantité voulue", () => {
    expect(ingredientsPour("Stone Pickaxe", 2)).toEqual([
      [10, "Stone"],
      [10, "Wood"],
    ]);
  });
  it("compte des lots entiers", () => {
    // Un lot donne 5 flèches, ou 5 clous pour 2 os.
    expect(ingredientsPour("Stone Arrow", 6)).toEqual([
      [2, "Stone"],
      [2, "Wood"],
    ]);
    expect(totalARamasser([[6, "Bone Nails"]])).toEqual([["Deepling Bones", 4]]);
  });
  it("partage un lot entre plusieurs crafts", () => {
    const os = (...besoins: Ingredient[]) =>
      totalARamasser(besoins).find(([en]) => en === "Deepling Bones")?.[1];
    // 2 clous par meuble, et 5 clous par lot de 2 os.
    expect(os([1, "Wooden Bench"], [1, "Wooden Chair"])).toBe(2);
    expect(os([3, "Wooden Bench"])).toBe(4);
    // Des clous voulus en plus sont pris dans le même lot.
    expect(os([1, "Wooden Bench"], [3, "Bone Nails"])).toBe(2);
  });
});

describe("texte", () => {
  it("prépare une recherche ou une adresse", () => {
    expect(normaliser("Étreinte")).toBe("etreinte");
    expect(enAdresse("Bois-de-corail d'été !")).toBe("bois-de-corail-d-ete");
  });
  it("écrit les dates en français", () => {
    expect(dateEnFrancais("2026-12-01")).toBe("1er décembre 2026");
    expect(dateEnFrancais("2026-08-24")).toBe("24 août 2026");
  });
  it("écrit les durées en français", () => {
    expect([0.5, 45, 100, 120, 485].map(dureeEnFrancais)).toEqual([
      "0,5 s",
      "45 s",
      "1 min 40",
      "2 min",
      "8 min 05",
    ]);
  });
});

describe("progression enregistrée", () => {
  beforeEach(() => localStorage.clear());

  it("est relue à la visite suivante", () => {
    creerMagasin<string[]>([], "essai").ecrire(["a"]);
    expect(creerMagasin<string[]>([], "essai").lire()).toEqual(["a"]);
  });
  it("repart de zéro si elle est abîmée", () => {
    localStorage.setItem("essai", "{pas du json");
    expect(lireStockage("essai", "défaut")).toBe("défaut");
  });
});
