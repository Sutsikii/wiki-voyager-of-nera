export interface Etape {
  /** Enregistré dans le navigateur des joueurs : ne pas changer un id existant. */
  id: string;
  titre: string;
  texte: string;
  icone: string;
}

/** Les étapes à cocher de la page « Première heure ». */
export const etapes: Etape[] = [
  {
    id: "grotte",
    titre: "Libère le premier esprit",
    texte: "Le tutoriel de la grotte s'en charge, laisse-toi guider.",
    icone: "esprit:Eau",
  },
  {
    id: "plage",
    titre: "Ramasse bois et pierres sur la plage",
    texte: "Fais une bonne réserve, mais garde un oeil sur ton poids.",
    icone: "objet:Wood",
  },
  {
    id: "savoir",
    titre: "Ouvre l'Arbre du savoir avec K",
    texte: "Débloque l'Établi, la pioche en pierre, puis le Refuge des esprits.",
    icone: "objet:Workbench",
  },
  {
    id: "outils",
    titre: "Pose l'Établi, fabrique la pioche",
    texte: "Avec la pioche, un gros rocher remplit ton sac de pierre.",
    icone: "objet:Stone Pickaxe",
  },
  {
    id: "ancre",
    titre: "Plante ton Refuge des esprits",
    texte: "20 pierres. Choisis une crique où garer un bateau.",
    icone: "objet:Spirit Anchor",
  },
  {
    id: "guide",
    titre: "Appuie sur G devant le Refuge",
    texte:
      "La carte montre une zone où chercher un esprit. Le premier se trouve près de la grotte, pas besoin de bateau.",
    icone: "ile:esprits",
  },
  {
    id: "eclair",
    titre: "Équipe ta première capacité",
    texte: "Ça se passe au Refuge. Pense au mana : chaque capacité en coûte.",
    icone: "objet:Mana Crystal",
  },
  {
    id: "mise",
    titre: "Construis ton premier bateau",
    texte:
      "Les pièces de bateau se débloquent dans l'Arbre du savoir. Vise ensuite les ruines : de grands braseros mènent à l'entrée.",
    icone: "bateau:eclaireur",
  },
];
