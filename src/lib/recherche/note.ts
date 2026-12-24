import { MOTS_PROCHES } from "./mots";

/** Les notes vont de 0 (mot exact) à 9 (rien à voir). */
export const RIEN_A_VOIR = 9;

/** Ce que coûte un mot trouvé ailleurs que dans le titre, ou seulement un mot voisin. */
const HORS_TITRE = 2.2;
const MOT_VOISIN = 1.2;

/** Fautes entre deux mots : lettre en trop, en moins, changée ou inversée. */
export function compterFautes(a: string, b: string, maximum: number): number {
  if (Math.abs(a.length - b.length) > maximum) return RIEN_A_VOIR;
  let avantDerniere: number[] = [];
  let derniere = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const ligne = [i];
    for (let j = 1; j <= b.length; j++) {
      const change = a[i - 1] === b[j - 1] ? 0 : 1;
      ligne[j] = Math.min(derniere[j] + 1, ligne[j - 1] + 1, derniere[j - 1] + change);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        ligne[j] = Math.min(ligne[j], avantDerniere[j - 2] + 1);
    }
    avantDerniere = derniere;
    derniere = ligne;
  }
  return derniere[b.length];
}

function auSingulier(mot: string): string {
  return mot.length > 3 ? mot.replace(/[sx]$/, "") : mot;
}

function fautesPermises(mot: string): number {
  if (mot.length > 7) return 2;
  return mot.length > 4 ? 1 : 0;
}

/** À quel point un mot tapé colle à une liste de mots. Un mot court doit commencer pareil, sinon « eau » trouverait « bateau ». */
export function noterMot(mot: string, liste: string[]): number {
  const permises = fautesPermises(mot);
  const singulier = auSingulier(mot);
  let note = RIEN_A_VOIR;
  for (const candidat of liste) {
    if (candidat === mot || auSingulier(candidat) === singulier) return 0;
    if (candidat.startsWith(singulier)) {
      note = Math.min(note, 1 + Math.min(0.9, (candidat.length - singulier.length) / 10));
    } else if (mot.length > 3 && candidat.includes(singulier)) {
      note = Math.min(note, 2.5);
    } else if (permises && note > 3 && candidat[0] === mot[0]) {
      const motEntier = compterFautes(singulier, auSingulier(candidat), permises);
      const debutDuMot =
        candidat.length > singulier.length + permises
          ? compterFautes(singulier, candidat.slice(0, singulier.length), 1) + 0.5
          : RIEN_A_VOIR;
      const fautes = Math.min(motEntier, debutDuMot);
      if (fautes <= permises) note = Math.min(note, 3 + fautes / 2);
    }
  }
  return note;
}

export interface Cherchable {
  motsDuTitre: string[];
  motsDuTexte: string[];
}

function noterDans(mot: string, { motsDuTitre, motsDuTexte }: Cherchable): number {
  return Math.min(noterMot(mot, motsDuTitre), noterMot(mot, motsDuTexte) + HORS_TITRE);
}

/** `rates` : combien de mots tapés ne se retrouvent nulle part. */
export function noterEntree(entree: Cherchable, mots: string[]): { rates: number; note: number } {
  let total = 0;
  let rates = 0;
  for (const mot of mots) {
    const voisins = (Object.hasOwn(MOTS_PROCHES, mot) ? MOTS_PROCHES[mot] : []).map(
      (voisin) => noterDans(voisin, entree) + MOT_VOISIN,
    );
    const note = Math.min(noterDans(mot, entree), ...voisins);
    if (note >= RIEN_A_VOIR) rates++;
    else total += note;
  }
  return { rates, note: total / mots.length + rates * 10 };
}
