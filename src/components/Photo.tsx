import { photos } from "../data/photos";
import { image } from "../lib/images";
import { photoEnGrand } from "../lib/magasins";

/** Une image du jeu avec sa légende. Un clic l'ouvre en grand. N'affiche rien si la photo n'existe pas. */
export function Photo({ nom }: { nom: string }) {
  const photo = photos[nom];
  if (!photo) return null;
  return (
    <figure className="photo">
      <button aria-label={`Agrandir : ${photo.legende}`} onClick={() => photoEnGrand.ecrire(nom)}>
        <img src={image(`photos/${nom}.webp`)} alt={photo.legende} loading="lazy" />
      </button>
      <figcaption>
        {photo.legende}
        <small>{photo.credit}</small>
      </figcaption>
    </figure>
  );
}
