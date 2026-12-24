import type { Signalement } from "./magasins";

export const SORTES = [
  {
    id: "erreur",
    nom: "Une erreur sur le site",
    question: "Qu'est-ce qui est faux, et qu'est-ce qu'il faudrait lire à la place ?",
  },
  {
    id: "glitch",
    nom: "Un glitch ou un bug",
    question: "Qu'est-ce qui se passe ? Raconte l'effet en une ou deux phrases.",
  },
  {
    id: "info",
    nom: "Une info qui manque",
    question: "Une recette, un butin, un nom français, un bon coin...",
  },
  {
    id: "rumeur",
    nom: "Une nouvelle du jeu",
    question: "Qu'est-ce que tu as vu, et où ? Mets le lien si tu l'as.",
  },
  { id: "idee", nom: "Une idée pour le site", question: "Dis-nous ce qui te serait utile." },
];

export function trouverSorte(id: string) {
  return SORTES.find((sorte) => sorte.id === id) ?? SORTES[0];
}

/** Le message prêt à envoyer, d'après ce que le joueur a rempli. */
export function messageDeSignalement(saisie: Signalement): string {
  const sorte = trouverSorte(saisie.sorte);
  const glitch = sorte.id === "glitch";
  const [page, texte, etapes, version, pseudo] = [
    saisie.page,
    saisie.texte,
    saisie.etapes,
    saisie.version ?? "",
    saisie.pseudo,
  ].map((champ) => champ.trim());

  const lignes = [`[Nunure] ${sorte.nom}`];
  if (page) lignes.push(`Sujet : ${page}`);
  lignes.push("", texte || "...");
  if (glitch && etapes) lignes.push("", "Étapes :", etapes);
  if (glitch) lignes.push("", `Marche en : ${saisie.ou}`);
  lignes.push("", `Version : ${version || "inconnue"}`);
  if (pseudo) lignes.push(`Pseudo : ${pseudo}`);
  return lignes.join("\n");
}
