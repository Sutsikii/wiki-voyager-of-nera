import { Icone } from "../../components/Icone";
import { variables } from "../../lib/style";
import { categories, estCochable, type PointAffiche } from "./points";

interface Props {
  points: PointAffiche[];
  affiches: string[];
  estVu: (point: PointAffiche) => boolean;
  surChange: (affiches: string[]) => void;
}

/** La liste des catégories à montrer sur la carte. */
export function Calques({ points, affiches, estVu, surChange }: Props) {
  const compte = (categorie: string) => {
    const siens = points.filter((p) => p.c === categorie);
    const vus = siens.filter(estVu).length;
    return vus ? `${vus} / ${siens.filter(estCochable).length}` : siens.length;
  };
  return (
    <aside className="calques">
      <h2>Afficher</h2>
      <div>
        {categories.map(({ id, nom, icone, couleur }) => (
          <label key={id} style={variables({ k: couleur })}>
            <input
              type="checkbox"
              checked={affiches.includes(id)}
              onChange={(e) =>
                surChange(e.target.checked ? [...affiches, id] : affiches.filter((c) => c !== id))
              }
            />
            <Icone cle={icone} />
            <span>{nom}</span>
            <b>{compte(id)}</b>
          </label>
        ))}
      </div>
      <div className="tout">
        <button onClick={() => surChange(categories.map((c) => c.id))}>Tout montrer</button>
        <button onClick={() => surChange([])}>Tout cacher</button>
      </div>
    </aside>
  );
}
