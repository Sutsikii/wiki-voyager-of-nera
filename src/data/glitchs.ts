import type { Glitch } from "./types";

/** Les glitchs rejoués en 3D. Leur animation est dans src/scenes/glitchs/films. */
export const glitchs: Glitch[] = [
  {
    id: "torpille",
    titre: "La torpille",
    texte:
      "Tu ressors de l'eau comme un boulet de canon. C'est très drôle, et plus pratique que le bateau pour voyager vite.",
    besoin: ["Basic Skimmer"],
    etapes: [
      {
        titre: "Vise le fond",
        texte: "Dans l'eau, regarde vers le bas avec la souris. N'appuie pas sur C.",
        touches: [],
      },
      {
        titre: "Plonge",
        texte: "Tu plonges sans que ton oxygène baisse. Plus c'est profond, plus tu partiras loin.",
        touches: ["Ctrl"],
      },
      {
        titre: "Redresse la caméra",
        texte: "Une fois en bas, regarde bien droit, parallèle à la surface.",
        touches: [],
      },
      { titre: "Lance le Vogueur", texte: "Appuie sur W : la propulsion est énorme.", touches: ["W"] },
    ],
    positions: [
      [110, 122, 58],
      [210, 262, 58],
      [250, 262, 0],
      [575, 48, -24],
    ],
    note: "L'angle de la caméra compte aussi. Fais quelques essais pour trouver ton réglage.",
    multi: "Marche pour tout le monde, hôte ou invité",
    paliers: [
      {
        nom: "Moins de 30 m",
        texte: "Ça dépend des fois, mais dans tous les cas tu vas plus vite.",
        y: 186,
        fin: [430, 84, -12],
      },
      { nom: "30 à 50 m", texte: "Là, tu pars déjà bien loin.", y: 226, fin: [510, 58, -20] },
      {
        nom: "50 m et plus",
        texte: "Direction l'espace. Tu vas vraiment très loin.",
        y: 264,
        fin: [590, 34, -30],
      },
    ],
  },
  {
    id: "plongee-infinie",
    titre: "La plongée infinie",
    texte:
      "Tu descends sous l'eau sans jamais manquer d'air. Tu peux aller partout, à n'importe quelle profondeur, même sans masque.",
    besoin: [],
    etapes: [
      {
        titre: "Entre dans l'eau",
        texte: "N'appuie pas sur C, la touche normale pour descendre.",
        touches: [],
      },
      { titre: "Vise le fond", texte: "Regarde vers le bas avec la souris.", touches: [] },
      { titre: "Plonge", texte: "Tu passes sous l'eau et ton oxygène ne baisse pas.", touches: ["Ctrl"] },
    ],
    positions: [
      [130, 122, 0],
      [170, 122, 58],
      [330, 262, 58],
    ],
    note: "C'est aussi la première étape de la torpille.",
    multi: "Marche pour tout le monde, hôte ou invité",
  },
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
