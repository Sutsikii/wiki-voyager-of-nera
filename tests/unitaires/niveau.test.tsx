import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { AUCUN_FILTRE, filtresCrafts, niveauDuJoueur } from "../../src/lib/magasins";
import { equipementAuNiveau, NIVEAU_MAX, niveauValide, nouveautesDuNiveau } from "../../src/lib/niveaux";
import { Niveau } from "../../src/pages/Niveau";

describe("les niveaux", () => {
  it("s'arrêtent là où s'arrête le filtre des crafts", () => {
    expect(NIVEAU_MAX).toBe(AUCUN_FILTRE.n);
  });
  it("ramènent une valeur abîmée dans les bornes", () => {
    expect([0, 7.4, 99, NaN].map(niveauValide)).toEqual([1, 7, NIVEAU_MAX, 1]);
  });
  it("mettent les pièces de la base à part", () => {
    const { utiles, pourLaBase } = nouveautesDuNiveau(11);
    expect(utiles.map((r) => r.en)).toContain("Clay Watering Can");
    expect(pourLaBase.length).toBeGreaterThan(0);
    expect(pourLaBase.some((r) => r.type === "Outils")).toBe(false);
  });
  it("donnent l'équipement actuel et le prochain", () => {
    const pioches = (niveau: number) => {
      const { actuel, prochain } = equipementAuNiveau("pioches", niveau);
      return [actuel?.en, prochain?.en];
    };
    expect(pioches(11)).toEqual(["Sharpstone Pickaxe", "Tidemetal Pickaxe"]);
    expect(pioches(NIVEAU_MAX)).toEqual(["Amberite Pickaxe", undefined]);
    expect(equipementAuNiveau("casques", 1).actuel).toBeUndefined();
  });
});

describe("la page « Ton niveau »", () => {
  beforeEach(() => niveauDuJoueur.ecrire(0));

  it("part du niveau 1, puis retient celui du joueur", () => {
    render(<Niveau />);
    expect(screen.getByRole("heading", { level: 1 }).textContent).toBe("Je suis niveau 1");
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Un niveau de moins" }).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Un niveau de plus" }));
    expect(niveauDuJoueur.lire()).toBe(2);
    fireEvent.change(screen.getByRole("slider"), { target: { value: String(NIVEAU_MAX) } });
    expect(screen.getByText(/Tu as ouvert tout/)).toBeTruthy();
  });
  it("ouvre les crafts filtrés sur ce niveau", () => {
    niveauDuJoueur.ecrire(11);
    render(<Niveau />);
    fireEvent.click(screen.getByRole("link", { name: /Toutes les recettes/ }));
    expect(filtresCrafts.lire()).toEqual({ ...AUCUN_FILTRE, n: 11 });
  });
});
