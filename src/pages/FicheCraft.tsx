import { useEffect, useRef, useState } from "react";
import { Bloc } from "../components/Bloc";
import { ComparaisonsDe } from "../components/Comparaison";
import { Infos } from "../components/Infos";
import { LigneIngredient } from "../components/LigneIngredient";
import { Modele } from "../components/Modele";
import { Page } from "../components/Page";
import { Pastille } from "../components/Pastille";
import { PuceObjet } from "../components/Puces";
import { stations } from "../data/stations";
import type { Recette } from "../data/types";
import { utilisationsDe } from "../lib/catalogue";
import { ingredientsPour, seFabrique, totalARamasser } from "../lib/fabrication";
import { maListe } from "../lib/magasins";
import { majuscule } from "../lib/texte";
import { origineDuNom } from "../lib/origineDuNom";

const QUANTITE_MAX = 999;
const FIBRE = "Plant Fiber";
/** Au Métier à tisser, la ficelle demande trois fois moins de fibres. */
const ECONOMIE_DU_METIER = 3;

function BoutonAjouter({ en, quantite }: { en: string; quantite: number }) {
  const [ajoute, setAjoute] = useState(false);
  const attente = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(attente.current), []);

  const ajouter = () => {
    maListe.ecrire((liste) => ({ ...liste, [en]: (liste[en] ?? 0) + quantite }));
    setAjoute(true);
    clearTimeout(attente.current);
    attente.current = window.setTimeout(() => setAjoute(false), 1200);
  };
  return (
    <button className="gros" id="ajout" onClick={ajouter}>
      {ajoute ? "Ajouté" : "Ajouter à ma liste"}
    </button>
  );
}

function Fabrication({ recette }: { recette: Recette }) {
  const pas = recette.quantite;
  const [voulu, setVoulu] = useState(pas);
  const ingredients = ingredientsPour(recette.en, voulu);
  const enPlusieursFois = recette.ingredients.some(([, en]) => seFabrique(en));
  const total = totalARamasser(ingredients);
  const fibres = recette.id === "glider" && total.find(([en]) => en === FIBRE)?.[1];

  return (
    <>
      <div className="quantite">
        <span>J'en veux</span>
        <button id="moins" aria-label="Moins" onClick={() => setVoulu(Math.max(pas, voulu - pas))}>
          −
        </button>
        <output id="nb">{voulu}</output>
        <button id="plus" aria-label="Plus" onClick={() => setVoulu(Math.min(QUANTITE_MAX, voulu + pas))}>
          +
        </button>
        <BoutonAjouter en={recette.en} quantite={voulu} />
      </div>
      <Bloc id="i" titre="Ingrédients">
        <ul className="ingr" id="ing">
          {ingredients.map(([quantite, en]) => (
            <LigneIngredient key={en} en={en} quantite={quantite}>
              {seFabrique(en) && <small className="fab">se fabrique</small>}
            </LigneIngredient>
          ))}
        </ul>
      </Bloc>
      {enPlusieursFois && (
        <section className="bloc total" id="tot">
          <h2>À ramasser en tout</h2>
          <ul className="ingr">
            {total.map(([en, quantite]) => (
              <LigneIngredient key={en} en={en} quantite={quantite} />
            ))}
          </ul>
          {fibres && (
            <p className="petit">
              Seulement {fibres / ECONOMIE_DU_METIER} fibres si tu fais ta ficelle au Métier à tisser.
            </p>
          )}
        </section>
      )}
    </>
  );
}

export function FicheCraft({ recette }: { recette: Recette }) {
  const { en, fr, niveau, effet, deblocage, temps, quantite, astuce, type } = recette;
  const station = stations[recette.station];
  const utilisations = utilisationsDe(en);

  return (
    <Page
      rubrique="crafts"
      titre={
        fr ? (
          <>
            {fr} <i className="en">{en}</i>
          </>
        ) : (
          en
        )
      }
      intro={`${station}${niveau ? `, niveau ${niveau}` : ""}${effet ? `. ${effet}` : ""}.`}
      fil={[
        { nom: "Crafts", lien: "#crafts" },
        { nom: type, lien: "#crafts" },
      ]}
      disposition="fiche"
    >
      <div className="gauche">
        <Modele cle={`objet:${en}`} />
        <Infos
          lignes={[
            ["Nom français", origineDuNom(recette)],
            ["Station", station],
            ["Niveau", niveau],
            ["Déblocage", deblocage],
            ["Temps", temps && majuscule(temps)],
            ["Tu en obtiens", quantite > 1 && quantite],
          ]}
        />
      </div>
      <div className="droite">
        <Pastille statut="jeu" />
        <Fabrication recette={recette} />
        {astuce && (
          <Bloc id="truc" titre="Notre astuce" genre="conseil">
            <p>{astuce}</p>
          </Bloc>
        )}
        {utilisations.length > 0 && (
          <Bloc id="u" titre="Sert à fabriquer">
            <div className="puces">
              {utilisations.map((x) => (
                <PuceObjet key={x.en} en={x.en} />
              ))}
            </div>
          </Bloc>
        )}
      </div>
      <ComparaisonsDe en={en} />
    </Page>
  );
}
