/**
 * La forme de toutes les données du guide.
 *
 * Les objets sont reliés entre eux par leur nom anglais (`en`) : c'est lui qu'on trouve
 * dans les ingrédients, les butins et les comparaisons. Les tests vérifient que chaque lien mène à une fiche.
 */

/** D'où vient le nom français : lu dans le jeu, déduit de ses textes, ou traduit par nous. */
export type StatutNom = "officiel" | "deduit" | "maison";

/** Date au format AAAA-MM-JJ. */
export type DateIso = string;

/** Quantité, puis nom anglais de l'objet. */
export type Ingredient = [quantite: number, en: string];

export type Biome = "Étreinte" | "Canyon de corail" | "Grand-Bois" | "Abysses";

/** Le niveau de confiance affiché sous forme de pastille. */
export type Fiabilite = "officiel" | "guide" | "verifier" | "jeu" | "releve";

export interface Recette {
  /** Sert à l'adresse de la page : #craft-<id>. */
  id: string;
  en: string;
  fr: string | null;
  statutNom: StatutNom;
  /** Nom anglais de la station, voir stations.ts. */
  station: string;
  ingredients: Ingredient[];
  /** Nombre d'objets obtenus par fabrication. */
  quantite: number;
  temps: string | null;
  niveau: number | null;
  /** Rayon de la page Crafts. */
  type: string;
  /** Nom français d'une ancienne version du jeu, gardé pour la recherche. */
  ancienNom?: string;
  /** Notre astuce, affichée sur la fiche. */
  astuce?: string;
  effet?: string;
  /** Façon de débloquer la recette, quand ce n'est pas un niveau. */
  deblocage?: string;
}

export interface Ressource {
  id: string;
  en: string;
  /** Sert aussi à l'adresse de la page : #ressource-<nom sans accents>. */
  fr: string;
  statutNom: StatutNom;
  biomes: Biome[];
  /** Où et comment la trouver, sans point final. */
  provenance: string;
  ancienNom?: string;
  alias?: string[];
  note?: string;
  /** Quantités et chances lues dans les fichiers du jeu (version 0.16.16.52366), sans point final. */
  recolte?: string;
  /** D'où vient la provenance, quand ce n'est pas le relevé de décembre 2025. */
  statut?: Fiabilite;
}

export interface Plat {
  id: string;
  en: string;
  fr: string;
  /** 0 : aliment cru. Vide : philtre ou bouillon, qui a alors un `effet`. */
  palier: number | null;
  ingredients: Ingredient[];
  cuissons: string[];
  sante: number;
  endurance: number;
  oxygene: number;
  effet: string | null;
  statutNom: StatutNom;
  ancienNom?: string;
}

export type Rang = "legende" | "boss" | "elite" | "rare";

/** Texte affiché, nom anglais s'il a une fiche, `true` si on n'en est pas sûr, puis la quantité et la chance. */
export type Butin = [texte: string, en: string | null, incertain: boolean, precision?: string];

export interface Creature {
  /** Sert à l'adresse de la page : #creature-<id>. */
  id: string;
  nom: string;
  en: string | null;
  famille: string;
  biomes: Biome[];
  milieu: string;
  comportement: string | null;
  variantes: [nom: string, texte: string][];
  butin: Butin[];
  /** Comment lire le butin, s'il vient des fichiers du jeu. Ou pourquoi il n'y en a pas. */
  noteButin?: string;
  conseil: string | null;
  statut: Fiabilite;
  rang: Rang | null;
  alias: string[];
  /** Date d'arrivée dans le jeu. */
  arrivee: DateIso | null;
  noteAnglais?: string;
}

export interface Astuce {
  categorie: string;
  titre: string;
  texte: string;
  source: string;
}

/** Position dans le schéma 2D : x, y, angle. */
export type Position = [x: number, y: number, angle: number];

export interface Glitch {
  /** Sert à l'adresse #glitch-<id> et au choix du film 3D. */
  id: string;
  titre: string;
  texte: string;
  /** Noms anglais des objets nécessaires. */
  besoin: string[];
  etapes: { titre: string; texte: string; touches: string[] }[];
  positions: Position[];
  note: string;
  multi?: string;
  /** Résultats différents selon la profondeur. */
  paliers?: { nom: string; texte: string; y: number; fin: Position }[];
  /** Le schéma montre une cible et une flèche. */
  cible?: boolean;
}

export interface Famille {
  /** Sert à l'adresse de la page : #comparer-<id>. */
  id: string;
  titre: string;
  texte: string;
  colonnes: string[];
  /** Nom anglais de l'objet, puis une valeur par colonne. */
  lignes: string[][];
  groupe: string;
}

/** Une info courte, avec la note de mise à jour qui la confirme. */
export interface Fait {
  texte: string;
  date?: DateIso | null;
  statut?: string;
}

export interface VoieElementaire {
  nom: "Terre" | "Feu" | "Eau" | "Vent";
  axes: string;
  mecanique: string;
  effet: string;
  date: DateIso;
  note?: string;
}

/** Une compétence spirituelle. Son nom français est celui du jeu. */
export interface Competence {
  /** Sert à l'icône : competence:<id>. */
  id: string;
  nom: string;
  en: string;
  effet: string;
  /** Ce que la Puissance augmente. */
  puissance?: string;
  /** Coût en mana. Vide pour les Esprits ancestraux, qui n'en demandent pas. */
  mana?: number;
  /** En secondes. */
  recharge: number;
  /** Le biome de l'esprit qui l'apprend. */
  biome: Biome;
  /** Donnée par l'Esprit ancestral du biome. */
  ancestrale?: boolean;
}

export interface DonneesEsprits {
  voies: VoieElementaire[];
  mana: Fait[];
  competences: Competence[];
  progression: Fait[];
}

export interface DonneesBase {
  ancres: Fait;
  ancreAmelioration: Fait;
  sanctuaire: { palier: number; nom: string; effet: string }[];
  combustible: { nom: string; duree: string }[];
}

export interface DonneesPlongee {
  couteaux: { nom: string; recolte: string[] }[];
}

export type GenrePatch = "grosse" | "equilibrage" | "correctif";

export interface PatchNote {
  date: DateIso;
  version: string;
  genre: GenrePatch;
  titre: string;
  resume?: string;
  points: string[];
  ajustements?: [quoi: string, avant: string, maintenant: string][];
  conseil?: string;
}

export interface Annonce {
  titre: string;
  texte: string;
  source: string;
  /** 1 : peu probable, 2 : possible, 3 : crédible. */
  credibilite?: 1 | 2 | 3;
}

export interface BlocSuite {
  titre: string;
  intro: string;
  annonces: Annonce[];
}

export interface SuiteDuJeu {
  officiel: BlocSuite;
  reflexion: BlocSuite;
  rumeur: BlocSuite;
  perime: { titre: string; annonces: { titre: string; texte: string }[] };
}

/** Un point de la carte interactive (src/data/generated/points.json). */
export interface PointCarte {
  /** Identifiant de la catégorie. */
  c: string;
  /** Titre. */
  t: string;
  /** Biome. */
  b?: string;
  x: number;
  y: number;
  /** Détail. */
  d?: string;
  /** Page liée, ou « objet:<nom anglais> ». */
  h?: string;
  /** Rayon, quand la position est approximative. */
  r?: number;
  /** 1 : position donnée par des joueurs. */
  j?: number;
}
