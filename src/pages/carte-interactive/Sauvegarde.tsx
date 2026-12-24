import { useEffect, useRef, useState } from "react";
import { Bloc } from "../../components/Bloc";

const DELAI_CONFIRMATION = 4000;

interface Props {
  message: string;
  surCopie: () => void;
  surImport: () => void;
  rienDeCoche: boolean;
  surRienADecocher: () => void;
  surRemiseAZero: () => void;
}

/** Copier, importer ou effacer sa progression. */
export function Sauvegarde(props: Props) {
  const { message, surCopie, surImport, rienDeCoche, surRienADecocher, surRemiseAZero } = props;
  const [aConfirmer, setAConfirmer] = useState(false);
  const attente = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(attente.current), []);

  const toutDecocher = () => {
    if (rienDeCoche) return surRienADecocher();
    clearTimeout(attente.current);
    setAConfirmer(!aConfirmer);
    if (aConfirmer) surRemiseAZero();
    else attente.current = window.setTimeout(() => setAConfirmer(false), DELAI_CONFIRMATION);
  };

  return (
    <Bloc id="sauve" titre="Garde ta progression" genre="conseil">
      <p>
        Ce que tu coches reste dans ce navigateur. Pour passer sur un autre appareil ou partager avec ton
        équipage, copie ta progression et colle-la là-bas avec le bouton Importer. Ce qui est déjà coché ne
        bouge pas.
      </p>
      <div className="envoi">
        <button className="gros" onClick={surCopie}>
          Copier ma progression
        </button>
        <button className="gros pale" onClick={surImport}>
          Importer
        </button>
        <button className="gros pale" onClick={toutDecocher}>
          {aConfirmer ? "Clique encore pour confirmer" : "Tout décocher"}
        </button>
        <p aria-live="polite">{message}</p>
      </div>
    </Bloc>
  );
}
