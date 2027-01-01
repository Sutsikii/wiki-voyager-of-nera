import type { Biome } from "./types";

/** Quantité, puis nom anglais. Un objet sans fiche dans le guide a son nom français en troisième. */
export type ObjetDeCoffre = [quantite: number, en: string, sansFiche?: string];

export interface Coffre {
  /** Sert d'ancre dans la page. */
  id: string;
  nom: string;
  texte: string;
  contenu: {
    biome: Biome;
    /** Toujours dedans. */
    garanti?: ObjetDeCoffre[];
    /** La liste où le jeu pioche. */
    objets: ObjetDeCoffre[];
    /** Dans la liste du coffre, mais sans chance écrite : à confirmer en jeu. */
    peutEtre?: ObjetDeCoffre[];
  }[];
  /** Le début du nom de ces coffres sur la carte interactive, et leur catégorie. */
  carte?: { debut: string; categorie: string; texte?: string };
}

const REFLET: ObjetDeCoffre = [1, "Vestige Recipe", "Recette d'un Reflet"];
const DON: ObjetDeCoffre = [1, "Construct's Gift"];

const MAGIQUE: Record<"etreinte" | "canyon" | "grandBois", ObjetDeCoffre[]> = {
  etreinte: [
    [1, "Mana Crystal"],
    [1, "Faded Attuning Shard", "Éclat d'harmonisation terni"],
    [10, "Raw Mana"],
    [1, "Basic Surfacing Glyph"],
    [10, "Glowstone Arrow"],
    [1, "Powerstone"],
    [1, "Ancient Fragment"],
    [1, "Mana Hand Torch"],
  ],
  canyon: [
    [1, "Mana Crystal"],
    [1, "Attuning Shard"],
    [1, "Improved Surfacing Glyph"],
    [10, "Shockstone Arrow"],
    [1, "Powerstone"],
    [1, "Ancient Fragment"],
    [1, "Basic Mana Potion"],
    [1, "Mana Hand Torch"],
  ],
  grandBois: [
    [2, "Mana Crystal"],
    [1, "Attuning Crystal"],
    [1, "Improved Surfacing Glyph"],
    [10, "Poison Arrow"],
    [1, "Powerstone"],
    [1, "Ancient Fragment"],
    [1, "Improved Mana Potion"],
    [1, "Mana Hand Torch"],
  ],
};

/** Le contenu des coffres, lu dans les fichiers du jeu (version 0.16.16.52366). */
export const coffres: Coffre[] = [
  {
    id: "commun",
    nom: "Coffre commun",
    texte: "Quatre tirages. De quoi te soigner et continuer.",
    carte: { debut: "Coffre commun", categorie: "commun" },
    contenu: [
      {
        biome: "Étreinte",
        objets: [
          [10, "Raw Mana"],
          [1, "Plant Fiber Bandage"],
        ],
        peutEtre: [
          [1, "Mana Salve"],
          [10, "Stone Arrow"],
          [1, "Basic Patch Kit"],
          [5, "Stone Shot"],
          [1, "Glowstone Hand Torch"],
          [5, "Stone"],
          [5, "Resin"],
          [5, "Wood"],
          [4, "Twine"],
          [1, "Charcoal"],
        ],
      },
      {
        biome: "Canyon de corail",
        objets: [
          [10, "Raw Mana"],
          [2, "Cloth Bandage"],
        ],
        peutEtre: [
          [1, "Mana Salve"],
          [10, "Tidemetal Arrow"],
          [10, "Shockstone Arrow"],
          [1, "Basic Patch Kit"],
          [5, "Flame Shot"],
          [5, "Clay"],
          [5, "Resin"],
          [4, "Coralwood"],
          [4, "Rope"],
          [5, "Cloth"],
        ],
      },
      {
        biome: "Grand-Bois",
        objets: [
          [10, "Raw Mana"],
          [1, "Basic Healing Potion"],
        ],
        peutEtre: [
          [1, "Basic Mana Potion"],
          [10, "Amberite Arrow"],
          [1, "Improved Patch Kit"],
          [5, "Flame Shot"],
          [10, "Basic Poison Antidote"],
          [5, "Glowflies"],
          [5, "Resin"],
          [5, "Elderwood Log"],
          [4, "Silk"],
        ],
      },
    ],
  },
  {
    id: "rare",
    nom: "Coffre rare",
    texte: "Quatre tirages. Les deux ou trois premiers objets de la liste sortent plus souvent.",
    carte: { debut: "Coffre rare", categorie: "coffre" },
    contenu: [
      {
        biome: "Étreinte",
        objets: [
          [2, "Bone Nails"],
          [1, "Improved Patch Kit"],
          [1, "Bubble Salve"],
          [4, "Sharpstone"],
          [1, "Mana Crystal"],
          [1, "Tide Crystal"],
          [1, "Charcoal"],
        ],
        peutEtre: [REFLET],
      },
      {
        biome: "Canyon de corail",
        objets: [
          [2, "Rough Leather"],
          [1, "Bubble Salve"],
          [1, "Improved Patch Kit"],
          [4, "Tidemetal Ore"],
          [1, "Mana Crystal"],
          [1, "Wind Crystal"],
          [1, "Blaze Coal"],
        ],
        peutEtre: [REFLET],
      },
      {
        biome: "Grand-Bois",
        objets: [
          [2, "Improved Leather"],
          [1, "Improved Patch Kit"],
          [1, "Bubble Potion"],
          [4, "Amberite Ingot"],
          [1, "Mana Crystal"],
          [1, "Earthen Crystal"],
          [1, "Mana Coal"],
        ],
        peutEtre: [REFLET],
      },
    ],
  },
  {
    id: "magique",
    nom: "Coffre magique",
    texte: "Quatre tirages. Le meilleur pour améliorer tes esprits et ton équipement.",
    carte: { debut: "Coffre magique", categorie: "coffre" },
    contenu: [
      { biome: "Étreinte", objets: MAGIQUE.etreinte, peutEtre: [REFLET] },
      { biome: "Canyon de corail", objets: MAGIQUE.canyon, peutEtre: [REFLET] },
      { biome: "Grand-Bois", objets: MAGIQUE.grandBois, peutEtre: [REFLET] },
    ],
  },
  {
    id: "golem",
    nom: "Coffre du golem",
    texte: "Au bout de l'épreuve de combat. Un Don du golem à chaque fois, plus trois tirages.",
    contenu: [
      { biome: "Étreinte", garanti: [DON], objets: MAGIQUE.etreinte, peutEtre: [REFLET] },
      { biome: "Canyon de corail", garanti: [DON], objets: MAGIQUE.canyon, peutEtre: [REFLET] },
      { biome: "Grand-Bois", garanti: [DON], objets: MAGIQUE.grandBois, peutEtre: [REFLET] },
    ],
  },
  {
    id: "grand-englouti",
    nom: "Grand coffre des ruines englouties",
    texte: "Un artefact de Précurseur à chaque fois, plus quatre tirages. C'est lui qui améliore ton Refuge.",
    contenu: [
      {
        biome: "Étreinte",
        garanti: [[1, "Tidal Artifact"]],
        objets: [
          [1, "Water Strand"],
          [1, "Tide Crystal"],
          [2, "Bubble Tonic"],
          [1, "Ancient Fragment"],
          [1, "Basic Healing Potion"],
        ],
        peutEtre: [REFLET],
      },
      {
        biome: "Canyon de corail",
        garanti: [[1, "Zephyr Artifact"]],
        objets: [
          [1, "Wind Strand"],
          [1, "Wind Crystal"],
          [2, "Bubble Salve"],
          [1, "Ancient Fragment"],
          [2, "Basic Healing Potion"],
        ],
        peutEtre: [REFLET],
      },
      {
        biome: "Grand-Bois",
        garanti: [[1, "Terran Artifact", "Artefact des landes"]],
        objets: [
          [1, "Earthen Strand"],
          [1, "Earthen Crystal"],
          [2, "Bubble Potion"],
          [2, "Ancient Fragment"],
          [2, "Improved Healing Potion"],
        ],
        peutEtre: [REFLET],
      },
    ],
  },
  {
    id: "moyen-englouti",
    nom: "Coffre moyen des ruines englouties",
    texte: "Quatre tirages, avec les mêmes chances pour chaque objet.",
    carte: {
      debut: "Coffre de ruine engloutie",
      categorie: "coffre",
      texte: "Voir tous les coffres engloutis",
    },
    contenu: [
      {
        biome: "Étreinte",
        objets: [
          [10, "Raw Mana"],
          [4, "Glowstone"],
          [2, "Bubble Tonic"],
          [2, "Plant Fiber Bandage"],
          [4, "Sharpstone"],
        ],
      },
      {
        biome: "Canyon de corail",
        objets: [
          [20, "Raw Mana"],
          [4, "Glowstone"],
          [2, "Bubble Salve"],
          [2, "Cloth Bandage"],
          [4, "Tidemetal Ore"],
        ],
      },
      {
        biome: "Grand-Bois",
        objets: [
          [20, "Raw Mana"],
          [4, "Glowstone"],
          [2, "Bubble Potion"],
          [2, "Cloth Bandage"],
          [2, "Basic Mana Potion"],
          [4, "Amberite Ore"],
        ],
      },
    ],
  },
  {
    id: "petit-englouti",
    nom: "Petit coffre des ruines englouties",
    texte: "Quatre tirages. Le moins intéressant des trois.",
    contenu: [
      {
        biome: "Étreinte",
        objets: [
          [2, "Seaweed"],
          [2, "Luma Fruit"],
        ],
        peutEtre: [
          [5, "Glowstone"],
          [5, "Deepling Bones"],
          [2, "Volatile Gland"],
          [1, "Bubble Salve"],
          [1, "Plant Fiber Bandage"],
        ],
      },
      {
        biome: "Canyon de corail",
        objets: [
          [4, "Seaweed"],
          [4, "Luma Fruit"],
        ],
        peutEtre: [
          [5, "Glowstone"],
          [1, "Pearl"],
          [2, "Volatile Gland"],
          [4, "Wax Bulbs"],
          [4, "Clay"],
          [1, "Bubble Potion"],
          [2, "Rock Salt"],
        ],
      },
      {
        biome: "Grand-Bois",
        objets: [
          [2, "Seaweed"],
          [2, "Luma Fruit"],
          [4, "Bubblesac"],
          [5, "Deepling Bones"],
          [2, "Volatile Gland"],
          [4, "Rock Salt"],
          [1, "Bubble Potion"],
        ],
      },
    ],
  },
  {
    id: "nourriture",
    nom: "Coffre de nourriture",
    texte: "Deux plats et deux ingrédients, tirés au hasard. On n'en connaît que dans le Canyon de corail.",
    carte: { debut: "Coffre de nourriture", categorie: "commun" },
    contenu: [
      {
        biome: "Canyon de corail",
        objets: [
          [1, "Dawnberry Salad"],
          [1, "Refreshing Nectar"],
          [1, "Salted Deepling Steak"],
          [1, "Seafood Stew"],
          [1, "Seaweed Soup"],
          [1, "Steamed Fish Wrap"],
          [1, "Stuffed Sour Gourd"],
          [2, "Coconut"],
          [2, "Whitecap Mushroom"],
          [2, "Freshberry"],
          [2, "Seaweed"],
          [2, "Luma Fruit"],
          [2, "Fish Chunks"],
          [2, "Shellfish"],
        ],
      },
    ],
  },
];
