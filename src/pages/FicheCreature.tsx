import { Fragment } from "react";
import { Bloc } from "../components/Bloc";
import { NOMS_DES_RANGS } from "../components/CarteCreature";
import { Icone } from "../components/Icone";
import { Infos } from "../components/Infos";
import { Modele } from "../components/Modele";
import { Page } from "../components/Page";
import { Pastille } from "../components/Pastille";
import { Photo } from "../components/Photo";
import { PuceObjet } from "../components/Puces";
import { VersCarte } from "../components/VersCarte";
import { creatures } from "../data/creatures";
import { lieuxDesCreatures } from "../data/lieux";
import type { Creature } from "../data/types";
import { iconeCreature } from "../lib/catalogue";
import { useMagasin } from "../lib/magasin";
import { carnet } from "../lib/magasins";
import { sansCle } from "../lib/objets";
import { dateEnFrancais, majuscule, normaliser } from "../lib/texte";

function BoutonCarnet({ id }: { id: string }) {
  const [vues, setVues] = useMagasin(carnet);
  const vue = Boolean(vues[id]);
  const basculer = () => setVues(vue ? sansCle(vues, id) : { ...vues, [id]: 1 });
  return (
    <button className="vu-b" id="vu" aria-pressed={vue} onClick={basculer}>
      {vue ? "Dans ton carnet" : "Je l'ai croisée"}
    </button>
  );
}

function Butin({ creature }: { creature: Creature }) {
  if (!creature.butin.length)
    return <p className="vide">{creature.noteButin ?? "Butin pas encore relevé."}</p>;
  return (
    <>
      <div className="puces">
        {creature.butin.map(([texte, en, incertain, precision]) =>
          en ? (
            <PuceObjet
              key={texte}
              en={en}
              apres={(incertain ? " ?" : "") + (precision ? ` (${precision})` : "")}
            />
          ) : (
            <span key={texte}>{texte}</span>
          ),
        )}
      </div>
      {creature.noteButin && (
        <>
          <p className="petit">{creature.noteButin}</p>
          <Pastille statut="jeu" />
        </>
      )}
    </>
  );
}

export function FicheCreature({ creature }: { creature: Creature }) {
  const { id, nom, en, famille, rang, biomes, milieu, arrivee, alias, noteAnglais } = creature;
  const lieu = lieuxDesCreatures[id];
  const rangNom = rang && NOMS_DES_RANGS[rang];
  // « Boss légendaire, légendaire » : on ne répète pas un rang déjà dans la famille.
  const ajouterRang = rangNom && !normaliser(famille).includes(normaliser(rangNom));
  const position = creatures.indexOf(creature);
  const precedente = creatures[(position - 1 + creatures.length) % creatures.length];
  const suivante = creatures[(position + 1) % creatures.length];

  return (
    <Page
      rubrique="bestiaire"
      titre={
        <>
          {nom}
          {en && en !== nom && (
            <>
              {" "}
              <i className="en">{en}</i>
            </>
          )}
        </>
      }
      intro={`${famille}${ajouterRang ? `, ${rangNom.toLowerCase()}` : ""}.`}
      fil={[{ nom: "Bestiaire", lien: "#bestiaire" }]}
      disposition="fiche"
    >
      <div className="gauche">
        <Modele cle={iconeCreature(creature)} />
        <Photo nom={id} />
        <BoutonCarnet id={id} />
        <Infos
          lignes={[
            [
              "Biomes",
              biomes.map((biome, i) => (
                <Fragment key={biome}>
                  {i > 0 && ", "}
                  <a href="#biomes">{biome}</a>
                </Fragment>
              )),
            ],
            ["Milieu", majuscule(milieu)],
            ["Arrivée", arrivee && dateEnFrancais(arrivee)],
            ["Anglais", noteAnglais && `${en}, ${noteAnglais}`],
            ["Autres noms", alias.join(", ")],
          ]}
        />
      </div>
      <div className="droite">
        <Pastille statut={creature.statut} />
        <Bloc id="c" titre="Comportement">
          {creature.comportement ? (
            <>
              <p>{creature.comportement}</p>
              {creature.variantes.length > 0 && (
                <ul className="faits">
                  {creature.variantes.map(([variante, texte]) => (
                    <li key={variante}>
                      <b>{variante}</b> : {texte}
                    </li>
                  ))}
                </ul>
              )}
            </>
          ) : (
            <p className="vide">Pas encore étudié. Si tu la croises, note ses attaques.</p>
          )}
          {lieu && <VersCarte lieu={lieu} />}
        </Bloc>
        <Bloc id="k" titre="Notre conseil" genre="conseil">
          {creature.conseil ? (
            <p>{creature.conseil}</p>
          ) : (
            <p className="vide">On cherche encore la meilleure façon de s'y prendre.</p>
          )}
        </Bloc>
        <Bloc id="b" titre="Ce qu'elle laisse">
          <Butin creature={creature} />
        </Bloc>
      </div>
      <nav className="voisins">
        <a href={`#creature-${precedente.id}`}>
          <Icone cle={iconeCreature(precedente)} />
          {precedente.nom}
        </a>
        <a href={`#creature-${suivante.id}`}>
          {suivante.nom}
          <Icone cle={iconeCreature(suivante)} />
        </a>
      </nav>
    </Page>
  );
}
