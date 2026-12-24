import { useLayoutEffect } from "react";
import { GrandePhoto } from "./fenetres/GrandePhoto";
import { MaListe } from "./fenetres/MaListe";
import { Recherche } from "./fenetres/Recherche";
import { Tiroir } from "./fenetres/Tiroir";
import { Barre } from "./layout/Barre";
import { FiletDeSecurite } from "./layout/FiletDeSecurite";
import { MenuDesRubriques } from "./layout/MenuDesRubriques";
import { NavigationDuBas } from "./layout/NavigationDuBas";
import { PiedDePage } from "./layout/PiedDePage";
import { placerLaPage, useAdresse } from "./navigation/adresse";
import { trouverRoute } from "./navigation/routes";
import { TitreDePage } from "./navigation/TitreDePage";
import { Accueil } from "./pages/accueil/Accueil";

export function App() {
  const adresse = useAdresse();
  const route = trouverRoute(adresse);
  const accueil = route === null;
  const titre = route?.titre ?? "";
  const rubrique = route?.rubrique ?? "";

  useLayoutEffect(() => {
    document.title = titre ? `${titre}, Nunure` : "Nunure";
    // Le style montre soit l'accueil, soit le guide, selon cette classe.
    document.body.classList.toggle("carte", accueil);
    placerLaPage(adresse);
  }, [adresse, accueil, titre]);

  return (
    <>
      <Barre />
      {/* L'accueil reste en place quand on lit une page : sa mer 3D est longue à préparer. */}
      <Accueil visible={accueil} />
      <div id="wiki">
        <nav id="cote" aria-label="Rubriques">
          <MenuDesRubriques rubrique={rubrique} />
        </nav>
        <main id="corps" tabIndex={-1}>
          <TitreDePage value={titre}>
            {/* La clé repart d'une page neuve à chaque adresse. */}
            <FiletDeSecurite key={adresse}>{route?.contenu}</FiletDeSecurite>
          </TitreDePage>
        </main>
      </div>
      <PiedDePage />
      <NavigationDuBas rubrique={rubrique} />
      <Recherche />
      <MaListe />
      <Tiroir rubrique={rubrique} />
      <GrandePhoto />
    </>
  );
}
