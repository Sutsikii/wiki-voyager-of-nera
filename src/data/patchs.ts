import type { PatchNote } from "./types";

/** Version du jeu décrite par le guide. À changer à chaque mise à jour du jeu. */
export const versionDuJeu = { numero: "0.16.16.52366", date: "2026-12-17" };

/** Les patch notes résumés, du plus récent au plus ancien. Liens possibles dans resume et points : [texte](#page). */
export const patchs: PatchNote[] = [
  {
    date: "2026-12-17",
    version: "0.16.16.52366",
    genre: "correctif",
    titre: "Le patch des performances",
    resume: "Le jeu ramait plus qu'avant depuis début décembre. Celui-ci remet les choses en ordre.",
    points: [
      "Environ 400 Mo de mémoire économisés, et moins de charge sur la carte graphique.",
      "Les réglages graphiques sont plafonnés à Élevé et restent enregistrés d'une partie à l'autre.",
      "Moins de plantages en traversant la carte.",
      "On ne peut plus poser de plateforme autonome sur un [bateau](#bateaux), pour l'instant. Celles déjà posées restent.",
    ],
    conseil: "Si tu avais baissé tes réglages, tu peux retenter plus haut.",
  },
  {
    date: "2026-12-10",
    version: "0.16.16.51802",
    genre: "equilibrage",
    titre: "Plus d'effilithe, moins de Kraken",
    points: [
      "De nouveaux gisements d'[effilithe](#ressource-effilithe) dans l'Étreinte : près du Répit de l'Ancien, de l'île du Croissant et de la Balafre.",
      "Le [Kraken](#creature-kraken-des-abysses) n'apparaît plus trop souvent.",
      "Les constructions du Grand-Bois sont bien indiquées comme pas encore disponibles.",
    ],
  },
  {
    date: "2026-12-04",
    version: "0.16.16.51413",
    genre: "correctif",
    titre: "Bateaux et claviers AZERTY",
    points: [
      "Les bateaux ne se désynchronisent plus en multijoueur.",
      "La caméra libre de construction marche avec les claviers AZERTY.",
    ],
  },
  {
    date: "2026-12-03",
    version: "0.16.16",
    genre: "grosse",
    titre: "Créatures et Krakens",
    resume: "La grosse mise à jour de fin d'année, faite surtout des demandes des joueurs.",
    points: [
      "Deux créatures légendaires : le [Kraken des Abysses](#creature-kraken-des-abysses) et [Rua](#creature-rua).",
      "Le Vogueur saute, fait des figures et ne coûte plus d'endurance. On peut construire ses propres courses.",
      "L'Esprit ancestral du Vent permet de voler librement pendant 30 secondes.",
      "Trois nouveaux ennemis dans l'Étreinte : le [Béhémoth](#creature-behemoth-fracture) et deux Fracturés instables.",
      "Sac de départ : 30 places au lieu de 20.",
      "Construction : caméra libre, plus de limite d'étages, pipette au clic molette.",
      "Quatre [modes de difficulté](#debuter), le mode arachnophobie et la Potion d'amnésie.",
      "Une seule personne peut piloter tous les bateaux, et la Pierre nautique te ramène au tien.",
    ],
    ajustements: [
      ["Trait de feu", "750", "500 dégâts"],
      ["Recharge du canon", "2 s", "3 s"],
      ["Vol du Vent, recharge", "plus longue", "130 s"],
      ["Fabriquer depuis les coffres", "tard dans l'Arbre", "palier 3 du sanctuaire"],
    ],
  },
  {
    date: "2026-08-31",
    version: "0.16.15.48007",
    genre: "correctif",
    titre: "Deux petites maintenances",
    resume:
      "31 août et 3 septembre : du travail en coulisses pour préparer le contenu gratuit des un an du jeu.",
    points: [],
  },
  {
    date: "2026-08-03",
    version: "0.16.15.47834",
    genre: "correctif",
    titre: "Stabilité de l'été",
    resume: "27 juillet et 3 août : moins de plantages.",
    points: ["Passer du niveau 10 au niveau 11 demande bien 4 000 XP, comme prévu."],
  },
  {
    date: "2026-07-15",
    version: "0.16.15.47354",
    genre: "correctif",
    titre: "Ruines plus faciles à trouver",
    points: [
      "La zone de recherche des artefacts est plus petite sur la carte.",
      "Le Monolithe brisé compte bien pour tout le monde en multijoueur.",
    ],
  },
  {
    date: "2026-07-01",
    version: "0.16.15.46744",
    genre: "correctif",
    titre: "Portes verrouillées et Reflets",
    resume: "25 juin, 26 juin et 1er juillet : les corrections qui ont suivi Les Abysses.",
    points: [
      "Les portes à code s'ouvrent sur les serveurs dédiés.",
      "Les Reflets de Tension et de Précision ne sont plus inversés.",
      "Le Planeur s'ouvre bien à la manette.",
    ],
  },
  {
    date: "2026-06-25",
    version: "0.16.15",
    genre: "grosse",
    titre: "Les Abysses",
    resume: "Tout ce qui se passe sous l'eau a été refait.",
    points: [
      "Des ruines englouties, avec les artefacts de Précurseur qui améliorent ton Refuge.",
      "Une limite de profondeur, trois [masques](#plongee) et quatre couteaux de plongée.",
      "Trois nouvelles créatures : [Faucheur abyssal](#creature-faucheur-abyssal), [Méduse électrique](#creature-meduse-electrique) et [Glimmerling](#creature-glimmerling).",
      "Bouclier, parade et esquive parfaite marchent sous l'eau.",
      "Les Reflets remplacent l'ancien enchantement.",
      "Sept portes à code, des recettes cachées dans les Objets scellés et des sanctuaires à restaurer.",
    ],
    ajustements: [
      ["Dégâts de collision", "sans limite", "15 au maximum"],
      ["Coffre", "moins de places", "32 places"],
    ],
  },
  {
    date: "2026-04-07",
    version: "0.16.12.44170",
    genre: "equilibrage",
    titre: "Réglages après l'agriculture",
    points: [
      "Le combustible s'empile par 20 dans le Feu de camp.",
      "Plus de graines de Bois-de-corail, et des [Pierres de pouvoir](#craft-powerstone) moins chères.",
      "Le Bois-de-corail et le Bois ancestral bruts servent aussi de combustible.",
    ],
  },
  {
    date: "2026-03-30",
    version: "0.16.12",
    genre: "grosse",
    titre: "Cultiver, Construire, Prospérer",
    resume: "Ta base devient un vrai sanctuaire.",
    points: [
      "L'agriculture : graines, parcelles et arrosoirs.",
      "La météo : brouillard, pluie et orages.",
      "Les sept [paliers du sanctuaire](#base) et leurs bonus.",
      "On peut se reposer en pleine journée.",
    ],
    ajustements: [["Téléporteur", "niveau 14", "niveau 8"]],
  },
  {
    date: "2026-01-20",
    version: "",
    genre: "correctif",
    titre: "Confort de rentrée",
    points: [
      "Les flèches changent toutes seules quand une pile est vide.",
      "Les touches de la manette se changent dans le jeu.",
      "Une échelle sur les portants pour remonter à bord.",
    ],
  },
  {
    date: "2025-12-15",
    version: "",
    genre: "grosse",
    titre: "Navires et Esprits",
    points: [
      "Les bateaux se construisent pièce par pièce, avec canons et décorations.",
      "Les [quatre voies élémentaires](#esprits) et des compagnons qui montent en niveau.",
      "Les capacités coûtent du mana.",
      "Un mode solo avec pause, et le jeu hors ligne.",
    ],
  },
  {
    date: "2025-11-03",
    version: "",
    genre: "grosse",
    titre: "La mise à jour du confort",
    points: [
      "La jauge d'étourdissement arrive dans les combats.",
      "Trois ruines différentes par biome.",
      "Coffres à nommer, tri du sac et objets plus légers.",
    ],
  },
  {
    date: "2025-09-16",
    version: "",
    genre: "grosse",
    titre: "Sortie en accès anticipé",
    resume: "Le jeu arrive sur Steam.",
    points: [],
  },
];
