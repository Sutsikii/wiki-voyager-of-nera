import { astuces } from "../../data/astuces";
import { creatures } from "../../data/creatures";
import { esprits } from "../../data/esprits";
import { familles } from "../../data/familles";
import points from "../../data/generated/points.json";
import { glitchs } from "../../data/glitchs";
import { patchs } from "../../data/patchs";
import { plats } from "../../data/plats";
import { recettes } from "../../data/recettes";
import { ressources } from "../../data/ressources";
import { rubriques } from "../../data/rubriques";
import { iconeCreature, lienVers, nomDe } from "../catalogue";

export interface Entree {
  titre: string;
  /** Affiché à droite du résultat : « Craft », « Créature »... */
  genre: string;
  lien: string;
  icone: string;
  /** Ce qu'on peut aussi taper pour la trouver. */
  texte: string;
  /** Le bloc de la page où descendre. */
  bloc?: string;
}

const enTexte = (...morceaux: (string | null | undefined)[]) => morceaux.filter(Boolean).join(" ");

const LIEUX_NOMMES = points.points.filter((p) => p.c === "zone" || p.c === "epreuve").map((p) => p.t);
const TEXTE_DE_LA_CARTE = enTexte(
  "carte map interactive points d'intérêt poi ruines monolithes marquages portes coffres esprits journaux eau douce",
  ...LIEUX_NOMMES,
);

/** Ce qu'on peut aussi taper pour trouver une page. */
const TEXTE_DES_PAGES: Record<string, string> = {
  tresor: TEXTE_DE_LA_CARTE,
  multijoueur: "multijoueur serveur dédié code invitation héberger hôte rejoindre",
  niveau: "xp level débloquer débloque progression arbre du savoir équipement",
};

/** Tout ce qui a une adresse, plus quelques lieux qu'on cherche par leur nom. */
export const entrees: Entree[] = [
  ...rubriques.map(({ id, nom }) => ({
    titre: nom,
    genre: "Page",
    lien: `#${id}`,
    icone: `ile:${id}`,
    texte: TEXTE_DES_PAGES[id] ?? "",
  })),
  ...patchs
    .filter((patch) => patch.genre === "grosse")
    .map((patch) => ({
      titre: patch.titre,
      genre: "Patch",
      lien: "#patchs",
      icone: "ile:patchs",
      texte: enTexte("patch note mise à jour", patch.date, patch.version),
    })),
  ...creatures.map((creature) => ({
    titre: creature.nom,
    genre: "Créature",
    lien: `#creature-${creature.id}`,
    icone: iconeCreature(creature),
    texte: enTexte(creature.en, creature.famille, ...creature.alias),
  })),
  ...recettes.map((recette) => ({
    titre: recette.fr || recette.en,
    genre: "Craft",
    lien: lienVers(recette.en),
    icone: `objet:${recette.en}`,
    texte: enTexte(recette.en, recette.type, recette.ancienNom, recette.effet),
  })),
  ...ressources.map((ressource) => ({
    titre: ressource.fr,
    genre: "Ressource",
    lien: lienVers(ressource.en),
    icone: `objet:${ressource.en}`,
    texte: enTexte(ressource.en, ressource.ancienNom, ...(ressource.alias ?? [])),
  })),
  ...plats
    .filter((plat) => plat.palier || plat.effet)
    .map((plat) => ({
      titre: plat.fr,
      genre: "Plat",
      lien: "#cuisine",
      icone: `objet:${plat.en}`,
      texte: enTexte(plat.en, plat.ancienNom),
    })),
  ...glitchs.map((glitch) => ({
    titre: glitch.titre,
    genre: "Glitch",
    lien: `#glitch-${glitch.id}`,
    icone: "objet:Basic Skimmer",
    texte: enTexte(
      "glitch bug",
      glitch.texte,
      ...glitch.etapes.flatMap(({ titre, texte, touches }) => [titre, texte, ...touches]),
    ),
  })),
  ...esprits.competences.map((competence) => ({
    titre: competence.nom,
    genre: "Compétence",
    lien: "#esprits",
    icone: `competence:${competence.id}`,
    texte: enTexte("capacité compétence spirituelle", competence.en, competence.effet),
    bloc: "s-competences",
  })),
  ...familles.map((famille) => ({
    titre: famille.titre,
    genre: "Comparer",
    lien: `#comparer-${famille.id}`,
    icone: `objet:${famille.lignes[0][0]}`,
    texte: enTexte("différence comparer versus", ...famille.lignes.flatMap(([en]) => [nomDe(en), en])),
  })),
  ...astuces.map((astuce) => ({
    titre: astuce.titre,
    genre: "Astuce",
    lien: "#astuces",
    icone: "ile:astuces",
    texte: astuce.texte,
  })),
  {
    titre: "Coffres",
    genre: "Page",
    lien: "#coffres",
    icone: "carte:coffre",
    texte: "contenu butin loot commun rare magique golem ruine engloutie nourriture chest",
  },
  {
    titre: "Refuge des esprits",
    genre: "Ta base",
    lien: "#base",
    icone: "objet:Spirit Anchor",
    texte: "ancre des esprits spirit anchor sanctuaire",
  },
  { titre: "Le Canyon de corail", genre: "Biomes", lien: "#biomes", icone: "ile:recif", texte: "récif reef" },
  { titre: "Le Grand-Bois", genre: "Biomes", lien: "#biomes", icone: "ile:grandbois", texte: "greatwood" },
  { titre: "L'Étreinte", genre: "Biomes", lien: "#biomes", icone: "ile:etreinte", texte: "embrace" },
  { titre: "Les Abysses", genre: "Biomes", lien: "#biomes", icone: "ile:abysses", texte: "deep" },
];

const TITRES_POPULAIRES = [
  "Planeur",
  "Kraken des Abysses",
  "Effilithe",
  "Refuge des esprits",
  "Plongée",
  "Cuisine",
];

/** Proposées tant que rien n'est tapé. */
export const entreesPopulaires = entrees
  .filter((entree) => TITRES_POPULAIRES.includes(entree.titre))
  .slice(0, 6);
