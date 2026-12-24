import { archerVolant } from "./archerVolant";
import { plongeeInfinie } from "./plongeeInfinie";
import { torpille } from "./torpille";
import type { CreerFilm } from "./types";

/** Un film par glitch, rangé sous l'id de data/glitchs.ts. Sans film, la page garde son schéma animé. */
export const films: Record<string, CreerFilm | undefined> = {
  torpille,
  "plongee-infinie": plongeeInfinie,
  "archer-volant": archerVolant,
};
