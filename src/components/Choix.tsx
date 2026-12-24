import type { ReactNode } from "react";

interface Option<T extends string> {
  valeur: T;
  nom: ReactNode;
}

interface Props<T extends string> {
  options: Option<T>[];
  choisi: T;
  surChoix: (valeur: T) => void;
}

/** Des boutons dont un seul est enfoncé, pour filtrer ou trier. */
export function BoutonsDeChoix<T extends string>({ options, choisi, surChoix }: Props<T>) {
  return options.map(({ valeur, nom }) => (
    <button key={valeur} aria-pressed={valeur === choisi} onClick={() => surChoix(valeur)}>
      {nom}
    </button>
  ));
}

/** La même chose dans sa rangée de filtres. */
export function Filtres<T extends string>({ id, ...choix }: Props<T> & { id?: string }) {
  return (
    <div className="filtres" id={id}>
      <BoutonsDeChoix {...choix} />
    </div>
  );
}

/** Des onglets, repérés par leur position. */
export function Onglets({
  noms,
  choisi,
  surChoix,
}: {
  noms: string[];
  choisi: number;
  surChoix: (rang: number) => void;
}) {
  return (
    <div className="onglets" role="tablist">
      {noms.map((nom, i) => (
        <button key={nom} role="tab" aria-selected={i === choisi} onClick={() => surChoix(i)}>
          {nom}
        </button>
      ))}
    </div>
  );
}
