import { Filtres } from "../components/Choix";
import { IconeObjet } from "../components/Icone";
import { Page } from "../components/Page";
import { Pastille } from "../components/Pastille";
import { ressources } from "../data/ressources";
import { lienVers } from "../lib/catalogue";
import { useMagasin } from "../lib/magasin";
import { biomeDesRessources } from "../lib/magasins";

const BIOMES = ["", "Étreinte", "Canyon de corail", "Grand-Bois"];

export function Ressources() {
  const [biome, setBiome] = useMagasin(biomeDesRessources);
  return (
    <Page
      rubrique="ressources"
      titre="Où trouver les ressources"
      intro="Choisis un biome, puis une ressource pour voir où la chercher et à quoi elle sert."
      icone="ile:ressources"
    >
      <Filtres
        id="rb"
        options={BIOMES.map((valeur) => ({ valeur, nom: valeur || "Tous les biomes" }))}
        choisi={biome}
        surChoix={setBiome}
      />
      <div className="grille ress" id="liste">
        {ressources
          .filter((r) => !biome || r.biomes.some((b) => b === biome))
          .map(({ en, fr, biomes }) => (
            <a key={en} className="cress" href={lienVers(en)}>
              <IconeObjet en={en} taille="moyenne" />
              <b>{fr}</b>
              <small>{biomes.length > 2 ? "Partout" : biomes.join(", ")}</small>
            </a>
          ))}
      </div>
      <p className="petit">
        <Pastille statut="releve" />
      </p>
    </Page>
  );
}
