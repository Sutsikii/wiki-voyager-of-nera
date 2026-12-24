import type { Creature, Rang } from "../data/types";
import { iconeCreature } from "../lib/catalogue";
import { useMagasin } from "../lib/magasin";
import { carnet } from "../lib/magasins";
import { Icone } from "./Icone";

export const NOMS_DES_RANGS: Record<Rang, string> = {
  legende: "Légendaire",
  boss: "Boss",
  elite: "Élite",
  rare: "Rare",
};

export function CarteCreature({ creature }: { creature: Creature }) {
  const [vues] = useMagasin(carnet);
  const { id, nom, rang, biomes } = creature;
  return (
    <a className={rang ? `cbete ${rang}` : "cbete"} href={`#creature-${id}`}>
      {vues[id] && <span className="vu">Vu</span>}
      {rang && <span className="rang">{NOMS_DES_RANGS[rang]}</span>}
      <Icone cle={iconeCreature(creature)} taille="moyenne" />
      <b>{nom}</b>
      <small>{biomes.length > 2 ? "Tous les biomes" : biomes.join(", ")}</small>
    </a>
  );
}
