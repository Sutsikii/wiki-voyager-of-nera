import type { Glitch } from "./types";

/** Les glitchs rejoués en 3D. Leur animation est dans src/scenes/glitchs/films. */
export const glitchs: Glitch[] = [
  {
    id: "archer-volant",
    titre: "L'archer volant",
    texte:
      "Dans l'eau, l'arc refuse de sortir. Mais saute depuis la surface et tu restes en l'air assez longtemps pour décocher une flèche.",
    besoin: ["Shorewood Bow"],
    etapes: [
      { titre: "Nage en surface", texte: "Reste à distance moyenne de ta cible.", touches: [] },
      {
        titre: "Saute hors de l'eau",
        texte: "Tu montes assez haut pour avoir un peu de temps.",
        touches: [],
      },
      { titre: "Sors ton arc et tire", texte: "Fais vite : une flèche, pas plus.", touches: [] },
      { titre: "Retombe et recommence", texte: "Tu es déjà loin quand ça explose.", touches: [] },
    ],
    positions: [
      [120, 112, 0],
      [190, 58, -8],
      [228, 46, 0],
      [270, 112, 0],
    ],
    cible: true,
    note: "Idéal contre les oursins explosifs, sans prendre de dégâts. Ils lâchent des glandes instables.",
  },
];
