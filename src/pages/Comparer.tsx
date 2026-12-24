import { useEffect } from "react";
import { Bloc } from "../components/Bloc";
import { Filtres } from "../components/Choix";
import { TableauComparatif } from "../components/Comparaison";
import { Page } from "../components/Page";
import { Pastille } from "../components/Pastille";
import { familles } from "../data/familles";
import { useMagasin } from "../lib/magasin";
import { groupeCompare } from "../lib/magasins";
import { amenerA } from "../navigation/adresse";

const GROUPES = ["", ...new Set(familles.map((f) => f.groupe))];

/** Avec `famille`, la page s'ouvre directement sur ce tableau. */
export function Comparer({ famille }: { famille?: string }) {
  const [groupe, setGroupe] = useMagasin(groupeCompare);

  useEffect(() => {
    if (!famille) return;
    // Un filtre resté en place pourrait cacher le tableau demandé.
    groupeCompare.ecrire("");
    // Après App, qui remonte en haut de la page.
    const attente = setTimeout(() => amenerA(`s-f-${famille}`), 30);
    return () => clearTimeout(attente);
  }, [famille]);

  return (
    <Page
      rubrique="crafts"
      titre="Quelle différence ?"
      intro="Les objets qui se ressemblent, côte à côte, pour choisir le bon sans te tromper."
      fil={[{ nom: "Crafts", lien: "#crafts" }]}
    >
      <Filtres
        id="gr"
        options={GROUPES.map((valeur) => ({ valeur, nom: valeur || "Tout" }))}
        choisi={groupe}
        surChoix={setGroupe}
      />
      <div id="liste">
        {familles
          .filter((f) => !groupe || f.groupe === groupe)
          .map((f) => (
            <Bloc key={f.id} id={`f-${f.id}`} titre={f.titre}>
              <p>{f.texte}</p>
              <TableauComparatif famille={f} />
            </Bloc>
          ))}
      </div>
      <p className="petit">
        <Pastille statut="jeu" /> Les chiffres viennent des fichiers du jeu. Tes capacités, ton niveau et tes
        reflets les modifient en partie.
      </p>
    </Page>
  );
}
