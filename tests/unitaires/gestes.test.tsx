import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { recettes } from "../../src/data/recettes";
import { MaListe } from "../../src/fenetres/MaListe";
import { FiletDeSecurite } from "../../src/layout/FiletDeSecurite";
import { recetteDe } from "../../src/lib/catalogue";
import {
  AUCUN_FILTRE,
  carnet,
  etapesFaites,
  fenetreOuverte,
  filtresCrafts,
  maListe,
  menuDuRepas,
  ressourcesCochees,
} from "../../src/lib/magasins";
import { Bestiaire } from "../../src/pages/Bestiaire";
import { Crafts } from "../../src/pages/Crafts";
import { Cuisine } from "../../src/pages/Cuisine";
import { FicheCraft } from "../../src/pages/FicheCraft";
import { PremiereHeure } from "../../src/pages/PremiereHeure";

/* Ce que fait le joueur sur les pages, et ce qu'il doit voir changer. */

const cliquer = (nom: string | RegExp) => fireEvent.click(screen.getByRole("button", { name: nom }));
const lignes = (cadre: Element | null) =>
  [...cadre!.querySelectorAll("li")].map((li) => `${li.querySelector("b")!.textContent} ${nomAffiche(li)}`);
/** Le nom français, sans le nom anglais écrit à côté. */
const nomAffiche = (li: Element) =>
  [...li.querySelectorAll("b + span")].map((span) => span.firstChild!.textContent).join();

beforeEach(() => {
  maListe.ecrire({});
  ressourcesCochees.ecrire({});
  carnet.ecrire({});
  etapesFaites.ecrire({});
  filtresCrafts.ecrire(AUCUN_FILTRE);
  menuDuRepas.ecrire([]);
  fenetreOuverte.ecrire(null);
});

describe("la fiche d'un craft", () => {
  it("recalcule les ingrédients avec la quantité", () => {
    render(<FicheCraft recette={recetteDe.get("Stone Pickaxe")!} />);
    cliquer("Plus");
    cliquer("Plus");
    expect(lignes(document.querySelector("#ing"))).toEqual(["15 Pierre", "15 Bois"]);
    cliquer("Moins");
    cliquer("Ajouter à ma liste");
    expect(maListe.lire()).toEqual({ "Stone Pickaxe": 2 });
  });

  it("avance par lot et ne descend pas sous un lot", () => {
    render(<FicheCraft recette={recetteDe.get("Stone Arrow")!} />);
    const quantite = () => document.querySelector("#nb")!.textContent;
    cliquer("Moins");
    expect(quantite()).toBe("5");
    cliquer("Plus");
    expect(quantite()).toBe("10");
    expect(lignes(document.querySelector("#ing"))).toEqual(["2 Pierre", "2 Bois"]);
  });
});

describe("ma liste", () => {
  const ouvrir = () => {
    render(<MaListe />);
    return within(screen.getByRole("dialog", { name: "Ma liste" }));
  };
  beforeEach(() => fenetreOuverte.ecrire("liste"));

  it("additionne ce qu'il faut ramasser pour tous les crafts", () => {
    maListe.ecrire({ "Stone Pickaxe": 2, "Stone Axe": 1 });
    ouvrir();
    expect(lignes(document.querySelector(".cochable"))).toEqual(["15 Pierre", "15 Bois"]);
  });
  it("ignore un craft qui n'existe plus", () => {
    maListe.ecrire({ "Objet Disparu": 3 });
    expect(ouvrir().getByText(/Rien à avaler/)).toBeTruthy();
  });
  it("se vide avec les cases cochées", () => {
    maListe.ecrire({ "Stone Pickaxe": 1 });
    const liste = ouvrir();
    fireEvent.click(liste.getAllByRole("checkbox")[0]);
    expect(ressourcesCochees.lire()).toEqual({ Stone: true });
    cliquer("Vider la liste");
    expect(maListe.lire()).toEqual({});
    expect(ressourcesCochees.lire()).toEqual({});
  });
  it("retire un seul craft", () => {
    maListe.ecrire({ "Stone Pickaxe": 1, "Stone Axe": 1 });
    ouvrir();
    cliquer("Retirer Pioche en pierre");
    expect(maListe.lire()).toEqual({ "Stone Axe": 1 });
  });
});

describe("les filtres des crafts", () => {
  const chercher = (texte: string) =>
    fireEvent.change(screen.getByPlaceholderText(/Arrosoir/), { target: { value: texte } });
  const trouves = () => [...document.querySelectorAll(".ccraft b")].map((b) => b.textContent);

  it("trouvent un nom français, anglais ou ancien, avec ou sans accent", () => {
    render(<Crafts />);
    expect(trouves()).toHaveLength(recettes.length);
    for (const texte of ["MACHETTE EN EFFILITHE", "sharpstone blade", "lame en effilithe"]) {
      chercher(texte);
      expect(trouves(), texte).toEqual(["Machette en effilithe"]);
    }
  });
  it("s'ajoutent les uns aux autres", () => {
    render(<Crafts />);
    cliquer("Outils");
    fireEvent.change(screen.getByRole("slider"), { target: { value: "1" } });
    const attendus = recettes.filter((r) => r.type === "Outils" && (r.niveau ?? 0) <= 1);
    expect(trouves().sort()).toEqual(attendus.map((r) => r.fr || r.en).sort());
  });
  it("se remettent à zéro quand rien ne correspond", () => {
    render(<Crafts />);
    chercher("xqzk");
    expect(screen.getByText("0 recette")).toBeTruthy();
    cliquer("Tout remettre à zéro");
    expect(trouves()).toHaveLength(recettes.length);
  });
});

describe("le repas", () => {
  const plat = (n: number) => document.querySelectorAll<HTMLElement>(".cplat")[n];

  it("prend deux plats, même identiques, et remplace le plus ancien", () => {
    render(<Cuisine />);
    fireEvent.click(plat(0));
    fireEvent.click(plat(0));
    expect(plat(0).textContent).toContain("x2");
    const [premier] = menuDuRepas.lire();
    fireEvent.click(plat(1));
    expect(menuDuRepas.lire()).toHaveLength(2);
    expect(menuDuRepas.lire()[0]).toBe(premier);
    expect(menuDuRepas.lire()[1]).not.toBe(premier);
  });
  it("retire un plat recliqué quand les assiettes sont pleines", () => {
    render(<Cuisine />);
    fireEvent.click(plat(0));
    fireEvent.click(plat(1));
    const [, second] = menuDuRepas.lire();
    fireEvent.click(plat(0));
    expect(menuDuRepas.lire()).toEqual([second]);
  });
});

it("cocher une étape fait avancer la première heure", () => {
  render(<PremiereHeure />);
  const [premiere, deuxieme] = screen.getAllByRole("checkbox");
  fireEvent.click(premiere);
  fireEvent.click(deuxieme);
  expect(screen.getByText(/^2 étapes sur/)).toBeTruthy();
  fireEvent.click(premiere);
  expect(screen.getByText(/^1 étape sur/)).toBeTruthy();
});

it("le bestiaire marque les créatures du carnet", () => {
  carnet.ecrire({ rua: 1 });
  render(<Bestiaire />);
  expect(document.querySelector('[href="#creature-rua"] .vu')).toBeTruthy();
  expect(screen.getByText(/^1 sur \d+ dans ton carnet/)).toBeTruthy();
});

it("une page qui plante laisse un message à la place", () => {
  const silence = vi.spyOn(console, "error").mockImplementation(() => {});
  const EnPanne = () => {
    throw new Error("panne voulue");
  };
  render(
    <FiletDeSecurite>
      <EnPanne />
    </FiletDeSecurite>,
  );
  expect(screen.getByText(/Cette page n'a pas pu s'afficher/)).toBeTruthy();
  silence.mockRestore();
});
