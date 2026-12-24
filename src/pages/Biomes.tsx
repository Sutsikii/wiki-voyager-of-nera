import { Icone } from "../components/Icone";
import { Page } from "../components/Page";
import { PageSuivante } from "../components/PageSuivante";
import { Photo } from "../components/Photo";
import { PuceCreature, PuceObjet } from "../components/Puces";
import { VersCarte } from "../components/VersCarte";
import { creatures } from "../data/creatures";
import { photos } from "../data/photos";
import { ressources } from "../data/ressources";
import type { Biome } from "../data/types";
import { variables } from "../lib/style";

interface Fiche {
  biome: Biome;
  nom: string;
  image: string;
  texte: string;
  couleur: string;
  esprit?: string;
}

const FICHES: Fiche[] = [
  {
    biome: "Étreinte",
    nom: "L'Étreinte",
    image: "etreinte",
    texte: "L'archipel de départ : plages, lagons peu profonds et un colosse endormi.",
    couleur: "#8ff0de",
    esprit: "L'Océan",
  },
  {
    biome: "Canyon de corail",
    nom: "Le Canyon de corail",
    image: "recif",
    texte: "Des falaises de corail très hautes. Certaines notes de patch disent encore « le Récif ».",
    couleur: "#ffc4b0",
    esprit: "Le Vent : 30 secondes de vol libre avec un Planeur équipé, puis 130 secondes de recharge.",
  },
  {
    biome: "Grand-Bois",
    nom: "Le Grand-Bois",
    image: "grandbois",
    texte: "La forêt géante. Le mode arachnophobie change ses araignées en peluches.",
    couleur: "#a8e6b0",
    esprit: "La Terre",
  },
  {
    biome: "Abysses",
    nom: "Les Abysses",
    image: "abysses",
    texte: "La zone dangereuse entre les biomes. Il n'y a rien à y récolter de connu : traverse vite.",
    couleur: "#9fb4e6",
  },
];

const KRAKEN = "kraken-des-abysses";

function FicheBiome({ biome, nom, image, texte, couleur, esprit }: Fiche) {
  const seulementIci = ressources.filter((r) => r.biomes.length === 1 && r.biomes[0] === biome);
  // Une créature présente partout n'aide pas à reconnaître un biome.
  const habitants = creatures.filter(
    (c) => (c.biomes.includes(biome) && c.biomes.length < 3) || (biome === "Abysses" && c.id === KRAKEN),
  );
  return (
    <section className="biome" id={`s-${image}`} style={variables({ c: couleur })}>
      {photos[image] ? <Photo nom={image} /> : <Icone cle={`ile:${image}`} taille="geante" />}
      <div>
        <h2>{nom}</h2>
        <p>{texte}</p>
        {esprit && (
          <p>
            <b>Esprit ancestral</b> : {esprit}
          </p>
        )}
        {seulementIci.length > 0 && (
          <>
            <h3>Seulement ici</h3>
            <div className="puces">
              {seulementIci.map(({ en }) => (
                <PuceObjet key={en} en={en} />
              ))}
            </div>
          </>
        )}
        {habitants.length > 0 && (
          <>
            <h3>Tu y croiseras</h3>
            <div className="puces">
              {habitants.map((creature) => (
                <PuceCreature key={creature.id} creature={creature} />
              ))}
            </div>
          </>
        )}
        <VersCarte
          lieu={
            biome === "Abysses"
              ? { texte: "Voir les passages sur la carte", categories: ["danger"], debut: "Les Abysses" }
              : { texte: "Explorer sur la carte", categories: ["zone", "epreuve", "autel"], biome: image }
          }
        />
      </div>
    </section>
  );
}

export function Biomes() {
  return (
    <Page
      rubrique="biomes"
      titre="Trois archipels et ce qu'il y a entre"
      intro="Chaque biome a ses ressources, ses ruines et son Esprit ancestral."
      icone="ile:biomes"
    >
      {FICHES.map((fiche) => (
        <FicheBiome key={fiche.biome} {...fiche} />
      ))}
      <PageSuivante id="tresor" />
    </Page>
  );
}
