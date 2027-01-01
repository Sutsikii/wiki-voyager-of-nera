import { useState } from "react";
import { Bloc } from "../components/Bloc";
import { CarteCompetence } from "../components/CarteCompetence";
import { Onglets } from "../components/Choix";
import { Faits } from "../components/Faits";
import { Modele } from "../components/Modele";
import { Page } from "../components/Page";
import { PageSuivante } from "../components/PageSuivante";
import { Pastille } from "../components/Pastille";
import { Source } from "../components/Source";
import { VersCarte } from "../components/VersCarte";
import { esprits } from "../data/esprits";
import type { Biome } from "../data/types";
import { variables } from "../lib/style";
import { majuscule } from "../lib/texte";

const VOIES = {
  Terre: { titre: "Voie de la Terre", couleur: "#ffe08a" },
  Feu: { titre: "Voie du Feu", couleur: "#ffb09a" },
  Eau: { titre: "Voie de l'Eau", couleur: "#a8e8ff" },
  Vent: { titre: "Voie du Vent", couleur: "#bff5b8" },
};

const apprisesDans = (biome: Biome) => esprits.competences.filter((c) => c.biome === biome && !c.ancestrale);
const GROUPES = [
  { titre: "Dans l'Étreinte", competences: apprisesDans("Étreinte") },
  { titre: "Dans le Canyon de corail", competences: apprisesDans("Canyon de corail") },
  { titre: "Dans le Grand-Bois", competences: apprisesDans("Grand-Bois") },
  { titre: "Avec les Esprits ancestraux", competences: esprits.competences.filter((c) => c.ancestrale) },
];

function ChoixDeVoie() {
  const [choisie, setChoisie] = useState(() => esprits.voies.findIndex((v) => v.nom === "Eau"));
  const voie = esprits.voies[choisie];
  const { titre, couleur } = VOIES[voie.nom];
  return (
    <>
      <Onglets noms={esprits.voies.map((v) => v.nom)} choisi={choisie} surChoix={setChoisie} />
      <div className="duo voie" style={variables({ c: couleur })}>
        <div id="voie-vue">
          <Modele cle={`esprit:${voie.nom}`} />
        </div>
        <div id="voie-dit">
          <h3>{titre}</h3>
          <p className="axes">{majuscule(voie.axes)}</p>
          <p>
            <b>{voie.mecanique}</b> : {voie.effet}
          </p>
        </div>
      </div>
    </>
  );
}

export function Esprits() {
  return (
    <Page
      rubrique="esprits"
      titre="Choisis ta voie, prends leurs pouvoirs"
      intro="Ton compagnon progresse avec toi et ta Voie élémentaire change ta façon de jouer. Tu peux en changer quand tu veux au Refuge."
      icone="ile:esprits"
      photo="esprits"
    >
      <Bloc id="voies" titre="Les quatre voies">
        <ChoixDeVoie />
        <Source date="2025-12-15" />
      </Bloc>

      <Bloc id="mana" titre="Le mana">
        <Faits liste={esprits.mana} />
      </Bloc>

      <Bloc id="competences" titre="Les compétences spirituelles">
        <p>
          Ce sont tes capacités d'esprit. Certains esprits t'en apprennent une quand tu les sauves : la{" "}
          <a href="#tresor">carte interactive</a> dit laquelle.
        </p>
        {GROUPES.map(({ titre, competences }) => (
          <div key={titre} className="competences">
            <h3>{titre}</h3>
            <div>
              {competences.map((competence) => (
                <CarteCompetence key={competence.id} competence={competence} />
              ))}
            </div>
          </div>
        ))}
        <p className="petit">
          <Pastille statut="jeu" /> Coûts et recharges de base, sans bonus. « Puissance » dit ce que ta
          Puissance augmente.
        </p>
      </Bloc>

      <Bloc id="sauver" titre="Trouver et sauver un esprit">
        <p>
          Appuie sur G devant ton Refuge : la carte affiche une zone, pas un point précis. L'esprit est
          souvent retenu dans un camp ou une grotte. Bats les gardiens, parle-lui, et il t'apprend une
          capacité ou une recette.
        </p>
        <Source date="2025-12-15" />
        <VersCarte lieu={{ texte: "Voir les esprits à sauver sur la carte", categories: ["esprit"] }} />
      </Bloc>

      <Bloc id="progres" titre="Faire grandir ton compagnon">
        <Faits liste={esprits.progression} />
        <VersCarte
          lieu={{
            texte: "Voir les autels et les épreuves primordiales",
            categories: ["autel", "primordial"],
          }}
        />
      </Bloc>

      <Bloc id="prevu" titre="Prévu pour la version 1.0" genre="futur">
        <p>
          Les Bénédictions des Esprits, la Forme spirituelle, le super-saut et les anneaux d'élan sont
          annoncés. Ils ne sont pas encore dans le jeu.
        </p>
        <Source date="2026-12-01" />
      </Bloc>
      <PageSuivante id="bestiaire" />
    </Page>
  );
}
