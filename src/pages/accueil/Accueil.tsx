import { Icone } from "../../components/Icone";
import { nouveautes } from "../../data/nouveautes";
import { groupesDeRubriques } from "../../data/rubriques";
import { dateEnFrancais } from "../../lib/texte";
import { Hero } from "./Hero";
import { Reprise } from "./Reprise";

export function Accueil({ visible }: { visible: boolean }) {
  return (
    <div id="accueil">
      <Hero visible={visible} />
      <div className="in page">
        <section className="bloc nu">
          <h2>Reprends où tu en étais</h2>
          <Reprise />
        </section>
        <section className="bloc nu">
          <h2>Tout le guide</h2>
          <div id="rubriques">
            {groupesDeRubriques.map(({ titre, rubriques }) => (
              <div key={titre}>
                <h2>{titre}</h2>
                {rubriques.map(({ id, nom }) => (
                  <a key={id} href={`#${id}`}>
                    <Icone cle={`ile:${id}`} taille="moyenne" />
                    <b>{nom}</b>
                  </a>
                ))}
              </div>
            ))}
          </div>
        </section>
        <section className="bloc nu">
          <div className="titre-lien">
            <h2>Quoi de neuf dans le jeu</h2>
            <a className="gros pale" href="#patchs">
              Tous les patch notes
            </a>
          </div>
          <div className="trois">
            {nouveautes.map(({ lien, icone, date, titre, texte }) => (
              <a key={titre} className="neuf" href={lien}>
                <Icone cle={icone} taille="moyenne" />
                <small>{dateEnFrancais(date)}</small>
                <b>{titre}</b>
                <span>{texte}</span>
              </a>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
