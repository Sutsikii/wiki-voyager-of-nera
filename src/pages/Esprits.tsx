import { useState } from "react";
import { Bloc } from "../components/Bloc";
import { Onglets } from "../components/Choix";
import { Faits } from "../components/Faits";
import { FicheCourte } from "../components/FicheCourte";
import { Modele } from "../components/Modele";
import { Page } from "../components/Page";
import { PageSuivante } from "../components/PageSuivante";
import { Source } from "../components/Source";
import { VersCarte } from "../components/VersCarte";
import { esprits } from "../data/esprits";
import { variables } from "../lib/style";
import { majuscule } from "../lib/texte";

const VOIES = {
  Terre: { titre: "Voie de la Terre", couleur: "#ffe08a" },
  Feu: { titre: "Voie du Feu", couleur: "#ffb09a" },
  Eau: { titre: "Voie de l'Eau", couleur: "#a8e8ff" },
  Vent: { titre: "Voie du Vent", couleur: "#bff5b8" },
};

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

      <Bloc id="capacites" titre="Les capacités connues">
        <div className="trois">
          {esprits.capacites.map(({ nom, effet, date }) => (
            <FicheCourte key={nom} titre={nom} texte={majuscule(effet)} date={date} />
          ))}
        </div>
        <p className="petit">Il en existe d'autres. On les ajoutera quand on les aura relevées en jeu.</p>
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
