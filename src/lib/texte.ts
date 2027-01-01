/** Enlève accents et majuscules, pour comparer ou chercher. */
export function normaliser(texte: string | null | undefined): string {
  return (texte ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** « Bois-de-corail » → « bois-de-corail », pour une adresse. */
export function enAdresse(texte: string): string {
  return normaliser(texte)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function majuscule(texte: string): string {
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}

/** « s » dès 2 : pluriel(3) → "s". */
export function pluriel(nombre: number): string {
  return nombre > 1 ? "s" : "";
}

const MOIS = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

/** « 2026-12-01 » → « 1er décembre 2026 ». */
export function dateEnFrancais(date: string): string {
  const [annee, mois, jour] = date.split("-").map(Number);
  return `${jour === 1 ? "1er" : jour} ${MOIS[mois - 1]} ${annee}`;
}

/** 0.5 → « 0,5 s », 45 → « 45 s », 100 → « 1 min 40 ». */
export function dureeEnFrancais(secondes: number): string {
  if (secondes < 60) return `${String(secondes).replace(".", ",")} s`;
  const reste = secondes % 60;
  return `${Math.floor(secondes / 60)} min${reste ? ` ${String(reste).padStart(2, "0")}` : ""}`;
}
