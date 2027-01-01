import { useState } from "react";
import { Bloc } from "../components/Bloc";
import { CarteCreature } from "../components/CarteCreature";
import { Faits } from "../components/Faits";
import { IconeObjet } from "../components/Icone";
import { Page } from "../components/Page";
import { PageSuivante } from "../components/PageSuivante";
import { Source } from "../components/Source";
import { VersCarte } from "../components/VersCarte";
import { creatures } from "../data/creatures";
import { plongee } from "../data/plongee";
import { variables } from "../lib/style";

const MASQUES = [
  { nom: "Sans masque", profondeur: 30 },
  { nom: "Masque de plongée", profondeur: 50 },
  { nom: "Masque de plongée profonde", profondeur: 80 },
  { nom: "Masque de plongée abyssale", profondeur: 100 },
];
const REPERES = [0, 25, 50, 75, 100];

const POTIONS = [
  { nom: "Oxyphiltre", oxygene: 30 },
  { nom: "Oxybaume", oxygene: 50 },
  { nom: "Oxypotion", oxygene: 100 },
];

const COULEURS_DES_COUTEAUX = ["#9fb2c2", "#8f7fe0", "#5fb8e8", "#ffc24a"];

/** Place une profondeur sur le dessin de la fosse, qui garde une marge en haut et en bas. */
const hauteur = (metres: number) => `${metres * 0.86 + 4}%`;

function Fosse() {
  const [choisi, setChoisi] = useState(0);
  return (
    <div className="fosse">
      <div
        className="colonne"
        aria-hidden="true"
        style={variables({ p: hauteur(MASQUES[choisi].profondeur) })}
      >
        <i className="limite" />
        <b className="plongeur" />
        {REPERES.map((metres) => (
          <span key={metres} style={{ top: hauteur(metres) }}>
            {metres} m
          </span>
        ))}
      </div>
      <div className="choix" role="radiogroup" aria-label="Équipement">
        {MASQUES.map(({ nom, profondeur }, i) => (
          <button key={nom} role="radio" aria-checked={i === choisi} onClick={() => setChoisi(i)}>
            <b>{profondeur} m</b>
            {nom}
          </button>
        ))}
        <p className="petit">
          Plus bas que ta limite, ton oxygène fond très vite : c'est le Mal de désaturation.{" "}
          <Source date="2026-06-25" />
        </p>
      </div>
    </div>
  );
}

export function Plongee() {
  const faune = creatures.filter((c) => c.milieu === "mer" && c.rang !== "legende" && c.rang !== "boss");
  return (
    <Page
      rubrique="plongee"
      titre="Ce qu'il y a sous le bateau"
      intro="Des ruines, des ressources introuvables ailleurs, et de quoi améliorer ton Refuge."
      icone="ile:plongee"
      photo="plongee"
    >
      <Bloc id="profondeur" titre="Jusqu'où tu peux descendre">
        <Fosse />
      </Bloc>

      <Bloc id="air" titre="Reprendre de l'air">
        <div className="trio">
          {POTIONS.map(({ nom, oxygene }) => (
            <div key={nom} className="tuile">
              <IconeObjet en="Tide Crystal" />
              <b>+{oxygene}</b>
              <span>{nom}</span>
            </div>
          ))}
        </div>
        <p>
          Une Plante à bulles remplit tout ton oxygène, et celui des alliés à côté. Certains{" "}
          <a href="#cuisine">plats</a> augmentent aussi ta réserve.
        </p>
        <Source date="2026-06-25" />
      </Bloc>

      <a className="reprise" href="#glitch-plongee-infinie">
        <IconeObjet en="Tide Crystal" taille="moyenne" />
        <span>
          <b>La plongée infinie</b>
          Notre glitch pour aller partout sans masque et sans manquer d'air.
        </span>
      </a>

      <Bloc id="couteau" titre="Quel couteau pour quelle ressource">
        <ol className="couteaux">
          {plongee.couteaux.map(({ nom, recolte }, i) => (
            <li key={nom} style={variables({ c: COULEURS_DES_COUTEAUX[i] })}>
              <b>{nom.replace("Couteau de plongée en ", "")}</b>
              <span>{recolte.join(", ")}</span>
            </li>
          ))}
        </ol>
        <p className="petit">
          Chaque couteau récolte aussi tout ce que permet le précédent. <Source date="2026-06-25" />
        </p>
      </Bloc>

      <Bloc id="ruines" titre="Les ruines englouties">
        <Faits
          liste={[
            {
              texte:
                "Les plus grandes cachent un coffre avec un artefact de Précurseur, celui qui améliore ton Refuge. Il y en a deux par biome, et les objets réapparaissent.",
            },
            {
              texte: (
                <>
                  Petit, moyen ou grand : <a href="#coffres">ce que contient chaque coffre</a>, biome par
                  biome.
                </>
              ),
            },
            {
              texte:
                "Active les statues d'esprits sur les îles : elles marquent une zone de recherche sur ta carte.",
              date: "2026-07-15",
            },
            {
              texte: (
                <>
                  Des portes verrouillées demandent un code, caché dans le même biome.{" "}
                  <a href="#tresor">La carte</a> en montre huit.
                </>
              ),
              date: "2026-06-25",
            },
          ]}
        />
        <VersCarte
          lieu={{ texte: "Voir les ruines englouties et les portes à code", categories: ["noyee", "porte"] }}
        />
      </Bloc>

      <Bloc id="faune" titre="Qui t'attend en bas">
        <div className="grille betes">
          {faune.map((creature) => (
            <CarteCreature key={creature.id} creature={creature} />
          ))}
        </div>
      </Bloc>
      <PageSuivante id="astuces" />
    </Page>
  );
}
