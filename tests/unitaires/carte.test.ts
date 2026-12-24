import { describe, expect, it } from "vitest";
import {
  cleDe,
  estCochable,
  exporterProgression,
  HAUTEUR,
  LARGEUR,
  lireImport,
  pointsAffichables,
  pointsCochables,
} from "../../src/pages/carte-interactive/points";

const point = { c: "coin", t: "Ma base", d: "Sous le ponton", x: 120, y: 340 };
const importer = (recu: unknown) => lireImport(JSON.stringify(recu));

describe("les points de la carte", () => {
  it("se cochent chacun de leur côté", () => {
    expect(new Set(pointsCochables.map(cleDe)).size).toBe(pointsCochables.length);
  });

  it("ne se cochent pas s'ils bougent ou s'ils sont au joueur", () => {
    expect(estCochable({ ...point, c: "danger", r: 34 })).toBe(false);
    expect(estCochable({ ...point, moi: true })).toBe(false);
    expect(estCochable(point)).toBe(true);
  });

  it("ne mélangent pas ceux du jeu et ceux du joueur", () => {
    const affiches = pointsAffichables([point]);
    expect(affiches.filter((p) => p.moi)).toEqual([{ ...point, id: "m0", moi: true }]);
    expect(new Set(affiches.map((p) => p.id)).size).toBe(affiches.length);
  });
});

describe("le partage de la progression", () => {
  const cles = pointsCochables.slice(0, 3).map(cleDe);

  it("redonne ce qui a été copié", () => {
    expect(lireImport(exporterProgression(cles))).toEqual({ type: "progression", cles });
  });
  it("laisse de côté les points inconnus et les doublons", () => {
    const attendu = { type: "progression", cles: [cles[0]] };
    expect(lireImport(exporterProgression([cles[0], "inconnu1.1"]))).toEqual(attendu);
    expect(importer({ vus: [cles[0], cles[0], "inconnu1.1", 12, null] })).toEqual(attendu);
  });
});

describe("le partage des points du joueur", () => {
  it("redonne les points copiés", () => {
    expect(importer([point])).toEqual({ type: "points", points: [point] });
  });
  it("accepte les bords de la carte et les anciennes catégories", () => {
    const recus = [
      { ...point, x: 0, y: 0 },
      { ...point, x: LARGEUR, y: HAUTEUR, c: "sanctuaire" },
    ];
    expect(importer(recus)).toEqual({ type: "points", points: [recus[0], { ...recus[1], c: "autel" }] });
  });
  it.each([
    ["sans nom", { ...point, t: "  " }],
    ["au nom qui n'est pas un texte", { ...point, t: { a: 1 } }],
    ["de catégorie inconnue", { ...point, c: "volcan" }],
    ["hors de la carte", { ...point, x: LARGEUR + 1 }],
    ["à une position négative", { ...point, y: -1 }],
    ["à une position écrite en lettres", { ...point, x: "120" }],
    ["vide", null],
  ])("refuse un point %s", (_, recu) => {
    expect(importer([recu, point])).toEqual({ type: "points", points: [point] });
  });
  it("raccourcit les textes trop longs et enlève les champs en trop", () => {
    const recu = importer([{ ...point, t: "a".repeat(200), d: "b".repeat(500), h: "javascript:alert(1)" }]);
    expect(recu).toEqual({ type: "points", points: [{ ...point, t: "a".repeat(60), d: "b".repeat(160) }] });
  });
  it("s'arrête à 500 points", () => {
    const recu = importer(Array.from({ length: 600 }, () => point));
    expect(recu.type === "points" && recu.points.length).toBe(500);
  });
  it.each(["", "salut", "{", "null", "12", '{"vus":"tout"}'])("ne plante pas avec « %s »", (texte) => {
    expect(lireImport(texte)).toEqual({ type: "points", points: [] });
  });
});
