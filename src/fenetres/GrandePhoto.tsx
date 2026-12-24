import { photos } from "../data/photos";
import { image } from "../lib/images";
import { useMagasin } from "../lib/magasin";
import { photoEnGrand } from "../lib/magasins";
import { BoutonFermer, Fenetre } from "./Fenetre";

export function GrandePhoto() {
  const [nom, montrer] = useMagasin(photoEnGrand);
  const photo = nom ? photos[nom] : undefined;
  return (
    <Fenetre
      id="grande-photo"
      nom="Image en grand"
      ouverte={photo !== undefined}
      surFermeture={() => montrer(null)}
      fermerAuClic
    >
      {photo && (
        <>
          <img src={image(`photos/${nom}.webp`)} alt={photo.legende} />
          <p>
            {photo.legende}
            <small>{photo.credit}</small>
          </p>
          <BoutonFermer />
        </>
      )}
    </Fenetre>
  );
}
