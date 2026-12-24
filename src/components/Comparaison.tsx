import { Fragment, type ReactNode } from "react";
import { familles } from "../data/familles";
import { plats } from "../data/plats";
import { recettes } from "../data/recettes";
import { stations } from "../data/stations";
import type { Famille } from "../data/types";
import { lienVers, nomDe, recetteDe, ressourceDe } from "../lib/catalogue";
import { Bloc } from "./Bloc";
import { IconeObjet } from "./Icone";

function LienObjet({ en }: { en: string }) {
  return <a href={lienVers(en)}>{nomDe(en)}</a>;
}

/** Valeur « @vient » : où trouver l'objet, ou de quoi il est fait. */
function Provenance({ en }: { en: string }) {
  const ressource = ressourceDe.get(en);
  if (ressource) return ressource.provenance.split(/\. |, (?=[a-z])/)[0];
  const recette = recetteDe.get(en);
  if (!recette) return null;
  return (
    <>
      {recette.ingredients.map(([quantite, ingredient]) => (
        <Fragment key={ingredient}>
          {quantite} <LienObjet en={ingredient} />
          {", "}
        </Fragment>
      ))}
      {stations[recette.station]}
    </>
  );
}

const EXEMPLES_MAX = 3;

/** Valeur « @sert » : ce qu'on fabrique avec l'objet. */
function Utilite({ en }: { en: string }) {
  const demande = (x: { ingredients: [number, string][] }) => x.ingredients.some(([, nom]) => nom === en);
  const crafts = recettes.filter(demande);
  if (!crafts.length) return plats.some(demande) ? "Cuisine" : "Combustible";
  const reste = crafts.length - EXEMPLES_MAX;
  return (
    <>
      {crafts.slice(0, EXEMPLES_MAX).map((craft, i) => (
        <Fragment key={craft.en}>
          {i > 0 && ", "}
          <LienObjet en={craft.en} />
        </Fragment>
      ))}
      {reste > 0 && ` et ${reste} autres`}
    </>
  );
}

function valeurDe(en: string, valeur: string): ReactNode {
  if (valeur === "@vient") return <Provenance en={en} />;
  if (valeur === "@sert") return <Utilite en={en} />;
  if (valeur === "?") return <span className="petit">Pas relevée</span>;
  return valeur;
}

/** Le tableau d'une famille d'objets. La ligne `ici` est mise en avant. */
export function TableauComparatif({ famille, ici }: { famille: Famille; ici?: string }) {
  return (
    <div className="cmp">
      <table>
        <thead>
          <tr>
            <th scope="col">Objet</th>
            {famille.colonnes.map((colonne) => (
              <th key={colonne} scope="col">
                {colonne}
              </th>
            ))}
            <th scope="col">Niv.</th>
          </tr>
        </thead>
        <tbody>
          {famille.lignes.map(([en, ...valeurs]) => (
            <tr key={en} className={en === ici ? "ici" : undefined}>
              <th scope="row">
                <a href={lienVers(en)} aria-current={en === ici ? "true" : undefined}>
                  <IconeObjet en={en} />
                  <span>{nomDe(en)}</span>
                </a>
              </th>
              {valeurs.map((valeur, i) => (
                <td key={famille.colonnes[i]} data-c={famille.colonnes[i]}>
                  {valeurDe(en, valeur)}
                </td>
              ))}
              <td data-c="Niveau">{recetteDe.get(en)?.niveau}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** En bas d'une fiche : les tableaux où l'objet apparaît. */
export function ComparaisonsDe({ en }: { en: string }) {
  const concernees = familles.filter((famille) => famille.lignes.some(([nom]) => nom === en));
  if (!concernees.length) return null;
  return (
    <div className="large">
      {concernees.map((famille) => (
        <Bloc
          key={famille.id}
          id={`cmp-${famille.id}`}
          titre={
            concernees.length > 1
              ? `À ne pas confondre : ${famille.titre.toLowerCase()}`
              : "Quelle différence ?"
          }
        >
          <p>{famille.texte}</p>
          <TableauComparatif famille={famille} ici={en} />
          <p className="petit">
            <a href="#comparer">Voir toutes les comparaisons</a>
          </p>
        </Bloc>
      ))}
    </div>
  );
}
