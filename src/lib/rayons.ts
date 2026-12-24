import { recettes } from "../data/recettes";

const ORDRE = [
  "Outils",
  "Armes",
  "Boucliers",
  "Flèches",
  "Armure",
  "Accessoires",
  "Voyage",
  "Soins",
  "Potions",
  "Matériaux",
  "Graines",
  "Reflets",
  "Esprits",
  "Stations",
  "Bateau",
  "Rangement et utile",
  "Murs, sols et toits",
  "Meubles",
  "Lumières",
  "Décoration",
];

/** Les rayons des crafts, dans l'ordre où on les montre. */
export const rayons = [...new Set(recettes.map((r) => r.type))].sort(
  (a, b) => ORDRE.indexOf(a) - ORDRE.indexOf(b),
);
