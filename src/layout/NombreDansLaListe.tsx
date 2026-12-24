import { useMagasin } from "../lib/magasin";
import { maListe } from "../lib/magasins";

/** La pastille avec le nombre de crafts dans « Ma liste ». */
export function NombreDansLaListe() {
  const [liste] = useMagasin(maListe);
  const nombre = Object.keys(liste).length;
  return (
    <b className="n-liste" hidden={nombre === 0}>
      {nombre}
    </b>
  );
}
