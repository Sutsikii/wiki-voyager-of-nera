import { Icone } from "../components/Icone";
import { MenuDesRubriques } from "../layout/MenuDesRubriques";
import { useMagasin } from "../lib/magasin";
import { fenetreOuverte } from "../lib/magasins";
import { BoutonFermer, Fenetre } from "./Fenetre";

/** Le menu, sur téléphone. */
export function Tiroir({ rubrique }: { rubrique: string }) {
  const [ouverte, ouvrir] = useMagasin(fenetreOuverte);
  return (
    <Fenetre id="tiroir" nom="Menu" ouverte={ouverte === "menu"} surFermeture={() => ouvrir(null)}>
      <div className="haut">
        <h2>Menu</h2>
        <BoutonFermer />
      </div>
      <nav>
        <a href="#carte">
          <Icone cle="carte:rose" />
          Carte
        </a>
        <MenuDesRubriques rubrique={rubrique} />
      </nav>
    </Fenetre>
  );
}
