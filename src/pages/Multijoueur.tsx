import { Bloc } from "../components/Bloc";
import { Faits } from "../components/Faits";
import { FicheCourte } from "../components/FicheCourte";
import { Page } from "../components/Page";
import { PageSuivante } from "../components/PageSuivante";
import { Pastille } from "../components/Pastille";

const GUIDE_DES_SERVEURS = "https://steamcommunity.com/app/2686630/discussions/1/691996029262866550/";

export function Multijoueur() {
  return (
    <Page
      rubrique="multijoueur"
      titre="Jouer à plusieurs"
      intro="Jusqu'à 10 dans le même monde. Voilà comment ouvrir une partie, faire entrer tes potes, et quoi faire quand ça coince."
      icone="ile:multijoueur"
    >
      <Bloc id="heberger" titre="Trois façons d'ouvrir un monde">
        <div className="trois">
          <FicheCourte
            titre="Chez toi"
            texte="Le plus simple. Tu lances une partie Multijoueur et le monde est enregistré sur ton PC. Quand tu quittes, tout le monde est déconnecté : personne ne joue sans toi."
          />
          <FicheCourte
            titre="Ton propre serveur"
            texte="Gratuit. L'outil Voyagers of Nera (Dedicated Server) est déjà dans ta bibliothèque Steam. Le monde reste ouvert tant que la machine tourne, même si tu ne joues pas."
          />
          <FicheCourte
            titre="Un serveur loué"
            texte="Payant, mais rien à installer et aucun PC à laisser allumé. Le jeu propose XRealm, son partenaire officiel."
          />
        </div>
        <p className="petit">
          <Pastille statut="officiel" /> Les étapes du serveur à installer soi-même sont dans le{" "}
          <a href={GUIDE_DES_SERVEURS}>guide du studio</a>, en anglais.
        </p>
      </Bloc>

      <Bloc id="inviter" titre="Faire entrer tes potes">
        <Faits
          liste={[
            {
              texte:
                "L'hôte donne son code d'invitation. Les autres le tapent dans « Rejoindre par code d'invitation ».",
            },
            {
              texte:
                "Le code ne marche pas ? L'hôte a un deuxième code juste en dessous, le code d'invitation avancée. C'est celui-là qu'il faut donner.",
            },
            {
              texte:
                "Pour un serveur dédié, passe par « Parcourir les serveurs dédiés », ou donne l'adresse, le port et le mot de passe.",
            },
            {
              texte:
                "Tu as déjà une partie en cours ? Tu peux la reprendre en multijoueur, sans repartir de zéro.",
            },
          ]}
        />
        <p className="petit">
          <Pastille statut="jeu" />
        </p>
      </Bloc>

      <Bloc id="ensemble" titre="Ce qui sert à tout le monde" genre="conseil">
        <Faits
          liste={[
            {
              texte: (
                <>
                  Certains <a href="#esprits">esprits à sauver</a> donnent des emplacements d'inventaire ou de
                  colifichet à toute l'équipe, pour de bon. Il suffit qu'un seul joueur s'en charge.
                </>
              ),
            },
            {
              texte: (
                <>
                  La <a href="#plongee">Plante à bulles</a> remplit aussi l'oxygène des alliés à côté.
                </>
              ),
            },
            {
              texte: "Pour passer la nuit, tout le monde doit dormir.",
            },
            {
              texte:
                "Avec les voies de l'Eau et de la Terre, tu soignes et tu protèges les autres. À deux ou plus, ça vaut le coup de ne pas tous prendre la même.",
            },
            { texte: "Un allié rentre dans un canon. Et oui, on peut tirer." },
          ]}
        />
      </Bloc>

      <Bloc id="reglages" titre="Les réglages de l'hôte">
        <p>
          Un des quatre <a href="#debuter">modes de difficulté</a> suffit la plupart du temps. En mode
          Personnalisé, l'hôte peut aussi changer :
        </p>
        <Faits
          liste={[
            { texte: "Le nombre de joueurs, les dégâts des ennemis et les vôtres." },
            { texte: "Ce que rapporte la récolte." },
            { texte: "Combien d'ennemis attaquent en même temps." },
            { texte: "L'usure de l'équipement, le poids du sac et la perte d'objets à la mort." },
            { texte: "La météo et le brouillard qui cache la carte." },
          ]}
        />
        <p className="petit">
          <Pastille statut="jeu" /> Ces réglages ne bloquent ni les succès, ni la progression.
        </p>
      </Bloc>

      <Bloc id="soucis" titre="Ça ne marche pas ?" genre="alerte">
        <Faits
          liste={[
            {
              texte:
                "Après une mise à jour, relance le serveur dédié. Sinon, ceux qui ont la nouvelle version ne peuvent plus entrer.",
              date: "2026-12-04",
            },
            { texte: "Tout le monde doit avoir la même version du jeu que le serveur." },
            {
              texte:
                "Un personnage créé hors ligne ne peut pas aller en multijoueur. Lance Steam avant de créer le tien.",
              date: "2025-12-15",
            },
            {
              texte:
                "Le serveur s'affiche mais la connexion échoue ? Essaie depuis la même maison. Si ça passe, c'est le pare-feu ou ton fournisseur Internet qui bloque.",
            },
            {
              texte:
                "Supprimer une partie hébergée efface le monde et les personnages de tous ceux qui y jouent.",
            },
          ]}
        />
      </Bloc>

      <PageSuivante id="base" />
    </Page>
  );
}
