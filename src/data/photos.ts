const KIT = "Treehouse Games, kit presse";

export interface Photo {
  legende: string;
  credit: string;
}

/** Images du jeu. Pour en ajouter une : public/img/photos/<nom>.webp, puis une ligne ici. */
export const photos: Record<string, Photo> = {
  debuter: { legende: "L'Étreinte, à plusieurs", credit: `${KIT} (2024)` },
  base: { legende: "Un village construit autour d'un phare, au pied du colosse", credit: `${KIT} (2024)` },
  bateaux: { legende: "En mer au couchant, sur un bateau de 2024", credit: KIT },
  esprits: { legende: "L'Esprit ancestral de l'Océan, dans l'Étreinte", credit: `${KIT} (2024)` },
  plongee: { legende: "Trois Claqueurs à crocs autour d'un plongeur", credit: `${KIT} (2024)` },
  etreinte: { legende: "L'Étreinte et son colosse endormi", credit: `${KIT} (2024)` },
  recif: { legende: "Le Canyon de corail, dessin préparatoire", credit: KIT },
  claqueur: { legende: "Claqueur à crocs en plongée", credit: `${KIT} (2024)` },
  construct: { legende: "Le golem dans son arène, dessin préparatoire", credit: KIT },
};
