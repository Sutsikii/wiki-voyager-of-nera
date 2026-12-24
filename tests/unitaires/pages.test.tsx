import { act, cleanup, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { App } from "../../src/App";
import { trouverRoute } from "../../src/navigation/routes";
import { adresses } from "./adresses";

vi.mock("../../src/scenes/glitchs", () => ({ monterFilm: async () => null }));

const liensMorts = (cadre: HTMLElement) =>
  [...cadre.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')]
    .map((a) => a.getAttribute("href")!.slice(1))
    .filter((adresse) => adresse !== "carte" && !trouverRoute(adresse));

describe("chaque page", () => {
  it("s'affiche, avec un titre et sans lien mort", () => {
    const soucis: string[] = [];
    for (const adresse of adresses) {
      const route = trouverRoute(adresse);
      if (!route?.titre) {
        soucis.push(`${adresse} : page introuvable`);
        continue;
      }
      const { container } = render(route.contenu);
      if (!container.querySelector("h1")?.textContent) soucis.push(`${adresse} : pas de titre`);
      for (const lien of liensMorts(container)) soucis.push(`${adresse} : lien mort vers #${lien}`);
      cleanup();
    }
    expect([...new Set(soucis)]).toEqual([]);
  }, 60_000);
});

describe("le site", () => {
  const ouvrir = (adresse: string) =>
    act(async () => {
      location.hash = adresse;
      dispatchEvent(new HashChangeEvent("hashchange"));
    });

  it("change de page et de titre avec l'adresse", async () => {
    render(<App />);
    await ouvrir("cuisine");
    expect(document.title).toBe("Cuisine, Nunure");
    expect(document.body.classList.contains("carte")).toBe(false);
    expect(screen.getByRole("heading", { level: 1, name: "Compose ton repas" })).toBeTruthy();
  });

  it("montre l'accueil pour une adresse inconnue", async () => {
    render(<App />);
    await ouvrir("nimporte-quoi");
    expect(document.title).toBe("Nunure");
    expect(document.body.classList.contains("carte")).toBe(true);
  });
});
