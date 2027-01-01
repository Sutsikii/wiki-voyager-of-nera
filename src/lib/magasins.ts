import type { Lieu } from "../data/lieux";
import type { Biome } from "../data/types";
import { creerMagasin } from "./magasin";

/*
 * Tout ce que le site retient.
 * Les clés « nera-… » contiennent la progression des joueurs : en renommer une la leur ferait perdre.
 */

/** Étapes cochées de la page « Première heure ». */
export const etapesFaites = creerMagasin<Record<string, boolean>>({}, "nera-etapes");

/** Créatures croisées, par id. */
export const carnet = creerMagasin<Record<string, 1>>({}, "nera-carnet");

/** Ma liste : nom anglais du craft → quantité voulue. */
export const maListe = creerMagasin<Record<string, number>>({}, "nera-liste");

/** Ressources cochées dans « Ma liste ». */
export const ressourcesCochees = creerMagasin<Record<string, boolean>>({}, "nera-coches");

/** Les deux plats du repas, par id. */
export const menuDuRepas = creerMagasin<string[]>(["roasted-fish", "roasted-shellfish"], "nera-menu");

/** Filtres de la page Crafts : t(ype), s(tation), n(iveau maximum), q (texte cherché). */
export const AUCUN_FILTRE = { t: "", s: "", n: 24, q: "" };
export const filtresCrafts = creerMagasin(AUCUN_FILTRE, "nera-filtres2");

/** Niveau donné sur la page « Ton niveau ». 0 : pas encore dit. */
export const niveauDuJoueur = creerMagasin(0, "nera-niveau");

/** Brouillon du formulaire « Nous aider ». */
export interface Signalement {
  sorte: string;
  page: string;
  texte: string;
  etapes: string;
  ou: string;
  version?: string;
  pseudo: string;
}
export const brouillonSignalement = creerMagasin<Partial<Signalement>>({}, "nera-signal");

/* Gardé seulement le temps de la visite. */

export const filtresBestiaire = creerMagasin({ biome: "", milieu: "" });
export const biomeDesRessources = creerMagasin("");
export const biomeDesCoffres = creerMagasin<Biome>("Étreinte");
export const groupeCompare = creerMagasin("");
export const triDesPlats = creerMagasin<"sante" | "endurance" | "oxygene">("sante");
/** Rayons de crafts que le joueur a ouverts ou fermés lui-même. */
export const rayonsOuverts = creerMagasin<Record<string, boolean>>({});
/** Page d'où vient le joueur quand il signale une erreur. */
export const pageASignaler = creerMagasin("");
/** Ce que la carte interactive doit montrer en s'ouvrant, quand on vient d'une fiche. */
export const viseeDeLaCarte = creerMagasin<Lieu | null>(null);
/** Fenêtre ouverte par-dessus la page. */
export const fenetreOuverte = creerMagasin<"recherche" | "liste" | "menu" | null>(null);
/** Photo affichée en grand. */
export const photoEnGrand = creerMagasin<string | null>(null);
