import { Fragment } from "react";
import { Bloc } from "../components/Bloc";
import { ComparaisonsDe } from "../components/Comparaison";
import { Infos } from "../components/Infos";
import { Modele } from "../components/Modele";
import { Page } from "../components/Page";
import { Pastille } from "../components/Pastille";
import { PuceCreature, PuceObjet } from "../components/Puces";
import { VersCarte } from "../components/VersCarte";
import { creatures } from "../data/creatures";
import { lieuxDesRessources } from "../data/lieux";
import type { Biome, Plat, Ressource } from "../data/types";
import { platDe, utilisationsDe } from "../lib/catalogue";
import { origineDuNom } from "../lib/origineDuNom";

function phraseDesBiomes(biomes: Biome[]): string {
  if (biomes.length > 2) return "On en trouve dans tous les biomes.";
  const noms = biomes.map((biome) => (biome === "Étreinte" ? "l'Étreinte" : `le ${biome}`));
  return `On en trouve dans ${noms.join(" et ")}.`;
}

function effetsDuPlat({ sante, endurance, oxygene }: Plat): string {
  const effets: [number, string][] = [
    [sante, "santé"],
    [endurance, "endurance"],
    [oxygene, "oxygène"],
  ];
  return effets
    .filter(([valeur]) => valeur)
    .map(([valeur, nom]) => `+${valeur} ${nom}`)
    .join(", ");
}

export function FicheRessource({ ressource }: { ressource: Ressource }) {
  const { en, fr, biomes, provenance, recolte, statut, note } = ressource;
  const plat = platDe.get(en);
  const laisseePar = creatures.filter((c) => c.butin.some(([, nom]) => nom === en));
  const lieu = lieuxDesRessources[en];
  const utilisations = utilisationsDe(en);

  return (
    <Page
      rubrique="ressources"
      titre={
        <>
          {fr} <i className="en">{en}</i>
        </>
      }
      intro={phraseDesBiomes(biomes)}
      fil={[{ nom: "Ressources", lien: "#ressources" }]}
      disposition="fiche"
    >
      <div className="gauche">
        <Modele cle={`objet:${en}`} />
        <Infos
          lignes={[
            ["Nom français", origineDuNom(ressource)],
            [
              "Biomes",
              biomes.map((biome, i) => (
                <Fragment key={biome}>
                  {i > 0 && ", "}
                  <a href="#biomes">{biome}</a>
                </Fragment>
              )),
            ],
            ["Mangée crue", plat && effetsDuPlat(plat)],
          ]}
        />
      </div>
      <div className="droite">
        {/* Les provenances ajoutées par le patch du 10 décembre 2026 viennent des notes officielles. */}
        <Pastille statut={statut ?? (provenance.includes("10 décembre") ? "officiel" : "releve")} />
        <Bloc id="o" titre="Où la trouver">
          <p className="chapo">{provenance}.</p>
          {note && <p className="petit">{note}</p>}
          {lieu && <VersCarte lieu={lieu} />}
        </Bloc>
        {recolte && (
          <Bloc id="r" titre="Combien tu en récoltes">
            <p>{recolte}.</p>
            {statut !== "jeu" && <Pastille statut="jeu" />}
          </Bloc>
        )}
        {laisseePar.length > 0 && (
          <Bloc id="p" titre="Laissée par">
            <div className="puces">
              {laisseePar.map((creature) => (
                <PuceCreature key={creature.id} creature={creature} />
              ))}
            </div>
          </Bloc>
        )}
        {utilisations.length > 0 && (
          <Bloc id="u" titre="Sert à fabriquer">
            <div className="puces">
              {utilisations.map((x) => (
                <PuceObjet key={x.en} en={x.en} />
              ))}
            </div>
          </Bloc>
        )}
      </div>
      <ComparaisonsDe en={en} />
    </Page>
  );
}
