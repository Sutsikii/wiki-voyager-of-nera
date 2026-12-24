import { useState } from "react";
import { Barres } from "../components/Barres";
import { Bloc } from "../components/Bloc";
import { Onglets } from "../components/Choix";
import { Faits } from "../components/Faits";
import { FicheCourte } from "../components/FicheCourte";
import { IconeObjet } from "../components/Icone";
import { Modele } from "../components/Modele";
import { Page } from "../components/Page";
import { PageSuivante } from "../components/PageSuivante";
import { Source } from "../components/Source";
import { AUCUN_FILTRE, filtresCrafts } from "../lib/magasins";

const COQUES = [
  {
    id: "eclaireur",
    nom: "Éclaireur",
    solidite: 100,
    vitesse: 800,
    stockage: 16,
    texte: "Petit et rapide, parfait seul.",
  },
  {
    id: "skiff",
    nom: "Skiff",
    solidite: 150,
    vitesse: 750,
    stockage: 20,
    texte: "Le bon compromis pour deux ou trois.",
  },
  {
    id: "barge",
    nom: "Barge",
    solidite: 250,
    vitesse: 700,
    stockage: 28,
    texte: "Une base flottante pour tout l'équipage.",
  },
];
const MAXIMUMS = { solidite: 250, vitesse: 800, stockage: 28 };

function ChoixDeCoque() {
  const [choisie, setChoisie] = useState(1);
  const coque = COQUES[choisie];
  const part = (mesure: keyof typeof MAXIMUMS) => (coque[mesure] / MAXIMUMS[mesure]) * 100;
  return (
    <>
      <Onglets noms={COQUES.map((c) => c.nom)} choisi={choisie} surChoix={setChoisie} />
      <div className="duo">
        <div id="coque-vue">
          <Modele cle={`bateau:${coque.id}`} />
        </div>
        <div id="coque-dit">
          <h3>{coque.nom}</h3>
          <p>{coque.texte}</p>
          <Barres
            fines
            lignes={[
              { nom: "Solidité", valeur: `${coque.solidite} PV`, part: part("solidite") },
              { nom: "Vitesse", valeur: `${coque.vitesse}`, part: part("vitesse") },
              { nom: "Stockage", valeur: `${coque.stockage} places`, part: part("stockage") },
            ]}
          />
        </div>
      </div>
    </>
  );
}

export function Bateaux() {
  return (
    <Page
      rubrique="bateaux"
      titre="Tout ce qui flotte, glisse ou plane"
      intro="Le sens du vent ne change rien, et une seule personne peut piloter depuis la barre, même la plus grosse coque."
      icone="ile:bateaux"
      photo="bateaux"
    >
      <Bloc id="coques" titre="Choisis ta coque">
        <ChoixDeCoque />
        <p className="petit">
          Vitesse avec trois voiles ou plus. <Source date="2025-12-15" /> Stockage :{" "}
          <Source date="2026-06-25" />
        </p>
      </Bloc>

      <Bloc id="voyage" titre="Pour voyager autrement">
        <div className="trois">
          <FicheCourte
            icone="objet:Basic Skimmer"
            titre="Le Vogueur"
            texte="Ta planche. Elle n'use plus d'endurance. Garde saut enfoncé pour aller plus haut, puis attaque et une direction pour une figure."
            date="2026-12-03"
          />
          <FicheCourte
            icone="objet:Glider"
            titre="Le Planeur"
            texte="Il demande des matériaux du Canyon de corail. Si tu es en surencombrement, tu ne décolles plus du sol."
          />
          <FicheCourte
            icone="objet:Tide Crystal"
            titre="Le Résonateur des marées"
            texte="Une station de bateau : elle consomme des Cristaux des marées et appelle des raies qui te font accélérer."
            date="2025-12-15"
          />
        </div>
      </Bloc>

      <a className="reprise" href="#glitch-torpille">
        <IconeObjet en="Basic Skimmer" taille="moyenne" />
        <span>
          <b>Plus rapide que le bateau : la torpille</b>
          Un glitch qui te propulse hors de l'eau avec ton Vogueur.
        </span>
      </a>

      <Bloc id="coule" titre="Ton bateau a coulé ?" genre="alerte">
        <p>
          Pas de panique : il reste au fond pendant une heure, avec tout son contenu. Fabrique un Glyphe
          d'émersion. Le mineur le ramène à la moitié de ses PV, le majeur à la totalité.
        </p>
        <Source date="2025-12-15" />
      </Bloc>

      <Bloc id="detail" titre="À savoir avant de partir">
        <Faits
          liste={[
            {
              texte:
                "La Pierre nautique te téléporte sur ton bateau principal, celui qui a ta Couchette de marin. Recharge : 15 minutes.",
              date: "2026-12-03",
            },
            {
              texte:
                "La Pierre de vision permet de regarder sous le bateau ou de très haut, sans lâcher la barre.",
              date: "2026-06-25",
            },
            { texte: "Une collision fait 15 dégâts au maximum.", date: "2026-06-25" },
            { texte: "Les portants ont une échelle pour remonter à bord.", date: "2026-01-20" },
            {
              texte: "On ne peut plus poser de plateforme autonome sur un bateau, pour l'instant.",
              date: "2026-12-18",
            },
            {
              texte: (
                <>
                  <a href="#crafts" onClick={() => filtresCrafts.ecrire({ ...AUCUN_FILTRE, t: "Bateau" })}>
                    Coques, voiles, proues et canons
                  </a>{" "}
                  : toutes les recettes sont dans les crafts.
                </>
              ),
            },
          ]}
        />
      </Bloc>
      <PageSuivante id="crafts" />
    </Page>
  );
}
