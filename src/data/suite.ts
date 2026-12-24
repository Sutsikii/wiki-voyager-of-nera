import type { SuiteDuJeu } from "./types";

/** La suite du jeu : annonces officielles, pistes en réflexion et rumeurs. */
export const suite: SuiteDuJeu = {
  officiel: {
    titre: "Officiel",
    intro: "Annoncé par le studio pour la version 1.0. Le contenu peut encore bouger avant la sortie.",
    annonces: [
      {
        titre: "La 1.0 début 2027, sur PC, PS5 et Xbox",
        texte: "Tout doit sortir en même temps. Le studio n'a pas donné de jour précis.",
        source: "Dev blog du 25 juin 2026. Versions consoles confirmées le 19 décembre",
      },
      {
        titre: "Un dernier biome, celui du feu",
        texte:
          "Le studio l'appelle « Îles Ardentes » dans son blog de novembre. En février, il parlait de « Mer de Sable » : c'est sans doute le même, avec un nouveau nom.",
        source: "Dev blogs du 4 février et du 6 novembre 2026",
      },
      {
        titre: "La Forme spirituelle",
        texte:
          "Tes Bénédictions s'activent toutes en même temps, au lieu d'en choisir une seule. Elle consomme du mana en continu.",
        source: "Dev blog du 1er décembre 2026",
      },
      {
        titre: "Super-saut, vol et anneaux d'élan",
        texte:
          "La Terre donne un super-saut sans dégâts de chute. Des anneaux placés dans le monde relancent ton Planeur.",
        source: "Dev blog du 1er décembre 2026",
      },
      {
        titre: "Maisons rondes, portes et fenêtres",
        texte: "Un kit de construction rond, et des portes qui se ferment vraiment dans tous les kits.",
        source: "Dev blog du 6 novembre 2026",
      },
      {
        titre: "Des variantes d'ennemis partout",
        texte:
          "Une scléréide rouge qui fait saigner dans le Canyon de corail, et un Chasseur toxique dans le Grand-Bois.",
        source: "Dev blog du 30 octobre 2026",
      },
      {
        titre: "Un saignement plus dangereux",
        texte: "Une jauge se remplit. Pleine, elle te retire la moitié de ta santé actuelle.",
        source: "Dev blog du 30 octobre 2026",
      },
      {
        titre: "Des combats d'Esprits ancestraux refaits",
        texte: "Plus courts, avec une mécanique par biome : explosions, tornades ou poison.",
        source: "Dev blog du 30 octobre 2026",
      },
      {
        titre: "De nouvelles attaques",
        texte:
          "Attaques lourdes à l'épée et à la lance, attaques en l'air, et jouer sans bouclier devient un vrai choix.",
        source: "Dev blog du 1er décembre 2026",
      },
      {
        titre: "Une manette enfin confortable",
        texte: "Fini le curseur virtuel dans les menus, et toutes les touches seront prises en charge.",
        source: "Notes du 3 décembre 2026",
      },
    ],
  },
  reflexion: {
    titre: "En réflexion",
    intro: "Le studio en a parlé, mais n'a rien promis ou n'en a plus reparlé.",
    annonces: [
      {
        titre: "Le jeu sur Switch 2",
        texte: "Le studio étudie la question et s'occupe d'abord des autres consoles.",
        source: "Dev blog du 25 juin 2026",
      },
      {
        titre: "Un super-sprint enflammé",
        texte: "C'est la piste actuelle pour la Bénédiction du Feu. Plusieurs versions sont en test.",
        source: "Dev blog du 1er décembre 2026",
      },
      {
        titre: "Lance à une main et arc plus fort",
        texte: "Annoncés en octobre, mais absents des notes de décembre. À vérifier en jeu.",
        source: "Dev blog du 30 octobre 2026",
      },
      {
        titre: "Grappin et brouillard sur la carte",
        texte:
          "Présents dans la feuille de route de février. On n'en trouve plus trace dans les notes depuis.",
        source: "Dev blog du 4 février 2026",
      },
      {
        titre: "Des succès et plus de quêtes",
        texte: "Le studio voulait des succès d'ici la 1.0. En décembre, il en parle encore au conditionnel.",
        source: "Dev blog du 4 février et notes du 3 décembre 2026",
      },
      {
        titre: "D'autres créatures légendaires",
        texte: "Le studio espère en ajouter beaucoup d'autres, sans date.",
        source: "Notes du 3 décembre 2026",
      },
      {
        titre: "Le retour des plateformes sur les bateaux",
        texte: "Prévu pour la 1.0 « si possible », une fois les ralentissements réglés.",
        source: "Notes du 17 décembre 2026",
      },
    ],
  },
  rumeur: {
    titre: "Rumeurs et déductions",
    intro:
      "Rien d'officiel ici. On note ce qui se dit et ce qu'on devine, avec notre avis sur la crédibilité.",
    annonces: [
      {
        titre: "Jouer ensemble entre PC et consoles",
        texte:
          "L'idée circule depuis l'annonce des versions consoles. Sur le forum Steam, un joueur rapportait en 2025 que l'équipe y pensait. Rien n'a été annoncé depuis.",
        source: "Forum Steam, 2025, et site d'un hébergeur de serveurs, octobre 2026",
        credibilite: 2,
      },
      {
        titre: "Un prix plus élevé à la 1.0",
        texte:
          "La page Steam dit que le prix ne change pas pendant l'accès anticipé. Elle ne promet rien pour la suite.",
        source: "Notre déduction, d'après la page Steam",
        credibilite: 2,
      },
      {
        titre: "Un biome de plus après la 1.0",
        texte:
          "Le studio a abandonné le cinquième biome « du moins pas comme prévu initialement », et garde ses plans d'après 1.0 secrets.",
        source: "Notre déduction, d'après le dev blog du 4 février 2026",
        credibilite: 1,
      },
    ],
  },
  perime: {
    titre: "Dépassé, à ne plus croire",
    annonces: [
      { titre: "« La 1.0 sort en octobre 2026 »", texte: "C'était prévu, puis repoussé à début 2027." },
      {
        titre: "« Il y aura cinq biomes à la 1.0 »",
        texte: "Abandonné en février 2026 au profit du monde sous-marin.",
      },
    ],
  },
};
