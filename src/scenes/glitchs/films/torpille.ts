import { borner, entre, lisser, melanger, rebondir } from "../outils";
import { TAILLE_NUNURE } from "../reglages";
import type { CreerFilm } from "./types";

const { PI } = Math;
/** Profondeur atteinte et durée du lancer, pour chacun des trois paliers. */
const PROFONDEURS = [2.9, 5, 7.3];
const DUREES_LANCER = [4.1, 5, 7.4];
/** Vitesse de sortie de l'eau, pour les deux paliers qui retombent. */
const ELANS = [
  [3.9, 7.2],
  [6.2, 14.5],
];
const GRAVITE = 9.2;

const CHARGE = 0.95;
const POUSSEE = 0.5;

/** Le Nunure vise le fond, plonge, se redresse et file sur son Vogueur. Le palier choisi change la fin. */
export const torpille: CreerFilm = (scene) => {
  const planche = scene.ajouterModele("planche", false);
  const durees = [2.1, 2.1, 1.5, 6];
  const X = { depart: -7.6, fond: -5.6, lancer: -4.6 };

  return {
    durees,
    poses: [1.7, 1.2, 1.2, 1.35],
    jouer(etape, s, pose, instant) {
      const palier = scene.palier;
      const fond = -PROFONDEURS[palier];
      durees[3] = DUREES_LANCER[palier];
      planche.visible = false;
      pose.noir = etape === 0 ? 1 - entre(0, 0.35, s) : 0;

      if (etape === 0) {
        const k = entre(0.5, 1.8, s);
        pose.x = X.depart;
        pose.y = scene.surface(X.depart);
        pose.rz = melanger(0.06, -0.85, k);
        pose.teteZ = melanger(0.12, -0.55, k);
        pose.nage = 0.28;
        pose.cadence = 6;
      }

      if (etape === 1) {
        const k = lisser(s / durees[1]);
        pose.x = melanger(X.depart, X.fond, k);
        pose.y = melanger(scene.surface(X.depart), fond, k);
        pose.rz = melanger(-0.85, -1.05, Math.sin(k * PI));
        pose.teteZ = -0.55 * (1 - k * 0.6);
        pose.nage = 0.75;
        pose.cadence = 13;
        pose.suivi = 0.35;
        if (instant(1, 0.25)) scene.eclabousser(X.depart, 0.5);
        if (Math.random() < 0.45 && scene.lecture) scene.bulles(1, pose.x - 0.6, pose.y + 0.9);
      }

      if (etape === 2) {
        const k = rebondir(s / 0.9);
        pose.x = melanger(X.fond, X.lancer, lisser(s / durees[2]));
        pose.y = fond;
        pose.rz = melanger(-0.85, 0, k);
        pose.teteZ = melanger(-0.22, 0, k);
        pose.ry = -0.75 * Math.sin(borner((s - 0.55) / 0.85) * PI);
        pose.nage = 0.25;
        pose.cadence = 5;
        pose.suivi = 0.4;
      }

      if (etape === 3) {
        planche.visible = true;
        const apparition = rebondir(s / 0.35);
        if (s < CHARGE) charger(s / CHARGE);
        else if (s < CHARGE + POUSSEE) pousser((s - CHARGE) / POUSSEE);
        else voler(s - CHARGE - POUSSEE);

        // La planche reste sous les pattes.
        planche.position.set(
          pose.x + Math.sin(pose.rz) * 1.2 * TAILLE_NUNURE,
          pose.y - Math.cos(pose.rz) * 1.2 * TAILLE_NUNURE,
          0,
        );
        planche.rotation.order = "YZX";
        planche.rotation.set(0, -0.42 + pose.ry, pose.rz);
        planche.scale.setScalar(Math.max(0.01, apparition) * TAILLE_NUNURE * 0.92);
        if (pose.rx) {
          planche.position.x += Math.sin(scene.horloge) * 0.3;
          planche.position.y -= 0.5;
          planche.rotation.x = pose.rx * 1.6;
        }
      }

      function charger(k: number) {
        pose.x = X.lancer - 0.5 * k;
        pose.y = fond + Math.sin(scene.horloge * 60) * 0.05 * k;
        pose.ecrasement = 1 - 0.24 * entre(0.2, 1, k);
        pose.ecart = 0.35 * k;
        pose.teteZ = 0.1;
        pose.tremblement = k * 0.5;
        pose.suivi = 0.45;
        pose.distance = melanger(20.5, 17, k);
        if (scene.lecture) scene.bulles(k > 0.5 ? 3 : 1, pose.x - 2, fond - 0.6, 0, 0.9);
      }

      /** Une courbe de Bézier, du fond jusqu'à la surface. */
      function pousser(avancee: number) {
        const k = avancee * avancee;
        const xs = [X.lancer - 0.5, 0.8, 3];
        const ys = [fond, fond, 0];
        const point = (p: number[]) => (1 - k) ** 2 * p[0] + 2 * k * (1 - k) * p[1] + k * k * p[2];
        const pente = (p: number[]) => 2 * (1 - k) * (p[1] - p[0]) + 2 * k * (p[2] - p[1]);
        pose.x = point(xs);
        pose.y = point(ys);
        pose.rz = Math.atan2(pente(ys), pente(xs));
        pose.ecrasement = 0.8;
        pose.ecart = 0.5;
        pose.visee = -0.3;
        pose.suivi = 0.6;
        pose.distance = 17;
        pose.langue = 0.5;
        if (scene.lecture) scene.bulles(5, pose.x - 1.6, pose.y - 0.4, 0, 1.2);
      }

      function voler(v: number) {
        if (instant(3, CHARGE + POUSSEE)) scene.eclabousser(3, 1.35);
        pose.ecart = 0.55 * (1 + Math.sin(scene.horloge * 14) * 0.15);
        pose.ecrasement = melanger(1.22, 1, borner(v * 2));
        pose.visee = -0.25;
        pose.suivi = 1;
        pose.suiviY = 1;
        pose.langue = 0.3;
        if (palier < 2) retomber(v);
        else partirDansLEspace(v);
      }

      function retomber(v: number) {
        const [vx, vy] = ELANS[palier];
        const chute = (2 * vy) / GRAVITE;
        pose.x = 3 + vx * v;
        pose.y = vy * v - (GRAVITE / 2) * v * v;
        pose.rz = Math.atan2(vy - GRAVITE * v, vx) + (palier ? -2 * PI * lisser(v / chute) : 0);
        pose.distance = palier ? 17 : 19;
        pose.suivi = palier ? 0.95 : 0.4;
        pose.suiviY = palier ? 0.92 : 0.35;
        if (v > chute) {
          const apres = v - chute;
          pose.x = 3 + vx * chute;
          pose.y = scene.surface(pose.x) - 0.9 * Math.exp(-apres * 3) * Math.cos(apres * 6);
          pose.rz = 0.1;
          pose.nage = 0.3;
          planche.visible = palier === 0;
        }
        if (!palier && instant(3, CHARGE + POUSSEE + chute)) scene.eclabousser(3 + vx * chute, 1);
        if (palier) pose.noir = entre(chute - 0.35, chute - 0.02, v);
      }

      function partirDansLEspace(v: number) {
        const k = 1 - Math.exp(-v * 1.15);
        const derive = Math.max(0, v - 1.6);
        const fin = durees[3] - CHARGE - POUSSEE;
        pose.x = 3 + 9 * k;
        pose.y = 46 * k;
        pose.rz = melanger(1.2, 0.35, entre(0.8, 2.4, v)) - derive * 0.55;
        pose.rx = derive * 0.3;
        pose.ry = -0.6 * entre(1.4, 2.6, v);
        pose.espace = entre(0.55, 1.5, v);
        pose.distance = melanger(17, 9.5, entre(1, 2.8, v));
        pose.nage = 0.25 * entre(1.8, 2.6, v);
        pose.cadence = 3;
        pose.noir = entre(fin - 0.5, fin - 0.05, v);
      }
    },
  };
};
