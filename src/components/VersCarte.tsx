import carte from "../data/generated/points.json";
import type { Lieu } from "../data/lieux";
import { viseeDeLaCarte } from "../lib/magasins";
import { viserBloc } from "../navigation/adresse";
import { Icone } from "./Icone";

const CARTE = "#tresor";

/** Un bouton qui ouvre la carte interactive sur ce qu'on cherche, et rien d'autre. */
export function VersCarte({ lieu }: { lieu: Lieu }) {
  const icone = carte.categories.find((c) => c.id === lieu.categories[0])?.icone;
  const ouvrir = () => {
    viseeDeLaCarte.ecrire(lieu);
    viserBloc("plan-carte", CARTE);
  };
  return (
    <p className="vers-carte">
      <a className="gros pale" href={CARTE} onClick={ouvrir}>
        {icone && <Icone cle={icone} />}
        {lieu.texte}
      </a>
    </p>
  );
}
