/**
 * Les fiches dont on connaît l'endroit sur la carte interactive.
 * On n'en met que si la fiche ou les fichiers du jeu le disent : mieux vaut aucun bouton qu'un mauvais coin.
 */
export interface Lieu {
  /** Le texte du bouton. */
  texte: string;
  /** Catégories à montrer, voir generated/points.json. */
  categories: string[];
  /** Le nom exact d'un point : la carte s'ouvre dessus. */
  point?: string;
  /** Le début du nom des seuls points à garder. */
  debut?: string;
  /** Un biome à cadrer. */
  biome?: string;
}

const BON_COIN = "Voir le bon coin sur la carte";
const EPREUVES: Lieu = { texte: "Voir les grandes épreuves sur la carte", categories: ["epreuve"] };
const ANTRE: Lieu = {
  texte: "Voir l'Antre du sanglier sur la carte",
  categories: ["zone"],
  point: "Antre du sanglier",
};

/** Par nom anglais. */
export const lieuxDesRessources: Record<string, Lieu> = {
  Sharpstone: { texte: BON_COIN, categories: ["coin"], point: "Effilithe, île du Croissant" },
  "Amberite Ore": { texte: BON_COIN, categories: ["coin"], point: "Ambrite, l'Arbre-cœur" },
  "Elderwood Log": { texte: BON_COIN, categories: ["coin"], point: "Bois ancestral, Antre du sanglier" },
  Coralwood: { texte: BON_COIN, categories: ["coin"], point: "Bois-de-corail, Plateau de corail" },
  Clay: {
    texte: "Voir le Plateau de corail sur la carte",
    categories: ["zone"],
    point: "Plateau de corail",
  },
  "Tough Hide": ANTRE,
  "Ancient Fragment": EPREUVES,
  "Construct's Gift": EPREUVES,
  "Deepling Ichor": {
    texte: "Voir les Éminences sur la carte",
    categories: ["danger"],
    debut: "Éminence des Abysses",
  },
};

/** Par id. */
export const lieuxDesCreatures: Record<string, Lieu> = {
  "sanglier-geant": ANTRE,
  chasseur: {
    texte: "Voir l'Autel des chasseurs sur la carte",
    categories: ["danger"],
    point: "Autel des chasseurs",
  },
  rua: { texte: "Voir où elle passe sur la carte", categories: ["danger"], debut: "Passage de Rua" },
  "kraken-des-abysses": {
    texte: "Voir les Abysses sur la carte",
    categories: ["danger"],
    debut: "Les Abysses",
  },
};
