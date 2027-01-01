import { Bloc } from "../components/Bloc";
import { Filtres } from "../components/Choix";
import { Page } from "../components/Page";
import { Pastille } from "../components/Pastille";
import { PuceObjet } from "../components/Puces";
import { VersCarte } from "../components/VersCarte";
import { coffres, type ObjetDeCoffre } from "../data/coffres";
import type { Biome } from "../data/types";
import { useMagasin } from "../lib/magasin";
import { biomeDesCoffres } from "../lib/magasins";

const BIOMES: Biome[] = ["Étreinte", "Canyon de corail", "Grand-Bois"];

function Objets({ titre, liste }: { titre: string; liste?: ObjetDeCoffre[] }) {
  if (!liste) return null;
  return (
    <div className="contenu-coffre">
      <h3>{titre}</h3>
      <div className="puces">
        {liste.map(([quantite, en, sansFiche]) =>
          sansFiche ? (
            <span key={en}>{`${quantite} × ${sansFiche}`}</span>
          ) : (
            <PuceObjet key={en} en={en} avant={`${quantite} × `} />
          ),
        )}
      </div>
    </div>
  );
}

export function Coffres() {
  const [biome, setBiome] = useMagasin(biomeDesCoffres);
  return (
    <Page
      rubrique="tresor"
      titre="Ce que cachent les coffres"
      intro="Choisis ton biome : le même coffre ne contient pas la même chose partout."
      icone="ile:tresor"
      fil={[{ nom: "Carte interactive", lien: "#tresor" }]}
    >
      <Filtres
        id="bc"
        options={BIOMES.map((valeur) => ({ valeur, nom: valeur }))}
        choisi={biome}
        surChoix={setBiome}
      />
      <p className="petit">
        Le jeu pioche au hasard dans la liste, et peut tirer deux fois le même objet.{" "}
        <Pastille statut="jeu" />
      </p>
      {coffres.map(({ id, nom, texte, contenu, carte }) => {
        const ici = contenu.find((c) => c.biome === biome);
        return (
          ici && (
            <Bloc key={id} id={id} titre={nom}>
              <p>{texte}</p>
              <Objets titre="À chaque fois" liste={ici.garanti} />
              <Objets titre="Au hasard" liste={ici.objets} />
              <Objets titre="Peut-être aussi" liste={ici.peutEtre} />
              {carte && (
                <VersCarte
                  lieu={{
                    texte: carte.texte ?? "Les voir sur la carte",
                    categories: [carte.categorie],
                    debut: carte.debut,
                  }}
                />
              )}
            </Bloc>
          )
        );
      })}
      <Bloc id="peut-etre" titre="Pourquoi « peut-être » ?" genre="conseil">
        <p>
          Ces objets sont bien dans la liste du coffre, mais le jeu ne dit pas leur chance de sortir. Tu en as
          trouvé un ? <a href="#signaler">Dis-le-nous</a>, on le confirmera.
        </p>
      </Bloc>
    </Page>
  );
}
