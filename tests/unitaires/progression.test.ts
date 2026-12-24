import { beforeEach, describe, expect, it, vi } from "vitest";
import { etapes } from "../../src/data/premiereHeure";
import { adresses } from "./adresses";
import adressesPartagees from "./adresses-partagees.json";

/* Ce que les joueurs ont déjà : leur progression enregistrée et les liens qu'ils se sont envoyés. */

/** Une progression, telle qu'elle est écrite dans le navigateur d'un joueur. */
const ENREGISTRE = {
  "nera-etapes": { grotte: true },
  "nera-carnet": { rua: 1 },
  "nera-liste": { "Stone Pickaxe": 2 },
  "nera-coches": { Stone: true },
  "nera-menu": ["roasted-fish"],
  "nera-filtres2": { t: "Outils", s: "", n: 12, q: "" },
  "nera-signal": { texte: "Un brouillon" },
  "nera-calques2": ["coffre"],
  "nera-trouves": ["coffre654.581"],
  "nera-carte-filtre": "reste",
  "nera-points2": [{ c: "coin", t: "Ma base", d: "", x: 10, y: 20 }],
};

/** Ouvre le site comme à une nouvelle visite : les magasins relisent le navigateur. */
async function nouvelleVisite() {
  vi.resetModules();
  const magasins = await import("../../src/lib/magasins");
  const carte = await import("../../src/pages/carte-interactive/points");
  return {
    "nera-etapes": magasins.etapesFaites.lire(),
    "nera-carnet": magasins.carnet.lire(),
    "nera-liste": magasins.maListe.lire(),
    "nera-coches": magasins.ressourcesCochees.lire(),
    "nera-menu": magasins.menuDuRepas.lire(),
    "nera-filtres2": magasins.filtresCrafts.lire(),
    "nera-signal": magasins.brouillonSignalement.lire(),
    "nera-calques2": carte.calquesAffiches.lire(),
    "nera-trouves": carte.pointsTrouves.lire(),
    "nera-carte-filtre": carte.filtreCarte.lire(),
    "nera-points2": carte.mesPoints.lire(),
  };
}

describe("la progression des joueurs", () => {
  beforeEach(() => localStorage.clear());

  it("est relue avec les clés et la forme d'origine", async () => {
    for (const [cle, valeur] of Object.entries(ENREGISTRE)) localStorage.setItem(cle, JSON.stringify(valeur));
    expect(await nouvelleVisite()).toEqual(ENREGISTRE);
  });

  it("reprend les points posés sur l'ancienne carte", async () => {
    const ancien = { c: "ruine", t: "Mon repère", d: "", x: 345, y: 590 };
    const horsCadre = { c: "coin", t: "Tout au bord", d: "", x: 5000, y: 5000 };
    localStorage.setItem("nera-points", JSON.stringify([ancien, horsCadre]));
    expect((await nouvelleVisite())["nera-points2"]).toEqual([
      { ...ancien, c: "epreuve", x: 440, y: 730 },
      { ...horsCadre, x: 2500, y: 1150 },
    ]);
  });

  it("garde les étapes de la première heure", () => {
    const ids = etapes.map((etape) => etape.id);
    expect(ids).toEqual(
      expect.arrayContaining(["grotte", "plage", "savoir", "outils", "ancre", "guide", "eclair", "mise"]),
    );
  });
});

/*
 * adresses-partagees.json liste les adresses déjà publiées. Une adresse nouvelle n'a pas à y être.
 * Si une adresse doit vraiment disparaître, il faut l'accord de Sutsikii, puis l'enlever de la liste.
 */
it("aucun lien déjà partagé n'est cassé", () => {
  const actuelles = new Set(adresses);
  expect(adressesPartagees.filter((adresse) => !actuelles.has(adresse))).toEqual([]);
});
