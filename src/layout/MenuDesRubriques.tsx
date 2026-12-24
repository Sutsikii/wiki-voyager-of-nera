import { Fragment } from "react";
import { Icone } from "../components/Icone";
import { groupesDeRubriques } from "../data/rubriques";

/** Le menu complet, à gauche sur grand écran et dans le tiroir sur téléphone. */
export function MenuDesRubriques({ rubrique }: { rubrique: string }) {
  return groupesDeRubriques.map(({ titre, rubriques }) => (
    <Fragment key={titre}>
      <h2>{titre}</h2>
      {rubriques.map(({ id, nom }) => (
        <a key={id} href={`#${id}`} aria-current={id === rubrique ? "page" : undefined}>
          <Icone cle={`ile:${id}`} />
          {nom}
        </a>
      ))}
    </Fragment>
  ));
}
