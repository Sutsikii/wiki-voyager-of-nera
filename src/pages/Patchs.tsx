import { useState } from "react";
import { Filtres } from "../components/Choix";
import { Page } from "../components/Page";
import { PageSuivante } from "../components/PageSuivante";
import { TexteAvecLiens } from "../components/TexteAvecLiens";
import { patchs, versionDuJeu } from "../data/patchs";
import { suite } from "../data/suite";
import type { BlocSuite, GenrePatch, PatchNote } from "../data/types";
import { mouvementReduit } from "../lib/preferences";
import { dateEnFrancais } from "../lib/texte";

const GENRES: Record<GenrePatch, string> = {
  grosse: "Grosse mise à jour",
  equilibrage: "Équilibrage",
  correctif: "Correctif",
};

const FILTRES: { valeur: GenrePatch | ""; nom: string }[] = [
  { valeur: "", nom: "Tout" },
  { valeur: "grosse", nom: "Grosses mises à jour" },
  { valeur: "equilibrage", nom: "Équilibrage" },
  { valeur: "correctif", nom: "Correctifs" },
];

const SOMMAIRE = [
  { bloc: "historique", nom: "Patch notes" },
  { bloc: "officiel", nom: "Officiel" },
  { bloc: "reflexion", nom: "En réflexion" },
  { bloc: "rumeur", nom: "Rumeurs" },
];

const DERNIERE_GROSSE = patchs.find((patch) => patch.genre === "grosse");

const CREDIBILITES = { 1: "Peu probable", 2: "Possible", 3: "Crédible" };

function allerAuBloc(bloc: string) {
  document.getElementById(`s-${bloc}`)?.scrollIntoView({ behavior: mouvementReduit ? "instant" : "smooth" });
}

function Patch({ patch, ouvert, cache }: { patch: PatchNote; ouvert: boolean; cache: boolean }) {
  return (
    <details className={`patch ${patch.genre}`} open={ouvert} hidden={cache}>
      <summary>
        <span className="genre">{GENRES[patch.genre]}</span>
        <span className="quand">
          {dateEnFrancais(patch.date)}
          {patch.version && <small>{patch.version}</small>}
        </span>
        <b>{patch.titre}</b>
      </summary>
      <div>
        {patch.resume && (
          <p>
            <TexteAvecLiens texte={patch.resume} />
          </p>
        )}
        {patch.points.length > 0 && (
          <ul>
            {patch.points.map((point) => (
              <li key={point}>
                <TexteAvecLiens texte={point} />
              </li>
            ))}
          </ul>
        )}
        {patch.ajustements && (
          <table>
            <caption>Ce qui a été ajusté</caption>
            <thead>
              <tr>
                <th scope="col">Quoi</th>
                <th scope="col">Avant</th>
                <th scope="col">Maintenant</th>
              </tr>
            </thead>
            <tbody>
              {patch.ajustements.map(([quoi, avant, maintenant]) => (
                <tr key={quoi}>
                  <th scope="row">{quoi}</th>
                  <td>{avant}</td>
                  <td>
                    <b>{maintenant}</b>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {patch.conseil && <p className="pour">{patch.conseil}</p>}
      </div>
    </details>
  );
}

function Suite({ genre, bloc }: { genre: "officiel" | "reflexion" | "rumeur"; bloc: BlocSuite }) {
  return (
    <section className={`suivant ${genre}`} id={`s-${genre}`}>
      <h2>{bloc.titre}</h2>
      <p>{bloc.intro}</p>
      <div className="annonces">
        {bloc.annonces.map(({ titre, texte, source, credibilite }) => (
          <article key={titre}>
            <h3>{titre}</h3>
            <p>{texte}</p>
            {credibilite && (
              <p className="cred" data-n={credibilite}>
                <i />
                <i />
                <i />
                {CREDIBILITES[credibilite]}
              </p>
            )}
            <small>{source}</small>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Patchs() {
  const [genre, setGenre] = useState<GenrePatch | "">("");
  return (
    <Page
      rubrique="patchs"
      titre="Ce qui change, et ce qui arrive"
      intro="Les mises à jour résumées pour les joueurs, puis la suite du jeu. L'officiel d'un côté, les rumeurs de l'autre."
      icone="ile:patchs"
    >
      <div className="version">
        <span>
          <small>Version actuelle</small>
          <b>{versionDuJeu.numero}</b>
          {dateEnFrancais(versionDuJeu.date)}
        </span>
        <nav aria-label="Dans cette page">
          {SOMMAIRE.map(({ bloc, nom }) => (
            <button key={bloc} onClick={() => allerAuBloc(bloc)}>
              {nom}
            </button>
          ))}
        </nav>
      </div>

      <section className="bloc" id="s-historique">
        <h2>Les patch notes</h2>
        <Filtres id="pg" options={FILTRES} choisi={genre} surChoix={setGenre} />
        <div className="frise">
          {patchs.map((patch, i) => (
            // Ouverts au départ : le dernier patch, et la dernière grosse mise à jour.
            <Patch
              key={patch.date}
              patch={patch}
              ouvert={i === 0 || patch === DERNIERE_GROSSE}
              cache={genre !== "" && genre !== patch.genre}
            />
          ))}
        </div>
        <p className="petit">
          Résumés d'après les{" "}
          <a href="https://steamcommunity.com/app/2686630/allnews/?l=french">notes officielles sur Steam</a>.
        </p>
      </section>

      <h2 className="apres">Et après ?</h2>
      <Suite genre="officiel" bloc={suite.officiel} />
      <Suite genre="reflexion" bloc={suite.reflexion} />
      <Suite genre="rumeur" bloc={suite.rumeur} />
      <section className="bloc perime">
        <h2>{suite.perime.titre}</h2>
        <ul>
          {suite.perime.annonces.map(({ titre, texte }) => (
            <li key={titre}>
              <s>{titre}</s> {texte}
            </li>
          ))}
        </ul>
      </section>
      <PageSuivante id="signaler" />
    </Page>
  );
}
