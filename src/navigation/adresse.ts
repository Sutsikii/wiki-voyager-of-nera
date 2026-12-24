import { useSyncExternalStore } from "react";

/*
 * Une adresse par page, après le # : #crafts, #craft-glider, #creature-rua, #ressource-effilithe...
 * Le site n'a donc besoin d'aucun réglage côté serveur, et les liens déjà partagés restent valables.
 */
const lire = () => location.hash.slice(1);

let courante = lire();
let retourArriere = false;
let blocVise: string | null = null;
const hauteurs = new Map<string, number>();

// popstate se déclenche aussi sur un clic : seule une page déjà visitée porte un état, donc un vrai retour.
addEventListener("popstate", (evenement) => {
  retourArriere = Boolean(evenement.state);
});

function abonner(rappel: () => void): () => void {
  const changer = () => {
    hauteurs.set(courante, scrollY);
    courante = lire();
    rappel();
  };
  addEventListener("hashchange", changer);
  return () => removeEventListener("hashchange", changer);
}

export function useAdresse(): string {
  return useSyncExternalStore(abonner, () => courante);
}

export function allerA(adresse: string): void {
  location.hash = adresse;
}

export function amenerA(id: string, position: ScrollLogicalPosition = "start"): void {
  document.getElementById(id)?.scrollIntoView({ block: position, behavior: "instant" });
}

/** Après un clic sur un résultat de recherche : la page s'ouvrira sur ce bloc. */
export function viserBloc(id: string | null, lien: string): void {
  blocVise = id;
  if (id && lien === location.hash) {
    blocVise = null;
    setTimeout(() => amenerA(id));
  }
}

/** À appeler une fois la page affichée : en haut, à l'ancienne hauteur après un retour, ou sur le bloc visé. */
export function placerLaPage(adresse: string): void {
  scrollTo({ top: retourArriere ? (hauteurs.get(adresse) ?? 0) : 0, behavior: "instant" });
  if (blocVise) amenerA(blocVise);
  blocVise = null;
  retourArriere = false;
  if (!history.state) history.replaceState({ vu: 1 }, "");
}
