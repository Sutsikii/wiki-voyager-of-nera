import carte from "../../data/generated/points.json";
import type { Lieu } from "../../data/lieux";
import type { PointCarte } from "../../data/types";
import { creerMagasin } from "../../lib/magasin";
import { lireStockage } from "../../lib/stockage";

export const LARGEUR = carte.largeur;
export const HAUTEUR = carte.hauteur;
export const biomes = carte.biomes;
export const categories = carte.categories;
export type Categorie = (typeof categories)[number];

const pointsDuJeu: PointCarte[] = carte.points;

/** Un point prêt à afficher : « o12 » vient du jeu, « m3 » est au joueur. */
export interface PointAffiche extends PointCarte {
  id: string;
  moi: boolean;
}

export function categorieDe(id: string): Categorie {
  return categories.find((c) => c.id === id) ?? categories[0];
}

export function pointsAffichables(miens: PointCarte[]): PointAffiche[] {
  return [
    ...pointsDuJeu.map((p, i) => ({ ...p, id: `o${i}`, moi: false })),
    ...miens.map((p, i) => ({ ...p, id: `m${i}`, moi: true })),
  ];
}

/** Le point sur lequel une fiche demande d'ouvrir la carte. */
export function pointVise(lieu: Lieu | null): PointAffiche | undefined {
  if (!lieu?.point) return undefined;
  return pointsAffichables([]).find((p) => p.t === lieu.point && lieu.categories.includes(p.c));
}

// ----- Ce que le joueur a coché -----

/** Un point se coche s'il ne bouge pas : ni ceux du joueur, ni les zones de passage des créatures. */
export function estCochable(point: PointCarte & { moi?: boolean }): boolean {
  return !point.moi && !(point.c === "danger" && point.r);
}

/** Ce qui est enregistré quand on coche un point. Sa position le désigne même si la liste change d'ordre. */
export function cleDe(point: PointCarte): string {
  return `${point.c}${point.x}.${point.y}`;
}

export const pointsCochables = pointsDuJeu.filter(estCochable);
const clesConnues = new Set(pointsCochables.map(cleDe));

// ----- Anciennes versions du site -----

/** Catégories renommées depuis. */
const ANCIENNES_CATEGORIES: Record<string, string> = {
  depart: "zone",
  ruine: "epreuve",
  sanctuaire: "autel",
  guide: "esprit",
};
const categorieActuelle = (id: string) => ANCIENNES_CATEGORIES[id] ?? id;

const entre = (v: number, max: number) => Math.round(Math.max(0, Math.min(max, v)));

/** Points posés sur l'ancien fond dessiné : on les replace à peu près sur la vraie carte. */
function convertirAncienPoint(p: PointCarte): PointCarte {
  const [ancienX, ancienY, x, y, echelle] =
    p.x < 580
      ? [345, 590, 440, 730, 1.45]
      : p.x < 1130
        ? [840, 300, 1290, 330, 1.35]
        : [1430, 370, 2215, 530, 1.1];
  return {
    ...p,
    c: categorieActuelle(p.c),
    x: entre(x + (p.x - ancienX) * echelle, LARGEUR),
    y: entre(y + (p.y - ancienY) * echelle, HAUTEUR),
  };
}

// ----- Ce qui reste dans le navigateur du joueur -----

export type FiltreCarte = "" | "reste" | "vus";

export const calquesAffiches = creerMagasin<string[]>([], "nera-calques2");
export const pointsTrouves = creerMagasin<string[]>([], "nera-trouves");
export const filtreCarte = creerMagasin<FiltreCarte>("", "nera-carte-filtre");
export const mesPoints = creerMagasin<PointCarte[]>(
  lireStockage<PointCarte[]>("nera-points", []).map(convertirAncienPoint),
  "nera-points2",
);

// ----- Partage -----

const NOMBRE_MAX = 500;
export const LONGUEUR_TITRE = 60;
export const LONGUEUR_DETAIL = 160;

export function exporterProgression(trouves: string[]): string {
  const connus = new Set(trouves);
  return JSON.stringify({ vus: pointsCochables.map(cleDe).filter((cle) => connus.has(cle)) });
}

export type Import = { type: "progression"; cles: string[] } | { type: "points"; points: PointCarte[] };

/** Lit un texte collé par le joueur. Il peut venir de n'importe où : on ne garde que ce qui est correct. */
export function lireImport(texte: string): Import {
  let recu: unknown = null;
  try {
    recu = JSON.parse(texte);
  } catch {
    // Pas du JSON : aucun point.
  }
  if (recu && typeof recu === "object" && "vus" in recu && Array.isArray(recu.vus))
    return { type: "progression", cles: [...new Set(recu.vus)].filter((cle) => clesConnues.has(cle)) };
  const points = Array.isArray(recu) ? recu.slice(0, NOMBRE_MAX).flatMap(validerPoint) : [];
  return { type: "points", points };
}

function validerPoint(recu: unknown): PointCarte[] {
  if (!recu || typeof recu !== "object") return [];
  const p = recu as Record<string, unknown>;
  const c = categorieActuelle(String(p.c));
  const dansLaCarte = (v: unknown, max: number): v is number =>
    typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= max;
  if (typeof p.t !== "string" || !p.t.trim() || !categories.some((categorie) => categorie.id === c))
    return [];
  if (!dansLaCarte(p.x, LARGEUR) || !dansLaCarte(p.y, HAUTEUR)) return [];
  const d = String(p.d || "").slice(0, LONGUEUR_DETAIL);
  return [{ c, t: p.t.slice(0, LONGUEUR_TITRE), d, x: p.x, y: p.y }];
}
