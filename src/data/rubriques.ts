export interface Rubrique {
  /** Adresse de la page : #<id>. */
  id: string;
  nom: string;
  /** Couleur du bandeau. */
  couleur: string;
}

/** Le menu du site, groupe par groupe. L'ordre est aussi celui des liens « Page suivante ». */
export const groupesDeRubriques: { titre: string; rubriques: Rubrique[] }[] = [
  {
    titre: "Commencer",
    rubriques: [
      { id: "debuter", nom: "Première heure", couleur: "#7ff0dc" },
      { id: "niveau", nom: "Ton niveau", couleur: "#ffc08a" },
      { id: "multijoueur", nom: "Jouer à plusieurs", couleur: "#ffc2a0" },
      { id: "base", nom: "Ta base", couleur: "#6be8c8" },
      { id: "bateaux", nom: "Bateaux", couleur: "#4fdcd8" },
    ],
  },
  {
    titre: "Fabriquer",
    rubriques: [
      { id: "crafts", nom: "Crafts", couleur: "#ffcf5a" },
      { id: "ressources", nom: "Ressources", couleur: "#8fe6a0" },
      { id: "cuisine", nom: "Cuisine", couleur: "#ffb48a" },
    ],
  },
  {
    titre: "Survivre",
    rubriques: [
      { id: "combat", nom: "Combat", couleur: "#ff9a8a" },
      { id: "esprits", nom: "Esprits", couleur: "#a9b8ff" },
      { id: "bestiaire", nom: "Bestiaire", couleur: "#7fa8d8" },
    ],
  },
  {
    titre: "Explorer",
    rubriques: [
      { id: "biomes", nom: "Biomes", couleur: "#6fe0b0" },
      { id: "tresor", nom: "Carte interactive", couleur: "#8fd8e8" },
      { id: "plongee", nom: "Plongée", couleur: "#4fb4e0" },
      { id: "astuces", nom: "Astuces et glitchs", couleur: "#ffd98a" },
    ],
  },
  {
    titre: "Suivre",
    rubriques: [
      { id: "patchs", nom: "Patch notes et suite", couleur: "#ffc48a" },
      { id: "signaler", nom: "Nous aider", couleur: "#ffb9c6" },
    ],
  },
];

export const rubriques: Rubrique[] = groupesDeRubriques.flatMap((groupe) => groupe.rubriques);

export function trouverRubrique(id: string): Rubrique {
  const rubrique = rubriques.find((r) => r.id === id);
  if (!rubrique) throw new Error(`Rubrique inconnue : ${id}`);
  return rubrique;
}
