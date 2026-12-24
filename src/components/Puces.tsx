import type { Creature } from "../data/types";
import { iconeCreature, lienVers, nomDe } from "../lib/catalogue";
import { Icone, IconeObjet } from "./Icone";

/** Un petit lien avec l'icône et le nom d'un objet. */
export function PuceObjet({ en, avant = "", apres = "" }: { en: string; avant?: string; apres?: string }) {
  return (
    <a href={lienVers(en)}>
      <IconeObjet en={en} />
      {avant + nomDe(en) + apres}
    </a>
  );
}

export function PuceCreature({ creature }: { creature: Creature }) {
  return (
    <a href={`#creature-${creature.id}`}>
      <Icone cle={iconeCreature(creature)} />
      {creature.nom}
    </a>
  );
}
