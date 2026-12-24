import { ecrireStockage, lireStockage } from "../../lib/stockage";

export type Heure = "jour" | "couchant" | "nuit";

export interface Ambiance {
  large: string;
  eau: string;
  /** Le ciel qui se reflète dans l'eau. */
  ciel: string;
  /** La lumière sur le fond. */
  lumiere: string;
  ecume: string;
  eclats: string;
  forceReflet: number;
  forceEclats: number;
  /** Part du rouge que l'eau avale. */
  rouge: number;
}

export const ambiances: Record<Heure, Ambiance> = {
  jour: {
    large: "#083f8a",
    eau: "#0a8fb6",
    ciel: "#7fb4dc",
    lumiere: "#fff6e6",
    ecume: "#dcf3ff",
    eclats: "#fff8e4",
    forceReflet: 0.045,
    forceEclats: 1,
    rouge: 1,
  },
  couchant: {
    large: "#5a3a72",
    eau: "#c46284",
    ciel: "#f2a08a",
    lumiere: "#ffb08e",
    ecume: "#ffe6d2",
    eclats: "#ffc648",
    forceReflet: 0.25,
    forceEclats: 1.3,
    rouge: 0.3,
  },
  nuit: {
    large: "#07143a",
    eau: "#0c3a66",
    ciel: "#3f62a8",
    lumiere: "#5f86c4",
    ecume: "#a9d4f2",
    eclats: "#cfe4ff",
    forceReflet: 0.16,
    forceEclats: 0.5,
    rouge: 1,
  },
};

export const TEINTES = ["large", "eau", "ciel", "lumiere", "ecume", "eclats"] as const;
export type Teinte = (typeof TEINTES)[number];

const CLE = "nera-heure";

export function heureEnregistree(): Heure {
  const heure = lireStockage<string>(CLE, "jour");
  return Object.hasOwn(ambiances, heure) ? (heure as Heure) : "jour";
}

export function enregistrerHeure(heure: Heure): void {
  ecrireStockage(CLE, heure);
}
