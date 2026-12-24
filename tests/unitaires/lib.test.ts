import { beforeEach, describe, expect, it } from "vitest";
import { ingredientsPour, totalARamasser } from "../../src/lib/fabrication";
import { creerMagasin } from "../../src/lib/magasin";
import { lireStockage } from "../../src/lib/stockage";
import { dateEnFrancais, enAdresse, normaliser } from "../../src/lib/texte";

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
