import { useState } from "react";
import { Barres } from "../components/Barres";
import { Bloc } from "../components/Bloc";
import { Faits } from "../components/Faits";
import { Icone, IconeObjet } from "../components/Icone";
import { Modele } from "../components/Modele";
import { Page } from "../components/Page";
import { PageSuivante } from "../components/PageSuivante";
import { Source } from "../components/Source";
import { VersCarte } from "../components/VersCarte";
import { base } from "../data/base";
import { variables } from "../lib/style";
import { majuscule } from "../lib/texte";

/** Longueur des barres : les durées vont de 30 s à 10 min, une échelle exacte écraserait les petites. */
const LONGUEURS = [12, 20, 60, 100];

const RANGEMENTS = [
  { objet: "Small Storage Basket", nom: "Petit panier", places: 12 },
  { objet: "Large Storage Basket", nom: "Grand panier", places: 20 },
  { objet: null, nom: "Coffre", places: 32 },
];

function Paliers() {
  const [choisi, setChoisi] = useState(0);
  const { nom, effet } = base.sanctuaire[choisi];
  return (
    <>
      <div className="paliers" role="tablist">
        {base.sanctuaire.map(({ palier }, i) => (
          <button
            key={palier}
            role="tab"
            aria-selected={i === choisi}
            className={i <= choisi ? "fait" : undefined}
            style={variables({ h: `${26 + i * 12}%` })}
            onClick={() => setChoisi(i)}
          >
            <b>{palier}</b>
          </button>
        ))}
      </div>
      <div className="palier-dit" aria-live="polite">
        <h3>{nom}</h3>
        <p>{majuscule(effet)}.</p>
      </div>
    </>
  );
}

export function Base() {
  return (
    <Page
      rubrique="base"
      titre="Un sanctuaire avant une maison"
      intro="Le Refuge des esprits protège une zone. Plus tu le rends accueillant, plus il te donne de bonus."
      icone="ile:base"
      photo="base"
    >
      <Bloc id="sanctuaire" titre="Monte les paliers du sanctuaire">
        <p>
          Chaque décoration et chaque aménagement rapporte des Points de sanctuaire. Clique un palier pour
          voir ce qu'il débloque.
        </p>
        <Paliers />
        <Source date="2026-03-30" />
      </Bloc>

      <Bloc id="ancre" titre="Le Refuge des esprits">
        <div className="duo">
          <Modele cle="objet:Spirit Anchor" />
          <div>
            <Faits
              liste={[
                base.ancres,
                base.ancreAmelioration,
                {
                  texte:
                    "Il coûte 20 pierres et sert aussi à équiper tes capacités, changer de voie et chercher les esprits.",
                },
                {
                  texte: "Les notes du jeu l'appellent parfois « Ancre des Esprits ».",
                  date: "2026-12-03",
                },
              ]}
            />
          </div>
        </div>
      </Bloc>

      <Bloc id="feu" titre="Combien de temps brûle ton combustible">
        <Barres
          lignes={base.combustible.map(({ nom, duree }, i) => ({ nom, valeur: duree, part: LONGUEURS[i] }))}
        />
        <p className="petit">
          Il en faut pour le Feu de camp, le Fourneau, la Forge, la Station d'alchimie et le Dessalinisateur.{" "}
          <Source date="2026-03-30" />
        </p>
      </Bloc>

      <Bloc id="construire" titre="Construire sans s'énerver">
        <Faits
          liste={[
            { texte: "Pose d'abord un cadre en bois, puis accroche dedans sol, murs et toit." },
            {
              texte: "Il n'y a plus de limite d'étages, et la touche T libère la caméra.",
              date: "2026-12-03",
            },
            {
              texte: "Clic molette sur une pièce déjà posée pour la copier. Le jeu ne l'indique nulle part.",
              date: "2026-12-03",
            },
            {
              texte:
                "Le Téléporteur se débloque au niveau 8, au lieu de 14 avant. Une Rencontre des esprits du Canyon de corail peut aussi te l'apprendre.",
              date: "2026-03-30",
            },
            {
              texte:
                "Au palier 3, tu fabriques directement depuis les coffres placés dans le rayon. Un verrou protège ceux que tu veux garder.",
              date: "2026-12-03",
            },
          ]}
        />
      </Bloc>

      <Bloc id="ranger" titre="Ce que contient chaque rangement">
        <div className="trio">
          {RANGEMENTS.map(({ objet, nom, places }) => (
            <div key={nom} className="tuile">
              {objet ? <IconeObjet en={objet} /> : <Icone cle="ile:crafts" />}
              <b>{places}</b>
              <span>{nom}</span>
            </div>
          ))}
        </div>
        <Source date="2026-06-25" />
      </Bloc>

      <Bloc id="jardin" titre="Un potager chez toi">
        <p>
          Les plantes que tu récoltes laissent parfois des graines. Mets-les dans une parcelle de 1, 4 ou 8
          plantes, ou dans une parcelle d'arbre. L'eau douce se prend aux cascades (deux par biome) et la
          pluie arrose tout toute seule.
        </p>
        <Source date="2026-03-30" />
        <VersCarte lieu={{ texte: "Voir l'eau douce sur la carte", categories: ["eau"] }} />
      </Bloc>
      <PageSuivante id="bateaux" />
    </Page>
  );
}
