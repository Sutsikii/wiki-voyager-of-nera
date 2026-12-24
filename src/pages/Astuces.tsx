import { useEffect, useState } from "react";
import { Bloc } from "../components/Bloc";
import { Filtres } from "../components/Choix";
import { Glitch } from "../components/Glitch";
import { Page } from "../components/Page";
import { astuces } from "../data/astuces";
import { glitchs } from "../data/glitchs";
import { majuscule } from "../lib/texte";
import { amenerA } from "../navigation/adresse";

const TOUT = "Tout";
const CATEGORIES = [TOUT, ...new Set(astuces.map((a) => a.categorie))];

/** Avec `glitch`, la page s'ouvre directement sur ce glitch. */
export function Astuces({ glitch }: { glitch?: string }) {
  const [categorie, setCategorie] = useState(TOUT);

  useEffect(() => {
    if (!glitch) return;
    // Après App, qui remonte en haut de la page.
    const attente = setTimeout(() => amenerA(`glitch-${glitch}`, "center"), 30);
    return () => clearTimeout(attente);
  }, [glitch]);

  return (
    <Page
      rubrique="astuces"
      titre="Trucs, astuces et bêtises"
      intro="Ce que le jeu ne dit pas toujours, et de quoi rigoler à plusieurs."
      icone="ile:astuces"
    >
      <Bloc id="labo" titre="Le labo : nos glitchs" genre="futur">
        <p>
          Trouvés en jouant entre nous. Un patch peut les retirer du jour au lendemain, alors profites-en.
        </p>
        <div className="glitchs">
          {glitchs.map((g) => (
            <Glitch key={g.id} glitch={g} />
          ))}
        </div>
        <p className="petit">
          Règle de la maison : rien qui fait planter un serveur ou abîme la sauvegarde de quelqu'un.
        </p>
      </Bloc>
      <h2>Les astuces</h2>
      <Filtres
        id="cat"
        options={CATEGORIES.map((nom) => ({ valeur: nom, nom }))}
        choisi={categorie}
        surChoix={setCategorie}
      />
      <div className="masonry">
        {astuces.map((astuce) => (
          <article
            key={astuce.titre}
            className="astuce"
            hidden={categorie !== TOUT && categorie !== astuce.categorie}
          >
            <small>{astuce.categorie}</small>
            <h3>{astuce.titre}</h3>
            <p>{astuce.texte}</p>
            <small className="src">{majuscule(astuce.source)}</small>
          </article>
        ))}
      </div>
    </Page>
  );
}
