/** Le joueur préfère-t-il qu'il y ait moins d'animations ? */
export const mouvementReduit = matchMedia("(prefers-reduced-motion:reduce)").matches;

export const defilementDoux: ScrollBehavior = mouvementReduit ? "auto" : "smooth";
