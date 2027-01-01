import type { ComponentType, ReactNode } from "react";
import { creatureDe } from "../lib/catalogue";
import { glitchs } from "../data/glitchs";
import { rubriques, trouverRubrique } from "../data/rubriques";
import { recettes } from "../data/recettes";
import { ressources } from "../data/ressources";
import { enAdresse } from "../lib/texte";
import { Astuces } from "../pages/Astuces";
import { Base } from "../pages/Base";
import { Bateaux } from "../pages/Bateaux";
import { Bestiaire } from "../pages/Bestiaire";
import { Biomes } from "../pages/Biomes";
import { CarteInteractive } from "../pages/carte-interactive";
import { Coffres } from "../pages/Coffres";
import { Combat } from "../pages/Combat";
import { Comparer } from "../pages/Comparer";
import { Crafts } from "../pages/Crafts";
import { Cuisine } from "../pages/Cuisine";
import { Esprits } from "../pages/Esprits";
import { FicheCraft } from "../pages/FicheCraft";
import { FicheCreature } from "../pages/FicheCreature";
import { FicheRessource } from "../pages/FicheRessource";
import { Multijoueur } from "../pages/Multijoueur";
import { Niveau } from "../pages/Niveau";
import { Patchs } from "../pages/Patchs";
import { Plongee } from "../pages/Plongee";
import { PremiereHeure } from "../pages/PremiereHeure";
import { Ressources } from "../pages/Ressources";
import { Signaler } from "../pages/Signaler";

export interface Route {
  /** Le titre de l'onglet du navigateur. */
  titre: string;
  /** La rubrique allumée dans le menu. */
  rubrique: string;
  contenu: ReactNode;
}

/** Les pages du menu : leur adresse et leur nom sont dans data/rubriques.ts. */
const pagesDuMenu: Record<string, ComponentType> = {
  debuter: PremiereHeure,
  niveau: Niveau,
  multijoueur: Multijoueur,
  base: Base,
  bateaux: Bateaux,
  crafts: Crafts,
  ressources: Ressources,
  cuisine: Cuisine,
  combat: Combat,
  esprits: Esprits,
  bestiaire: Bestiaire,
  biomes: Biomes,
  tresor: CarteInteractive,
  plongee: Plongee,
  astuces: Astuces,
  patchs: Patchs,
  signaler: Signaler,
};

/** Glitchs retirés du guide : leurs adresses déjà partagées mènent à la page des astuces. */
const GLITCHS_RETIRES = ["torpille", "plongee-infinie"];

/** Les fiches, dont l'adresse commence par un préfixe : #craft-glider, #creature-rua... */
const fiches: { prefixe: string; trouver: (id: string) => Route | null }[] = [
  {
    prefixe: "comparer-",
    trouver: (id) => ({ titre: "Comparer", rubrique: "crafts", contenu: <Comparer famille={id} /> }),
  },
  {
    prefixe: "glitch-",
    trouver: (id) => {
      const publie = glitchs.some((g) => g.id === id);
      if (!publie && !GLITCHS_RETIRES.includes(id)) return null;
      const contenu = <Astuces glitch={publie ? id : undefined} />;
      return { titre: trouverRubrique("astuces").nom, rubrique: "astuces", contenu };
    },
  },
  {
    prefixe: "creature-",
    trouver: (id) => {
      const creature = creatureDe.get(id);
      return creature
        ? { titre: creature.nom, rubrique: "bestiaire", contenu: <FicheCreature creature={creature} /> }
        : null;
    },
  },
  {
    prefixe: "craft-",
    trouver: (id) => {
      const recette = recettes.find((r) => r.id === id);
      return recette
        ? { titre: recette.fr || recette.en, rubrique: "crafts", contenu: <FicheCraft recette={recette} /> }
        : null;
    },
  },
  {
    prefixe: "ressource-",
    trouver: (id) => {
      const ressource = ressources.find((r) => enAdresse(r.fr) === id);
      return ressource
        ? { titre: ressource.fr, rubrique: "ressources", contenu: <FicheRessource ressource={ressource} /> }
        : null;
    },
  },
];

/** La page d'une adresse, ou `null` pour l'accueil. Une adresse inconnue mène aussi à l'accueil. */
export function trouverRoute(adresse: string): Route | null {
  const rubrique = rubriques.find((r) => r.id === adresse);
  if (rubrique) {
    const Contenu = pagesDuMenu[rubrique.id];
    return { titre: rubrique.nom, rubrique: rubrique.id, contenu: <Contenu /> };
  }
  if (adresse === "comparer") return { titre: "Comparer", rubrique: "crafts", contenu: <Comparer /> };
  if (adresse === "coffres") return { titre: "Coffres", rubrique: "tresor", contenu: <Coffres /> };
  const fiche = fiches.find(({ prefixe }) => adresse.startsWith(prefixe));
  return fiche?.trouver(adresse.slice(fiche.prefixe.length)) ?? null;
}
