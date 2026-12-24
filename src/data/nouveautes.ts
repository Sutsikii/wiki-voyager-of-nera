import type { DateIso } from "./types";

/** Les trois cartes « Quoi de neuf dans le jeu » de l'accueil. */
export const nouveautes: { lien: string; icone: string; date: DateIso; titre: string; texte: string }[] = [
  {
    lien: "#creature-kraken-des-abysses",
    icone: "bete:kraken-des-abysses",
    date: "2026-12-03",
    titre: "Créatures et Krakens",
    texte: "Le Kraken et Rua débarquent, avec les figures en Vogueur et quatre modes de difficulté.",
  },
  {
    lien: "#ressource-effilithe",
    icone: "objet:Sharpstone",
    date: "2026-12-10",
    titre: "Plus d'effilithe",
    texte: "De nouveaux gisements dans l'Étreinte, et un Kraken moins envahissant.",
  },
  {
    lien: "#plongee",
    icone: "ile:plongee",
    date: "2026-06-25",
    titre: "Les Abysses",
    texte: "Ruines englouties, masques et couteaux de plongée, et de nouvelles créatures.",
  },
];
