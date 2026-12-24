import type { DonneesBase } from "./types";

/** Refuge des esprits, paliers du sanctuaire et combustibles. */
export const base: DonneesBase = {
  ancres: {
    texte: "Tu peux poser 2 Refuges dès le début, puis 2 de plus à l'amélioration de fin de chaque biome.",
    date: "2026-03-30",
    statut: "officiel",
  },
  ancreAmelioration: {
    texte: "Pour améliorer le Refuge, il faut des artefacts de Précurseur.",
    date: "2026-06-25",
    statut: "officiel",
  },
  sanctuaire: [
    {
      palier: 1,
      nom: "Abri sobre",
      effet: "aucun ennemi n'apparaît dans le rayon du sanctuaire, et la corruption y disparaît lentement",
    },
    { palier: 2, nom: "Refuge tranquille", effet: "Régénération I après le repos" },
    {
      palier: 3,
      nom: "Gîte des esprits",
      effet: "Régénération II après le repos, et fabrication depuis les stockages",
    },
    { palier: 4, nom: "Sanctuaire vivant", effet: "aucun coût d'endurance dans le rayon du sanctuaire" },
    { palier: 5, nom: "Havre sacré", effet: "Régénération III après le repos" },
    { palier: 6, nom: "Bosquet florissant", effet: "aucun surencombrement dans le rayon du sanctuaire" },
    { palier: 7, nom: "Jardin de Néra", effet: "Régénération IV après le repos" },
  ],
  combustible: [
    { nom: "Bois", duree: "30 s" },
    { nom: "Charbon", duree: "1 min" },
    { nom: "Charbon pyrique", duree: "5 min" },
    { nom: "Charbon de mana", duree: "10 min" },
  ],
};
