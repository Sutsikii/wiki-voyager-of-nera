import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { contact } from "../../src/data/contact";
import { brouillonSignalement } from "../../src/lib/magasins";
import { messageDeSignalement } from "../../src/lib/signalement";
import { Signaler } from "../../src/pages/Signaler";

vi.mock("../../src/data/contact", () => ({ contact: { formulaire: "", mail: "", discord: "" } }));

const saisie = {
  sorte: "erreur",
  page: " Planeur ",
  texte: "Il faut 12 tissus",
  etapes: "1. Saute",
  ou: "Solo seulement",
  version: "",
  pseudo: "",
};

describe("le message", () => {
  it("dit l'essentiel, sans les questions réservées aux glitchs", () => {
    expect(messageDeSignalement(saisie)).toBe(
      "[Nunure] Une erreur sur le site\nSujet : Planeur\n\nIl faut 12 tissus\n\nVersion : inconnue",
    );
  });
  it("ajoute les étapes d'un glitch et le pseudo", () => {
    const message = messageDeSignalement({ ...saisie, sorte: "glitch", version: "1.2", pseudo: "Rua" });
    expect(message).toContain("Étapes :\n1. Saute\n\nMarche en : Solo seulement");
    expect(message).toMatch(/Version : 1\.2\nPseudo : Rua$/);
  });
});

describe("le formulaire", () => {
  const copie = vi.fn<(texte: string) => Promise<void>>(async () => {});
  const envoi = vi.fn<(adresse: string, options: RequestInit) => Promise<Response>>(
    async () => new Response(),
  );
  const zone = () => screen.getByLabelText<HTMLTextAreaElement>("Raconte");
  const ecrire = (texte: string) => fireEvent.change(zone(), { target: { value: texte } });
  const envoyer = () => fireEvent.submit(document.querySelector("#signal")!);

  beforeEach(() => {
    brouillonSignalement.ecrire({});
    contact.formulaire = "";
    vi.stubGlobal("navigator", { clipboard: { writeText: copie } });
    vi.stubGlobal("fetch", envoi);
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.clearAllMocks();
  });

  it("demande une phrase avant d'envoyer", () => {
    render(<Signaler />);
    ecrire("court");
    envoyer();
    expect(screen.getByRole("alert").hidden).toBe(false);
    expect(copie).not.toHaveBeenCalled();
  });

  it("copie le message tant qu'aucun contact n'est réglé", async () => {
    render(<Signaler />);
    ecrire("Il manque une recette");
    envoyer();
    await screen.findByText(/C'est copié/);
    expect(copie.mock.calls[0][0]).toContain("Il manque une recette");
    expect(envoi).not.toHaveBeenCalled();
  });

  it("envoie le message, puis vide le texte", async () => {
    contact.formulaire = "https://exemple.test/envoi";
    render(<Signaler />);
    ecrire("Il manque une recette");
    envoyer();
    await screen.findByText(/C'est envoyé/);
    expect(envoi.mock.calls[0][0]).toBe(contact.formulaire);
    expect(envoi.mock.calls[0][1].body).toContain("Il manque une recette");
    expect(zone().value).toBe("");
  });

  it("garde le texte si l'envoi échoue", async () => {
    contact.formulaire = "https://exemple.test/envoi";
    envoi.mockResolvedValueOnce(new Response(null, { status: 500 }));
    render(<Signaler />);
    ecrire("Il manque une recette");
    envoyer();
    await screen.findByText(/L'envoi a échoué. Ton message est copié/);
    expect(zone().value).toBe("Il manque une recette");
  });

  it("retrouve le brouillon en revenant sur la page", () => {
    const { unmount } = render(<Signaler />);
    ecrire("Je finirai plus tard");
    unmount();
    render(<Signaler />);
    expect(zone().value).toBe("Je finirai plus tard");
  });
});
