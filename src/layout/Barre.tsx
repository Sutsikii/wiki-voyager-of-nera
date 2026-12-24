import { useEffect } from "react";
import { image } from "../lib/images";
import { fenetreOuverte } from "../lib/magasins";
import { NombreDansLaListe } from "./NombreDansLaListe";

function useRaccourciRecherche() {
  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      const ecrit = /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName ?? "");
      if (e.key !== "/" || ecrit || document.querySelector("dialog[open]")) return;
      e.preventDefault();
      fenetreOuverte.ecrire("recherche");
    };
    addEventListener("keydown", surTouche);
    return () => removeEventListener("keydown", surTouche);
  }, []);
}

export function Barre() {
  useRaccourciRecherche();
  return (
    <header id="barre">
      <button className="b-menu" aria-label="Menu" onClick={() => fenetreOuverte.ecrire("menu")}>
        <i />
      </button>
      <a className="logo" href="#carte">
        <img src={image("ui/nunure-p.svg")} alt="" width="42" height="42" />
        <span>Nunure</span>
      </a>
      <button className="cherche" onClick={() => fenetreOuverte.ecrire("recherche")}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m15.5 15.5 5 5" />
        </svg>
        <span>Cherche un objet, une créature...</span>
        <kbd>/</kbd>
      </button>
      <button className="b-liste" onClick={() => fenetreOuverte.ecrire("liste")}>
        Ma liste
        <NombreDansLaListe />
      </button>
    </header>
  );
}
