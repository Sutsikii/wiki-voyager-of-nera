import type { ReactNode } from "react";
import { trouverRubrique } from "../data/rubriques";
import { variables } from "../lib/style";
import { Icone } from "./Icone";

export interface PropsBandeau {
  /** Rubrique qui donne sa couleur au bandeau. */
  rubrique: string;
  titre: ReactNode;
  intro: ReactNode;
  icone?: string;
  /** Pages parentes, après « Carte ». */
  fil?: { nom: string; lien: string }[];
  /** Sous l'intro : une jauge, par exemple. */
  complement?: ReactNode;
}

/** Le haut de chaque page : fil d'Ariane, titre, intro et grande icône. */
export function Bandeau({ rubrique, titre, intro, icone, fil = [], complement }: PropsBandeau) {
  return (
    <header className="bande" style={variables({ eau: trouverRubrique(rubrique).couleur })}>
      <div className="in">
        <div>
          <nav className="fil" aria-label="Fil d'Ariane">
            <a href="#carte">Carte</a>
            {fil.map((etape) => (
              <a key={etape.nom} href={etape.lien}>
                {etape.nom}
              </a>
            ))}
          </nav>
          <h1>{titre}</h1>
          <p>{intro}</p>
          {complement}
        </div>
        {icone && <Icone cle={icone} taille="grande" />}
      </div>
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 60V30C200 62 340 52 540 28S880 2 1200 34V60Z" />
      </svg>
    </header>
  );
}
