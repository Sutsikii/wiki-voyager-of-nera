import type { DonneesPlongee } from "./types";

/** Ce que récolte chaque couteau de plongée. */
export const plongee: DonneesPlongee = {
  couteaux: [
    { nom: "Couteau de plongée en pierre", recolte: ["Algues", "Lumilithe", "Palourdes", "Océode"] },
    { nom: "Couteau de plongée en effilithe", recolte: ["Varech à bulbe", "Rafalite"] },
    { nom: "Couteau de plongée en aquamétal", recolte: ["Sac-à-bulles", "Terraline"] },
    { nom: "Couteau de plongée en ambrite", recolte: ["Tout le reste"] },
  ],
};
