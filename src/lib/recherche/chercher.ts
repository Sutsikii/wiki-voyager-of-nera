import { normaliser } from "../texte";
import type { Entree } from "./entrees";
import { MOTS_CREUX, motsDe } from "./mots";
import { noterEntree, type Cherchable } from "./note";

const NOMBRE_MAX = 24;
/** Un résultat trop loin derrière le meilleur n'est pas montré. */
const ECART_MAX = 3;
/** À titres égaux, le plus court passe devant. */
const POIDS_D_UN_MOT = 0.04;

/** Négatif : ce genre remonte dans les résultats. */
const AVANTAGES: Record<string, number> = { Ressource: -0.6, Page: -0.3, Comparer: 0.3, Patch: 0.3 };
const AVANTAGE_D_UN_BLOC = 0.3;

export type EntreePreparee = Entree & Cherchable;

export function preparer(entree: Entree): EntreePreparee {
  return { ...entree, motsDuTitre: motsDe(entree.titre), motsDuTexte: motsDe(entree.texte) };
}

/** Chaque mot tapé doit coller à un mot de la fiche, avec un peu d'indulgence pour les fautes. */
export function chercher(saisie: string, entrees: EntreePreparee[]): Entree[] {
  const tapes = motsDe(saisie);
  const utiles = tapes.filter((mot) => !MOTS_CREUX.has(mot));
  const mots = utiles.length ? utiles : tapes;
  if (!mots.length) return [];

  const trouvees = entrees
    .map((entree) => ({ entree, ...noterEntree(entree, mots) }))
    .filter(({ rates }) => rates < mots.length);
  const moinsDeRates = Math.min(...trouvees.map(({ rates }) => rates));
  const titreExact = normaliser(saisie.trim());

  return trouvees
    .filter(({ rates }) => rates === moinsDeRates)
    .map(({ entree, note }) => {
      if (normaliser(entree.titre) === titreExact) return { entree, note: -1 };
      const avantage = AVANTAGES[entree.genre] ?? (entree.bloc ? AVANTAGE_D_UN_BLOC : 0);
      return { entree, note: note + avantage + entree.motsDuTitre.length * POIDS_D_UN_MOT };
    })
    .sort((a, b) => a.note - b.note)
    .filter(({ note }, _, liste) => note <= Math.max(liste[0].note, 0) + ECART_MAX)
    .slice(0, NOMBRE_MAX)
    .map(({ entree }) => entree);
}
