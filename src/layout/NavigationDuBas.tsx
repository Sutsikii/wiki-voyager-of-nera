import { fenetreOuverte } from "../lib/magasins";
import { NombreDansLaListe } from "./NombreDansLaListe";

/** Les raccourcis en bas de l'écran, sur téléphone. */
export function NavigationDuBas({ rubrique }: { rubrique: string }) {
  const actuelle = (id: string) => (id === rubrique ? "page" : undefined);
  return (
    <nav id="bas" aria-label="Navigation rapide">
      <a href="#carte">Carte</a>
      <a href="#crafts" aria-current={actuelle("crafts")}>
        Crafts
      </a>
      <button onClick={() => fenetreOuverte.ecrire("recherche")}>Chercher</button>
      <a href="#bestiaire" aria-current={actuelle("bestiaire")}>
        Bestiaire
      </a>
      <button onClick={() => fenetreOuverte.ecrire("liste")}>
        Liste
        <NombreDansLaListe />
      </button>
    </nav>
  );
}
