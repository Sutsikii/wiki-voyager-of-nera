import type { Competence } from "../data/types";
import { dureeEnFrancais } from "../lib/texte";
import { Icone } from "./Icone";

/** Une compétence spirituelle : son effet, ce qu'elle coûte et sa recharge. */
export function CarteCompetence({ competence }: { competence: Competence }) {
  const { id, nom, en, effet, puissance, mana, recharge } = competence;
  return (
    <div className="fiche-b competence">
      <Icone cle={`competence:${id}`} />
      <div>
        <h4>{nom}</h4>
        {en !== nom && <i className="en">{en}</i>}
        <p>{effet}</p>
        <ul>
          <li>{mana ? `${mana} mana` : "Sans mana"}</li>
          <li>Recharge {dureeEnFrancais(recharge)}</li>
          {puissance && <li>Puissance : {puissance}</li>}
        </ul>
      </div>
    </div>
  );
}
