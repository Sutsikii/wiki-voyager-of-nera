import { normaliser } from "../texte";

export function motsDe(texte: string): string[] {
  return normaliser(texte)
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
}

/** Mots qui n'aident pas à trouver. */
export const MOTS_CREUX = new Set(
  (
    "a ai as au aux avec avoir ca ce ces cest cette comment dans de des du elle en es est et etre faire faut fait " +
    "il ils j je l la le les leur lui ma mes mon ne nera nous on ou par pas peut peux peu pour pourquoi quand que " +
    "quel quelle quelles quels qui quoi sa se ses sous si son sont sur ta te tes ton trouver trouve trouvent tu un " +
    "une veux vers voir y"
  ).split(" "),
);

/** Mots de tous les jours : ce que les joueurs tapent, et ce que le guide écrit. Sans accents ni majuscules. */
export const MOTS_PROCHES: Record<string, string[]> = {
  dormir: ["lit", "couchette", "couchage"],
  sommeil: ["lit", "couchette"],
  nuit: ["lit", "torche"],
  manger: ["cuisine", "plat"],
  bouffe: ["cuisine"],
  nourriture: ["cuisine"],
  faim: ["cuisine"],
  boire: ["eau", "gourde"],
  soif: ["eau", "gourde"],
  respirer: ["oxygene", "plongee"],
  air: ["oxygene"],
  noyer: ["oxygene", "plongee"],
  soigner: ["soin", "sante"],
  heal: ["soin", "sante"],
  vie: ["sante", "soin"],
  pv: ["sante"],
  voler: ["planeur", "vol"],
  maison: ["base", "construire"],
  stockage: ["rangement", "coffre", "panier"],
  sac: ["rangement", "sac"],
  inventaire: ["sac", "rangement"],
  xp: ["experience"],
  niveaux: ["niveau", "experience"],
  pet: ["compagnon"],
  familier: ["compagnon"],
  animal: ["compagnon", "creature"],
  monstre: ["creature", "bestiaire"],
  mob: ["creature", "bestiaire"],
  ennemi: ["creature", "bestiaire"],
  boss: ["kraken", "golem", "traqueur"],
  lumiere: ["torche", "lanterne", "lumieres"],
  raccourci: ["touches"],
  clavier: ["touches"],
  commandes: ["touches"],
  multi: ["multijoueur"],
  ami: ["multijoueur"],
  amis: ["multijoueur"],
  potes: ["multijoueur"],
  inviter: ["multijoueur"],
  coop: ["multijoueur"],
  map: ["carte"],
  bug: ["glitch"],
  triche: ["glitch"],
  poubelle: ["nunure"],
  bullwog: ["nunure"],
  teleportation: ["teleporteur", "teleporte"],
  tp: ["teleporteur", "teleporte"],
  froid: ["rechauffe", "torches"],
  mourir: ["mourant"],
  mort: ["mourant"],
  fer: ["aquametal", "minerai"],
  metal: ["aquametal", "minerai"],
};
