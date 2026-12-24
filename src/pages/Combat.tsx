import { Bloc } from "../components/Bloc";
import { CarteCreature } from "../components/CarteCreature";
import { Faits } from "../components/Faits";
import { FicheCourte } from "../components/FicheCourte";
import { Page } from "../components/Page";
import { PageSuivante } from "../components/PageSuivante";
import { Source } from "../components/Source";
import { VersCarte } from "../components/VersCarte";
import { creatures } from "../data/creatures";

const ADVERSAIRES = ["feu-follet-fracture-instable", "cogneur-fracture-instable", "behemoth-fracture"];

export function Combat() {
  return (
    <Page
      rubrique="combat"
      titre="Rester debout face aux Fracturés"
      intro="Chaque action coûte de l'endurance. À zéro, tu ne peux même plus esquiver : c'est l'erreur du début."
      icone="ile:combat"
    >
      <Bloc id="base" titre="Les trois réflexes">
        <div className="trois">
          <FicheCourte
            icone="objet:Tidemetal Shield"
            titre="Bloque, puis pare"
            texte="Un coup bloqué n'use pas ton armure. Ça marche aussi sous l'eau."
            date="2026-06-25"
          />
          <FicheCourte
            icone="objet:Wooden Club"
            titre="Remplis la jauge d'étourdissement"
            texte="Tous tes coups et tes parades la font monter. Pleine, l'ennemi est sonné et prend plus de dégâts."
            date="2025-11-03"
          />
          <FicheCourte
            icone="objet:Roasted Fish"
            titre="Mange avant"
            texte="Deux plats peuvent agir en même temps. Le poisson rôti et le crustacé rôti donnent +75 de santé chacun."
          />
        </div>
      </Bloc>

      <Bloc id="armes" titre="Quelle arme, et où">
        <Faits
          liste={[
            { texte: "L'épée fonctionne aussi sous l'eau, comme la lance.", date: "2025-11-03" },
            { texte: "L'arc atteint les oursins explosifs de loin, avant qu'ils te sautent dessus." },
            {
              texte:
                "Les Reflets renforcent presque tout ton équipement, avec 1 ou 2 emplacements par pièce. Le poser le consomme, le retirer le détruit.",
              date: "2026-06-25",
            },
          ]}
        />
      </Bloc>

      <Bloc id="ruines" titre="Les ruines d'un biome">
        <div className="trois">
          <FicheCourte
            icone="bete:construct"
            titre="Combat"
            texte="Un golem t'attend au bout. Ses coups se voient venir : frappe juste après."
          />
          <FicheCourte
            icone="ile:etreinte"
            titre="Exploration"
            texte="Il faut trouver son chemin, souvent en hauteur."
          />
          <FicheCourte
            icone="objet:Ancient Fragment"
            titre="Réflexion"
            texte="Une énigme à résoudre, sans se battre."
          />
        </div>
        <p className="petit">
          Termine les trois pour réveiller l'Esprit ancestral du biome. <Source date="2025-11-03" />
        </p>
        <VersCarte lieu={{ texte: "Voir les grandes épreuves sur la carte", categories: ["epreuve"] }} />
      </Bloc>

      <Bloc id="corruption" titre="La corruption" genre="alerte">
        <p>
          Elle monte près des Éminences, dans les Abysses et sous les coups des gros Abyssaux. Jauge pleine,
          tes soins sont réduits. Pour la vider : le premier palier de ton sanctuaire ou un{" "}
          <a href="#craft-corruption-resistance-tonic">philtre de résistance</a>, qui la dissipe et te protège
          ensuite 5 minutes.
        </p>
      </Bloc>

      <Bloc id="adversaires" titre="À reconnaître dans l'Étreinte">
        <div className="grille betes">
          {creatures
            .filter(({ id }) => ADVERSAIRES.includes(id))
            .map((creature) => (
              <CarteCreature key={creature.id} creature={creature} />
            ))}
        </div>
      </Bloc>
      <PageSuivante id="esprits" />
    </Page>
  );
}
