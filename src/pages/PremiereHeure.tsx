import { Bloc } from "../components/Bloc";
import { Faits } from "../components/Faits";
import { Icone } from "../components/Icone";
import { Progression } from "../components/Jauge";
import { Page } from "../components/Page";
import { PageSuivante } from "../components/PageSuivante";
import { Source } from "../components/Source";
import { etapes } from "../data/premiereHeure";
import { useMagasin } from "../lib/magasin";
import { etapesFaites } from "../lib/magasins";
import { variables } from "../lib/style";
import { pluriel } from "../lib/texte";

const DIFFICULTES = [
  {
    nom: "Décontracté",
    couleur: "#8ff0de",
    texte:
      "Tu gardes tes objets en mourant et le poids ne compte plus. Tu tapes plus fort, les ennemis sont moins agressifs.",
  },
  {
    nom: "Standard",
    couleur: "#ffd23f",
    texte: "Le réglage pour lequel le jeu a été conçu. Prends celui-là si tu hésites.",
  },
  {
    nom: "Hardcore",
    couleur: "#ff8a80",
    texte: "Les ennemis sont nettement plus forts et plus agressifs.",
  },
  {
    nom: "Personnalisé",
    couleur: "#c9b8ff",
    texte: "Tu règles tout. Hardcore sans perdre tes objets, par exemple.",
  },
];

const TOUCHES = [
  ["K", "Arbre du savoir"],
  ["B", "Construire"],
  ["G", "Chercher un esprit, devant le Refuge"],
  ["M", "Carte"],
  ["Ctrl", "Esquive"],
  ["T", "Caméra libre en construction"],
];

export function PremiereHeure() {
  const [faites, setFaites] = useMagasin(etapesFaites);
  const nombre = etapes.filter((etape) => faites[etape.id]).length;

  return (
    <Page
      rubrique="debuter"
      titre="Ta première heure sur l'eau"
      intro="Tu te réveilles dans une grotte de l'Étreinte et toute la carte est déjà ouverte. Voici dans quel ordre t'y prendre."
      icone="ile:debuter"
      photo="debuter"
    >
      <Progression
        part={nombre / etapes.length}
        texte={
          nombre === etapes.length
            ? "Tout est fait. Direction ta base."
            : `${nombre} étape${pluriel(nombre)} sur ${etapes.length}`
        }
      />
      <ol className="etapes">
        {etapes.map(({ id, titre, texte, icone }) => (
          <li key={id}>
            <label className="carte-b">
              <input
                type="checkbox"
                checked={Boolean(faites[id])}
                onChange={(e) => setFaites({ ...faites, [id]: e.target.checked })}
              />
              <Icone cle={icone} />
              <span>
                <b>{titre}</b>
                {texte}
              </span>
            </label>
          </li>
        ))}
      </ol>
      <p className="petit">C'est l'ordre qu'on conseille entre joueurs, pas un parcours imposé par le jeu.</p>

      <Bloc id="mode" titre="Choisis ta difficulté">
        <div className="quatre">
          {DIFFICULTES.map(({ nom, couleur, texte }) => (
            <div key={nom} style={variables({ c: couleur })}>
              <h3>{nom}</h3>
              <p>{texte}</p>
            </div>
          ))}
        </div>
        <p className="petit">
          Pour changer sur une sauvegarde existante : menu Charger une partie, icône d'engrenage.{" "}
          <Source date="2026-12-03" />
        </p>
      </Bloc>

      <Bloc id="savoir" titre="Bon à savoir dès le départ">
        <Faits
          liste={[
            { texte: "Ton sac a 30 emplacements.", date: "2026-12-03" },
            {
              texte:
                "Tu t'es trompé dans l'Arbre du savoir ? La Potion d'amnésie te rend tous tes points. Elle est disponible dès le début.",
              date: "2026-12-03",
            },
            { texte: "Toutes les torches réchauffent.", date: "2026-03-30" },
            {
              texte:
                "Le mode Solo a une pause, et on peut jouer hors ligne. Un personnage créé hors ligne ne peut pas aller en multijoueur.",
              date: "2025-12-15",
            },
            {
              texte:
                "Il y a de la pluie, du brouillard et de l'orage. La foudre peut frapper. Ça se coupe dans les paramètres avancés du serveur.",
              date: "2026-03-30",
            },
          ]}
        />
      </Bloc>

      <Bloc id="touches" titre="Les touches utiles">
        <ul className="touches">
          {TOUCHES.map(([touche, action]) => (
            <li key={touche}>
              <kbd>{touche}</kbd>
              {action}
            </li>
          ))}
        </ul>
        <p className="petit">Touches par défaut. En AZERTY, jette un oeil aux options du jeu.</p>
      </Bloc>
      <PageSuivante id="niveau" />
    </Page>
  );
}
