import { entre, lisser, melanger } from "../outils";
import type { CreerFilm } from "./types";

const X = { saut: -10.5, plouf: -5.5, plongee: -1.5, repos: 3.2 };
const FOND = -7.1;
const DUREE_SAUT = 0.95;

/** Le Nunure saute à l'eau, vise le fond, descend, puis se laisse flotter sur le dos. */
export const plongeeInfinie: CreerFilm = (scene) => ({
  durees: [2, 1.7, 9.5],
  poses: [1.5, 1.3, 5.6],
  jouer(etape, s, pose, instant) {
    pose.noir = etape === 0 ? 1 - entre(0, 0.3, s) : etape === 2 ? entre(9.05, 9.45, s) : 0;

    if (etape === 0) {
      const enLAir = s < DUREE_SAUT;
      const v = Math.min(s, DUREE_SAUT) / DUREE_SAUT;
      const apres = s - DUREE_SAUT;
      pose.hauteur = 1.9 * (1 - entre(1, 1.9, s));
      pose.x = melanger(X.saut, X.plouf, v);
      pose.y = enLAir
        ? 1.6 + 4 * v * (1 - v) * 2.2 - 1.6 * v
        : scene.surface(X.plouf) - 1.3 * Math.exp(-apres * 3) * Math.cos(apres * 6 - 0.6);
      pose.rz = enLAir ? melanger(0.6, -0.8, v) : melanger(-0.8, 0.05, entre(DUREE_SAUT, 1.5, s));
      pose.ecart = enLAir ? 0.6 : 0.6 * (1 - entre(DUREE_SAUT, 1.4, s));
      pose.nage = 0.3;
      if (instant(0, 0.9)) scene.eclabousser(X.plouf, 1.1);
    }

    if (etape === 1) {
      const k = entre(0.2, 1.4, s);
      pose.x = X.plouf;
      pose.y = scene.surface(X.plouf);
      pose.rz = melanger(0.05, -0.85, k);
      pose.teteZ = -0.55 * k;
      pose.nage = 0.28;
      pose.cadence = 6;
    }

    if (etape === 2) {
      const descente = lisser(s / 2.8);
      const avance = entre(2.8, 5, s);
      const surLeDos = entre(4.4, 5.3, s);
      pose.x =
        melanger(melanger(X.plouf, X.plongee, descente), X.repos, avance) +
        Math.sin(s * 0.8) * 0.25 * surLeDos;
      pose.y =
        melanger(scene.surface(X.plouf), FOND, descente) +
        Math.sin(s * 1.6) * 0.14 * descente +
        0.5 * surLeDos;
      pose.rz = melanger(melanger(-0.85, 0, entre(1.9, 3, s)), 0.18, surLeDos);
      pose.rx = Math.PI * 0.94 * surLeDos;
      pose.ry = -0.35 * surLeDos;
      pose.teteZ = -0.4 * (1 - descente);
      pose.nage = melanger(0.7, 0.16, surLeDos);
      pose.cadence = melanger(12, 3, surLeDos);
      pose.ecart = 0.35 * surLeDos;
      pose.suivi = 0.5;
      pose.distance = melanger(20.5, 14.5, entre(2.5, 5, s));
      pose.suiviY = 0.85 * entre(0.6, 3, s);
      pose.langue = 0.25 * surLeDos;
      if (instant(2, 0.25)) scene.eclabousser(X.plouf, 0.5);
      if (scene.lecture && Math.random() < (s < 3 ? 0.3 : 0.06)) scene.bulles(1, pose.x + 0.8, pose.y + 0.7);
    }
  },
});
