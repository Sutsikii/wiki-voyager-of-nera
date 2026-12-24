import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { lieuxDesCreatures, lieuxDesRessources } from "../../src/data/lieux";
import { creatureDe, ressourceDe } from "../../src/lib/catalogue";
import { viseeDeLaCarte } from "../../src/lib/magasins";
import { trouverRoute } from "../../src/navigation/routes";
import { CarteInteractive } from "../../src/pages/carte-interactive";
import { calquesAffiches, categories, pointsAffichables } from "../../src/pages/carte-interactive/points";

const points = pointsAffichables([]);
const epingles = () =>
  [...document.querySelectorAll(".mer .point")].map((p) => p.getAttribute("aria-label")!);

/** Ouvre une page, suit son bouton vers la carte, et affiche la carte. */
function suivre(adresse: string, bouton: RegExp) {
  render(trouverRoute(adresse)!.contenu);
  fireEvent.click(screen.getByRole("link", { name: bouton }));
  cleanup();
  render(<CarteInteractive />);
}

beforeEach(() => {
  viseeDeLaCarte.ecrire(null);
  calquesAffiches.ecrire(["eau"]);
});

it("chaque lieu désigne une vraie fiche et de vrais points", () => {
  const soucis = [
    ...Object.keys(lieuxDesRessources).filter((en) => !ressourceDe.has(en)),
    ...Object.keys(lieuxDesCreatures).filter((id) => !creatureDe.has(id)),
  ];
  for (const lieu of [...Object.values(lieuxDesRessources), ...Object.values(lieuxDesCreatures)]) {
    soucis.push(...lieu.categories.filter((id) => !categories.some((c) => c.id === id)));
    const montres = points.filter((p) => lieu.categories.includes(p.c));
    if (lieu.point && !montres.some((p) => p.t === lieu.point)) soucis.push(lieu.point);
    if (lieu.debut && !montres.some((p) => p.t.startsWith(lieu.debut!))) soucis.push(lieu.debut);
  }
  expect(soucis).toEqual([]);
});

describe("la carte ouverte depuis une fiche", () => {
  it("choisit le bon point sans changer les catégories du joueur", () => {
    suivre("ressource-peau-robuste", /Antre du sanglier/);
    expect(screen.getByRole("heading", { level: 3, name: "Antre du sanglier" })).toBeTruthy();
    expect(epingles()).not.toContain("Eau douce");
    expect(calquesAffiches.lire()).toEqual(["eau"]);
  });
  it("ne garde que les points demandés", () => {
    suivre("creature-rua", /où elle passe/);
    expect(new Set(epingles())).toEqual(new Set(["Passage de Rua"]));
  });
  it("retrouve les catégories du joueur à la visite suivante", () => {
    suivre("base", /eau douce/);
    cleanup();
    calquesAffiches.ecrire(["porte"]);
    render(<CarteInteractive />);
    expect(epingles()).toHaveLength(points.filter((p) => p.c === "porte").length);
  });
});
