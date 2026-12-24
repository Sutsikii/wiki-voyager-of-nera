import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Bloc } from "../components/Bloc";
import { Page } from "../components/Page";
import { contact } from "../data/contact";
import { versionDuJeu } from "../data/patchs";
import { image } from "../lib/images";
import { brouillonSignalement, pageASignaler, type Signalement } from "../lib/magasins";
import { copier } from "../lib/pressePapiers";
import { messageDeSignalement, SORTES, trouverSorte } from "../lib/signalement";

const OU_CA_MARCHE = ["Je ne sais pas", "Solo et multi", "Solo seulement", "Multi seulement"];
const LONGUEUR_MINIMUM = 8;

const REPLIQUES = [
  "Mmh ? Je dormais.",
  "Cinq minutes...",
  "Une erreur ? C'est pas moi.",
  "T'as un truc à jeter ? Je prends.",
];
const DUREE_REVEIL = 2800;

function NunureQuiDort() {
  const [replique, setReplique] = useState<string | null>(null);
  const reveils = useRef(0);
  const sommeil = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(sommeil.current), []);

  const reveiller = () => {
    clearTimeout(sommeil.current);
    setReplique(REPLIQUES[reveils.current++ % REPLIQUES.length]);
    sommeil.current = window.setTimeout(() => setReplique(null), DUREE_REVEIL);
  };

  return (
    <>
      <button
        type="button"
        className={replique ? "dodo reveil" : "dodo"}
        id="dodo"
        aria-label="Réveiller le nunure"
        onClick={reveiller}
      >
        <img src={image("ui/nunure-dodo.webp")} alt="" width="800" height="312" />
        <img src={image("ui/nunure-dodo-oeil.webp")} alt="" width="800" height="312" />
        <i>z</i>
        <i>z</i>
        <i>z</i>
      </button>
      <p className="ronchon" id="ronchon" role="status">
        {replique}
      </p>
    </>
  );
}

function Ligne({ id, titre, children }: { id: string; titre: string; children: ReactNode }) {
  return (
    <div className="ligne">
      <label htmlFor={`f-${id}`}>{titre}</label>
      {children}
    </div>
  );
}

function brouillonDeDepart(): Signalement {
  const vide = {
    sorte: SORTES[0].id,
    page: "",
    texte: "",
    etapes: "",
    ou: OU_CA_MARCHE[0],
    version: versionDuJeu.numero,
    pseudo: "",
  };
  const brouillon = { ...vide, ...brouillonSignalement.lire() };
  return {
    ...brouillon,
    page: pageASignaler.lire() || brouillon.page,
    ou: brouillon.ou || vide.ou,
  };
}

/** Envoie le message par le moyen réglé dans data/contact.ts, et dit au joueur ce qui s'est passé. */
async function envoyer(message: string): Promise<{ retour: string; envoye: boolean }> {
  if (contact.formulaire) {
    try {
      const reponse = await fetch(contact.formulaire, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ message }),
      });
      if (!reponse.ok) throw new Error(`Réponse ${reponse.status}`);
      return { retour: "C'est envoyé, merci ! On vérifie ça en jeu.", envoye: true };
    } catch {
      const retour = (await copier(message))
        ? "L'envoi a échoué. Ton message est copié, réessaie dans un moment."
        : "L'envoi a échoué. Réessaie dans un moment.";
      return { retour, envoye: false };
    }
  }
  if (contact.mail) {
    const sujet = encodeURIComponent(message.split("\n")[0]);
    location.href = `mailto:${contact.mail}?subject=${sujet}&body=${encodeURIComponent(message)}`;
    return { retour: "Ta messagerie s'ouvre avec le message prêt.", envoye: false };
  }
  const retour = (await copier(message))
    ? "C'est copié. Envoie-le à celui qui t'a donné le lien du site."
    : "La copie n'a pas marché. Sélectionne le message affiché et copie-le à la main.";
  return { retour, envoye: false };
}

export function Signaler() {
  const [saisie, setSaisie] = useState(brouillonDeDepart);
  const [tropCourt, setTropCourt] = useState(false);
  const [retour, setRetour] = useState("");
  const zoneTexte = useRef<HTMLTextAreaElement>(null);

  // La page signalée ne sert qu'une fois : la prochaine visite reprend le brouillon.
  useEffect(() => pageASignaler.ecrire(""), []);

  useEffect(() => {
    // La version n'est pas gardée : au prochain signalement, celle du jeu aura pu changer.
    const { sorte, page, texte, etapes, ou, pseudo } = saisie;
    brouillonSignalement.ecrire({ sorte, page, texte, etapes, ou, pseudo });
  }, [saisie]);

  const modifier = (champ: Partial<Signalement>) => {
    setSaisie({ ...saisie, ...champ });
    setTropCourt(false);
    setRetour("");
  };

  const message = messageDeSignalement(saisie);

  const surEnvoi = async (e: FormEvent) => {
    e.preventDefault();
    if (saisie.texte.trim().length < LONGUEUR_MINIMUM) {
      setTropCourt(true);
      zoneTexte.current?.focus();
      return;
    }
    if (contact.formulaire) setRetour("Envoi en cours...");
    const resultat = await envoyer(message);
    setRetour(resultat.retour);
    if (resultat.envoye) setSaisie((avant) => ({ ...avant, texte: "", etapes: "" }));
  };

  return (
    <Page
      rubrique="signaler"
      titre="Aide-nous à compléter le guide"
      intro="Une erreur, un nouveau glitch, une recette qui manque ? Écris-le ici, même en deux mots."
      icone="ile:signaler"
      disposition="aider"
      sansSignalement
    >
      <form id="signal" noValidate onSubmit={surEnvoi}>
        <fieldset>
          <legend>Tu veux signaler quoi ?</legend>
          <div className="sortes">
            {SORTES.map(({ id, nom }) => (
              <label key={id}>
                <input
                  type="radio"
                  name="sorte"
                  value={id}
                  checked={saisie.sorte === id}
                  onChange={() => modifier({ sorte: id })}
                />
                <span>{nom}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <Ligne id="page" titre="Page ou sujet">
          <input
            id="f-page"
            maxLength={120}
            placeholder="Planeur, Kraken, Plongée..."
            value={saisie.page}
            onChange={(e) => modifier({ page: e.target.value })}
          />
        </Ligne>
        <Ligne id="texte" titre="Raconte">
          <textarea
            ref={zoneTexte}
            id="f-texte"
            rows={4}
            maxLength={1500}
            placeholder={trouverSorte(saisie.sorte).question}
            value={saisie.texte}
            onChange={(e) => modifier({ texte: e.target.value })}
          />
          <p className="faute" id="faute" role="alert" hidden={!tropCourt}>
            Écris au moins une phrase, sinon on ne pourra pas vérifier.
          </p>
        </Ligne>

        <div id="glitch-plus" hidden={saisie.sorte !== "glitch"}>
          <Ligne id="etapes" titre="Comment le refaire">
            <textarea
              id="f-etapes"
              rows={4}
              maxLength={1500}
              placeholder={"1. Va dans l'eau\n2. Vise le fond\n3. Appuie sur Ctrl"}
              value={saisie.etapes}
              onChange={(e) => modifier({ etapes: e.target.value })}
            />
          </Ligne>
          <Ligne id="ou" titre="Ça marche où ?">
            <select id="f-ou" value={saisie.ou} onChange={(e) => modifier({ ou: e.target.value })}>
              {OU_CA_MARCHE.map((ou) => (
                <option key={ou}>{ou}</option>
              ))}
            </select>
          </Ligne>
        </div>

        <div className="deux">
          <Ligne id="version" titre="Version du jeu">
            <input
              id="f-version"
              maxLength={40}
              value={saisie.version}
              onChange={(e) => modifier({ version: e.target.value })}
            />
          </Ligne>
          <Ligne id="pseudo" titre="Ton pseudo, si tu veux être crédité">
            <input
              id="f-pseudo"
              maxLength={40}
              autoComplete="off"
              value={saisie.pseudo}
              onChange={(e) => modifier({ pseudo: e.target.value })}
            />
          </Ligne>
        </div>

        <div className="envoi">
          <button className="gros" type="submit">
            {contact.formulaire || contact.mail ? "Envoyer" : "Copier le message"}
          </button>
          <p id="retour" role="status">
            {retour}
          </p>
        </div>
      </form>

      <aside>
        <NunureQuiDort />
        <h2>Ton message</h2>
        <pre id="apercu">{message}</pre>
        {contact.discord && (
          <p>
            <a className="gros pale" href={contact.discord}>
              Venir sur notre Discord
            </a>
          </p>
        )}
        <p className="petit">
          Une capture aide beaucoup : garde-la, on te la demandera si besoin. N'écris rien de personnel, on
          n'en a pas besoin.
        </p>
      </aside>

      <Bloc id="suite" titre="Ce qui se passe ensuite">
        <ul className="faits">
          <li>On vérifie en jeu avant de changer une fiche.</li>
          <li>Si c'est bon, on corrige et on ajoute ton pseudo.</li>
          <li>Si on n'arrive pas à le refaire, on le note « à vérifier ».</li>
          <li>Les glitchs qui font planter un serveur ou abîment une sauvegarde ne sont pas publiés.</li>
        </ul>
      </Bloc>
      <Bloc id="studio" titre="Un bug qui gâche ta partie ?" genre="alerte">
        <p>
          Nous ne sommes pas le studio, on ne peut pas le corriger. Préviens directement l'équipe du jeu sur{" "}
          <a href="https://discord.gg/VoyagersofNera">le Discord officiel</a>.
        </p>
      </Bloc>
    </Page>
  );
}
