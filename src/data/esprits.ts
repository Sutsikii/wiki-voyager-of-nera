import type { DonneesEsprits } from "./types";

/** Voies, mana et capacités des esprits. */
export const esprits: DonneesEsprits = {
  voies: [
    {
      nom: "Terre",
      axes: "défense, poids porté, récolte",
      mecanique: "Garde",
      effet:
        "s'accumule quand tu attaques ou bloques et te donne de la défense. Tu la perds si tu prends un coup sans bloquer.",
      date: "2025-12-15",
    },
    {
      nom: "Feu",
      axes: "dégâts, vol de vie, artisanat",
      mecanique: "Embrasement",
      effet: "chance de faire brûler l'ennemi pendant un moment.",
      date: "2025-12-15",
      note: "Le blog du 01/12/2026 dit « Embrasement ».",
    },
    {
      nom: "Eau",
      axes: "soin, mana, nage et oxygène",
      mecanique: "Ondulation",
      effet:
        "s'accumule quand tu attaques et avec l'esquive parfaite, puis déclenche Cascade, qui te rend du mana.",
      date: "2025-12-15",
    },
    {
      nom: "Vent",
      axes: "vitesse d'attaque, critiques, endurance, déplacement",
      mecanique: "Marque",
      effet: "la cible marquée prend plus de dégâts, d'où qu'ils viennent.",
      date: "2025-12-15",
    },
  ],
  mana: [
    {
      texte: "Chaque capacité d'esprit coûte du mana, sauf celles des Esprits ancestraux.",
      date: "2025-12-15",
      statut: "officiel",
    },
    {
      texte: "Le mana revient dans le rayon du Refuge et avec certaines capacités de la Voie de l'Eau.",
      date: "2025-12-15",
      statut: "officiel",
    },
    {
      texte:
        "Objets : Thé de mana au Feu de camp ; Philtre de mana et Potions de mana mineure et majeure à la Station d'alchimie.",
      date: "2025-12-15",
      statut: "officiel",
    },
    { texte: "Te reposer rend tout ton mana, même en journée.", date: "2026-03-30", statut: "officiel" },
  ],
  capacites: [
    {
      nom: "Abondance de Néra",
      effet:
        "ramasse tous les types de ressources autour de toi. Le rayon grandit avec ta Puissance, qui change aussi ce que tu peux récolter.",
      date: "2026-03-30",
    },
    {
      nom: "Feu Spirituel",
      effet: "enflamme les ennemis proches et augmente les dégâts de tes armes pendant 20 s.",
      date: "2025-12-15",
    },
    {
      nom: "Vent arrière",
      effet: "augmente tes critiques, ta vitesse de déplacement et ta vitesse d'attaque.",
      date: "2025-12-15",
    },
    {
      nom: "Torrent",
      effet: "une vague qui soigne tes alliés, blesse et repousse les ennemis.",
      date: "2025-12-15",
    },
    {
      nom: "Fléchette de feu",
      effet: "un projectile de feu. S'il touche un mur, il laisse une flamme qui réchauffe.",
      date: "2025-12-15",
    },
    {
      nom: "Souffle des esprits",
      effet: "une bulle qui recharge ton oxygène sous l'eau. Elle se débloque dans le Canyon de corail.",
      date: "2026-05-07",
    },
    {
      nom: "Esprit ancestral du Vent",
      effet:
        "30 s de vol libre, 130 s de recharge. Il faut un Planeur équipé, et les dégâts de chute restent.",
      date: "2026-12-03",
    },
  ],
  progression: [
    { texte: "Jouer rapporte de l'expérience à ta voie.", date: "2025-12-15", statut: "officiel" },
    {
      texte: "Éclats d'harmonisation : le terni donne +200, l'Éclat +450, le Cristal +1450.",
      date: "2025-12-15",
      statut: "officiel",
    },
    {
      texte: "Les Autels élémentaires font progresser quand tu y vas avec un compagnon du même élément.",
      date: "2025-12-15",
      statut: "officiel",
    },
    {
      texte:
        "Pour continuer à monter, il faut des Particules ou des Essences primordiales, gagnées dans les Épreuves primordiales marquées sur la carte.",
      date: "2025-12-15",
      statut: "officiel",
    },
  ],
};
