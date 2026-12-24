import type { ReactNode } from "react";

type Ligne = [nom: string, valeur: ReactNode];

/** Le tableau d'infos d'une fiche. Une ligne sans valeur n'est pas affichée. */
export function Infos({ lignes }: { lignes: Ligne[] }) {
  return (
    <dl className="infos">
      {lignes
        .filter(([, valeur]) => valeur)
        .map(([nom, valeur]) => (
          <div key={nom}>
            <dt>{nom}</dt>
            <dd>{valeur}</dd>
          </div>
        ))}
    </dl>
  );
}
