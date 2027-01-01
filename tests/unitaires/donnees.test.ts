import { existsSync, readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { astuces } from "../../src/data/astuces";
import { coffres } from "../../src/data/coffres";
import { creatures } from "../../src/data/creatures";
import { esprits } from "../../src/data/esprits";
import { familles } from "../../src/data/familles";
import points from "../../src/data/generated/points.json";
import type { PointCarte } from "../../src/data/types";
import { glitchs } from "../../src/data/glitchs";
import { nouveautes } from "../../src/data/nouveautes";
import { patchs } from "../../src/data/patchs";
import { photos } from "../../src/data/photos";
import { plats } from "../../src/data/plats";
import { etapes } from "../../src/data/premiereHeure";
import { recettes } from "../../src/data/recettes";
import { ressources } from "../../src/data/ressources";
import { rubriques } from "../../src/data/rubriques";
import { stations } from "../../src/data/stations";
import { iconeCreature, iconeObjet, ingredientsAuChoix, trouverObjet } from "../../src/lib/catalogue";
import { imageIcone } from "../../src/lib/icones";
import { enAdresse } from "../../src/lib/texte";
import { trouverRoute } from "../../src/navigation/routes";
import { films } from "../../src/scenes/glitchs/films";

/** Renvoie les valeurs présentes plusieurs fois. */
const doublons = (valeurs: string[]) => valeurs.filter((valeur, i) => valeurs.indexOf(valeur) !== i);
const inconnus = (noms: string[]) =>
  [...new Set(noms)].filter((en) => !trouverObjet(en) && !ingredientsAuChoix[en]);
/** Objets ajoutés au guide dont on n'a pas encore l'icône : « objet:<nom anglais> » ou « bete:<id> ». */
const ICONES_ATTENDUES: string[] = [];
const sansIcone = (cles: string[]) =>
  [...new Set(cles)].filter((cle) => !imageIcone(cle) && !ICONES_ATTENDUES.includes(cle));

describe("chaque fiche a sa propre adresse", () => {
  it.each([
    ["recettes", recettes.map((r) => r.id)],
    ["ressources", ressources.map((r) => enAdresse(r.fr))],
    ["créatures", creatures.map((c) => c.id)],
    ["plats", plats.map((p) => p.id)],
    ["glitchs", glitchs.map((g) => g.id)],
    ["comparaisons", familles.map((f) => f.id)],
    ["étapes de la première heure", etapes.map((e) => e.id)],
  ])("%s", (_, ids) => expect(doublons(ids)).toEqual([]));
});

describe("chaque nom anglais mène à un objet du guide", () => {
  it.each([
    ["ingrédients des recettes", recettes.flatMap((r) => r.ingredients.map(([, en]) => en))],
    ["ingrédients des plats", plats.flatMap((p) => p.ingredients.map(([, en]) => en))],
    ["butins des créatures", creatures.flatMap((c) => c.butin.flatMap(([, en]) => (en ? [en] : [])))],
    [
      "contenu des coffres",
      coffres.flatMap((c) =>
        c.contenu.flatMap(({ garanti = [], objets, peutEtre = [] }) =>
          [...garanti, ...objets, ...peutEtre].flatMap(([, en, sansFiche]) => (sansFiche ? [] : [en])),
        ),
      ),
    ],
    ["comparaisons", familles.flatMap((f) => f.lignes.map(([en]) => en))],
    ["matériel des glitchs", glitchs.flatMap((g) => g.besoin)],
  ])("%s", (_, noms) => expect(inconnus(noms)).toEqual([]));

  it("les stations des recettes ont un nom français", () => {
    expect(recettes.filter((r) => !stations[r.station]).map((r) => r.id)).toEqual([]);
  });
});

describe("les images existent", () => {
  it("icônes des objets et des créatures", () => {
    const objets = [...recettes, ...ressources, ...plats].map((o) => iconeObjet(o.en));
    const competences = esprits.competences.map((c) => `competence:${c.id}`);
    expect(sansIcone([...objets, ...creatures.map(iconeCreature), ...competences])).toEqual([]);
  });
  it("photos", () => {
    const fichiers = readdirSync("public/img/photos").map((f) => f.replace(".webp", ""));
    expect(fichiers.sort()).toEqual(Object.keys(photos).sort());
  });
  it("icônes des rubriques", () => {
    expect(rubriques.filter(({ id }) => !existsSync(`public/img/rubriques/petites/${id}.webp`))).toEqual([]);
  });
});

describe("cohérence", () => {
  it("chaque comparaison a une valeur par colonne", () => {
    const bancales = familles.flatMap((f) =>
      f.lignes.filter((l) => l.length !== f.colonnes.length + 1).map(([en]) => `${f.id} : ${en}`),
    );
    expect(bancales).toEqual([]);
  });
  it("les patch notes vont du plus récent au plus ancien", () => {
    const dates = patchs.map((p) => p.date);
    expect(dates.every((date) => /^\d{4}-\d{2}-\d{2}$/.test(date))).toBe(true);
    expect(dates).toEqual([...dates].sort().reverse());
  });
  it("chaque film 3D appartient à un glitch", () => {
    expect(Object.keys(films).filter((id) => !glitchs.some((g) => g.id === id))).toEqual([]);
  });
  it("les nouveautés de l'accueil mènent à une page", () => {
    expect(nouveautes.filter(({ lien }) => !trouverRoute(lien.slice(1)))).toEqual([]);
  });
  it("les points de la carte ont une catégorie et un lien valables", () => {
    const categories = new Set(points.categories.map((c) => c.id));
    const liens = (points.points as PointCarte[]).flatMap((p) => (p.h ? [p.h] : []));
    expect(points.points.filter((p) => !categories.has(p.c))).toEqual([]);
    expect(
      liens.filter((h) =>
        h.startsWith("objet:") ? inconnus([h.slice(6)]).length : !trouverRoute(h.replace("#", "")),
      ),
    ).toEqual([]);
  });
  it("chaque compétence d'esprit s'apprend auprès d'un esprit de la carte, dans le même biome", () => {
    const noms: Record<string, string> = {
      etreinte: "Étreinte",
      recif: "Canyon de corail",
      grandbois: "Grand-Bois",
    };
    const surLaCarte = (points.points as PointCarte[])
      .filter((p) => p.c === "esprit" && p.d?.includes("il t'apprend l") && !p.t.endsWith("savoir"))
      .map((p) => `${p.t.replace("Esprit : ", "")}, ${noms[p.b!]}`);
    const dansLeGuide = esprits.competences.filter((c) => !c.ancestrale).map((c) => `${c.nom}, ${c.biome}`);
    expect(surLaCarte.sort()).toEqual(dansLeGuide.sort());
  });
  it("aucune astuce n'est en double", () => expect(doublons(astuces.map((a) => a.titre))).toEqual([]));
});
