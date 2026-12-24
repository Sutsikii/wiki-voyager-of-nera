import { lienVers } from "../../lib/catalogue";
import { estCochable, type PointAffiche } from "./points";

function origine({ moi, j, r }: PointAffiche): string {
  if (moi) return "Ton point";
  if (j) return "Relevé de joueurs, position approximative";
  return r ? "Fichiers du jeu, zone approximative" : "Position lue dans les fichiers du jeu";
}

const OBJET = "objet:";
function lienDuPoint(cible: string): string {
  return cible.startsWith(OBJET) ? lienVers(cible.slice(OBJET.length)) : `#${cible}`;
}

interface Props {
  point: PointAffiche;
  vu: boolean;
  surVu: () => void;
  surRetrait: () => void;
}

/** Sous la carte : le détail du point choisi. */
export function FichePoint({ point, vu, surVu, surRetrait }: Props) {
  return (
    <>
      <div>
        <h3>{point.t}</h3>
        <p>{point.d}</p>
        <small className="src">{origine(point)}</small>
      </div>
      {point.moi && (
        <button className="gros pale" onClick={surRetrait}>
          Retirer
        </button>
      )}
      {!point.moi && point.h && (
        <a className="gros pale" href={lienDuPoint(point.h)}>
          En savoir plus
        </a>
      )}
      {estCochable(point) && (
        <button className="gros pale" data-vu aria-pressed={vu} onClick={surVu}>
          {vu ? "Déjà vu" : "Marquer comme vu"}
        </button>
      )}
    </>
  );
}
