import { CarteCreature } from "../components/CarteCreature";
import { BoutonsDeChoix } from "../components/Choix";
import { Progression } from "../components/Jauge";
import { Page } from "../components/Page";
import { creatures } from "../data/creatures";
import { useMagasin } from "../lib/magasin";
import { carnet, filtresBestiaire } from "../lib/magasins";

const BIOMES = [
  { valeur: "", nom: "Partout" },
  ...["Étreinte", "Canyon de corail", "Grand-Bois", "Abysses"].map((nom) => ({ valeur: nom, nom })),
];
const MILIEUX = [
  { valeur: "", nom: "Tout" },
  { valeur: "terre", nom: "Terre" },
  { valeur: "mer", nom: "Mer" },
];

export function Bestiaire() {
  const [vues] = useMagasin(carnet);
  const [{ biome, milieu }, setFiltres] = useMagasin(filtresBestiaire);
  const nombreVues = creatures.filter((c) => vues[c.id]).length;
  const affichees = creatures.filter(
    (c) =>
      (!biome || c.biomes.some((b) => b === biome)) &&
      // « Terre » regroupe tout ce qui n'est pas dans l'eau : ruines, rivage, ciel.
      (!milieu || (milieu === "mer") === (c.milieu === "mer")),
  );

  return (
    <Page
      rubrique="bestiaire"
      titre="Bestiaire"
      intro="Vingt-deux créatures à étudier. Coche celles que tu as croisées, ton carnet reste dans ce navigateur."
      icone="ile:bestiaire"
      complement={
        <Progression
          clair
          part={nombreVues / creatures.length}
          texte={`${nombreVues} sur ${creatures.length} dans ton carnet`}
        />
      }
    >
      <div className="filtres">
        <div>
          <BoutonsDeChoix
            options={BIOMES}
            choisi={biome}
            surChoix={(valeur) => setFiltres({ biome: valeur, milieu })}
          />
        </div>
        <div>
          <BoutonsDeChoix
            options={MILIEUX}
            choisi={milieu}
            surChoix={(valeur) => setFiltres({ biome, milieu: valeur })}
          />
        </div>
      </div>
      <div className="grille betes" id="liste">
        {affichees.map((creature) => (
          <CarteCreature key={creature.id} creature={creature} />
        ))}
        {!affichees.length && <p>Rien ici pour l'instant.</p>}
      </div>
      <p className="petit">
        Photos et modèles viennent du jeu, © Treehouse Games, avec leur accord. Pas de points de vie ni de
        dégâts : on n'a pas de source fiable.
      </p>
    </Page>
  );
}
