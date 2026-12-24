import { variables } from "../lib/style";

/** Des barres horizontales, pour comparer des valeurs. `part` va de 0 à 100. */
export function Barres({
  lignes,
  fines,
}: {
  lignes: { nom: string; valeur: string; part: number }[];
  fines?: boolean;
}) {
  return (
    <div className={fines ? "barres fines" : "barres"}>
      {lignes.map(({ nom, valeur, part }) => (
        <div key={nom}>
          <span>{nom}</span>
          <i style={variables({ w: `${part}%` })}>{valeur}</i>
        </div>
      ))}
    </div>
  );
}
