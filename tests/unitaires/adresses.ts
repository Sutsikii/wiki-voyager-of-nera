import { creatures } from "../../src/data/creatures";
import { familles } from "../../src/data/familles";
import { glitchs } from "../../src/data/glitchs";
import { recettes } from "../../src/data/recettes";
import { ressources } from "../../src/data/ressources";
import { rubriques } from "../../src/data/rubriques";
import { lienVers } from "../../src/lib/catalogue";

/** Toutes les adresses du site, sans le #. */
export const adresses = [
  ...rubriques.map(({ id }) => id),
  "comparer",
  "coffres",
  ...familles.map(({ id }) => `comparer-${id}`),
  ...glitchs.map(({ id }) => `glitch-${id}`),
  // Glitchs retirés : leurs liens déjà partagés mènent à la page des astuces.
  "glitch-torpille",
  "glitch-plongee-infinie",
  ...creatures.map(({ id }) => `creature-${id}`),
  ...recettes.map(({ id }) => `craft-${id}`),
  ...ressources.map(({ en }) => lienVers(en).slice(1)),
];
