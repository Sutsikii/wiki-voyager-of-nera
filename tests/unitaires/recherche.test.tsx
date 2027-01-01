import { describe, expect, it } from "vitest";
import { lireLesBlocs } from "../../src/fenetres/blocsDesPages";
import { chercher, preparer } from "../../src/lib/recherche/chercher";
import { entrees, entreesPopulaires } from "../../src/lib/recherche/entrees";
import { compterFautes } from "../../src/lib/recherche/note";

const toutes = [...entrees, ...lireLesBlocs()].map(preparer);
const titres = (saisie: string) => chercher(saisie, toutes).map(({ titre }) => titre);

describe("la recherche", () => {
  it.each([
    ["planeur", "Planeur"],
    ["sharpstone", "Effilithe"],
    ["effilite", "Effilithe"],
    ["PLONGEE", "Plongée"],
    ["krakken", "Kraken des Abysses"],
    ["bouffe", "Cuisine"],
  ])("« %s » trouve « %s » en premier", (saisie, attendu) => expect(titres(saisie)[0]).toBe(attendu));

  it.each(["inviter un ami", "serveur", "multijoueur"])("« %s » mène à la page à plusieurs", (saisie) =>
    expect(titres(saisie).slice(0, 2)).toContain("Jouer à plusieurs"),
  );
  it("trouve aussi les paragraphes des pages", () => {
    const [premier] = chercher("trois réflexes", toutes);
    expect(premier).toMatchObject({ lien: "#combat", bloc: "s-base" });
  });
  it("ne confond pas « eau » et « bateau »", () => expect(titres("eau")).not.toContain("Bateaux"));
  it("trouve une compétence d'esprit", () => expect(titres("torrent")[0]).toBe("Torrent"));
  it("ne renvoie rien pour un mot sans rapport", () => expect(titres("xqzk")).toEqual([]));
  it("supporte un mot réservé de JavaScript", () => expect(() => titres("constructor")).not.toThrow());
  it("propose six entrées tant que rien n'est tapé", () => expect(entreesPopulaires).toHaveLength(6));
});

it("compte les fautes de frappe", () => {
  expect(compterFautes("kraken", "kraken", 2)).toBe(0);
  expect(compterFautes("karken", "kraken", 2)).toBe(1);
  expect(compterFautes("krak", "kraken", 2)).toBe(2);
});
