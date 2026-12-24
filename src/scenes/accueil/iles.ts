type Place = [x: number, y: number];

export interface Ile {
  /** Page ouverte. */
  page: string;
  nom: string;
  /** Rayon à terre, en unités du monde. Négatif : un simple point, sans rivage. */
  rayon: number;
  /** Largeur de l'image, et hauteur de son centre. */
  cadre: number;
  hauteur: number;
  /** Place à l'écran, de 0 à 1, en large puis en haut (téléphone). */
  large: Place;
  haut: Place;
  /** Distance de l'étiquette sous l'île, quand elle ne suit pas le rayon. */
  etiquette?: number;
}

/** L'ordre donne le numéro des images : public/img/carte/<heure>-<numéro>.webp. */
export const iles: Ile[] = [
  {
    page: "debuter",
    nom: "Première heure",
    rayon: 3,
    cadre: 9,
    hauteur: 0.9,
    large: [0.4, 0.3],
    haut: [0.27, 0.235],
  },
  {
    page: "base",
    nom: "Ta base",
    rayon: 3.1,
    cadre: 9,
    hauteur: 0.9,
    large: [0.61, 0.2],
    haut: [0.75, 0.22],
  },
  {
    page: "crafts",
    nom: "Crafts",
    rayon: 3,
    cadre: 9,
    hauteur: 0.9,
    large: [0.82, 0.25],
    haut: [0.27, 0.385],
  },
  {
    page: "ressources",
    nom: "Ressources",
    rayon: 3,
    cadre: 9,
    hauteur: 0.9,
    large: [0.915, 0.52],
    haut: [0.75, 0.37],
  },
  {
    page: "bateaux",
    nom: "Bateaux",
    rayon: 2.9,
    cadre: 9,
    hauteur: 0.9,
    large: [0.68, 0.475],
    haut: [0.27, 0.535],
  },
  {
    page: "esprits",
    nom: "Esprits",
    rayon: 2.9,
    cadre: 9,
    hauteur: 0.9,
    large: [0.47, 0.58],
    haut: [0.75, 0.52],
  },
  {
    page: "combat",
    nom: "Combat",
    rayon: 2.9,
    cadre: 9,
    hauteur: 0.9,
    large: [0.13, 0.6],
    haut: [0.27, 0.685],
  },
  {
    page: "biomes",
    nom: "Biomes",
    rayon: 3.1,
    cadre: 9,
    hauteur: 0.9,
    large: [0.3, 0.82],
    haut: [0.75, 0.67],
  },
  {
    page: "cuisine",
    nom: "Cuisine",
    rayon: 2.9,
    cadre: 9,
    hauteur: 0.9,
    large: [0.82, 0.715],
    haut: [0.27, 0.835],
  },
  {
    page: "plongee",
    nom: "Plongée",
    rayon: 1.7,
    cadre: 7,
    hauteur: 0.6,
    large: [0.49, 0.87],
    haut: [0.75, 0.82],
    etiquette: 2.4,
  },
  {
    page: "bestiaire",
    nom: "Bestiaire",
    rayon: 1.9,
    cadre: 10,
    hauteur: 0.85,
    large: [0.645, 0.815],
    haut: [0.5, 0.935],
  },
  {
    page: "astuces",
    nom: "Astuces",
    rayon: -0.6,
    cadre: 5.4,
    hauteur: 0.35,
    large: [0.07, 0.87],
    haut: [0.5, 0.3],
    etiquette: 1.5,
  },
];

/** Le tourbillon des Abysses entoure cette île. */
export const TOURBILLON = iles.findIndex((ile) => ile.page === "bestiaire");
/** Une bouteille qui flotte : le bateau peut passer dessus. */
export const BOUTEILLE = iles.findIndex((ile) => ile.page === "astuces");
/** Le rivage de cette île est un peu plus serré. */
export const COMBAT = iles.findIndex((ile) => ile.page === "combat");

/** Les sept luiseilles à attraper avec le bateau. */
export const LUISEILLES: { large: Place[]; haut: Place[] } = {
  large: [
    [0.24, 0.44],
    [0.5, 0.38],
    [0.715, 0.34],
    [0.795, 0.47],
    [0.58, 0.7],
    [0.4, 0.7],
    [0.17, 0.8],
  ],
  haut: [
    [0.5, 0.27],
    [0.08, 0.31],
    [0.92, 0.45],
    [0.5, 0.6],
    [0.07, 0.61],
    [0.93, 0.75],
    [0.5, 0.75],
  ],
};
