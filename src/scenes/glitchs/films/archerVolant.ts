import * as THREE from "three";
import { borner, entre, lisser, melanger, rebondir } from "../outils";
import type { CreerFilm } from "./types";

const OURSIN_X = 7.4;
const ARCHER = { x: -4.2, y: 4.3 };
/** La flèche part au milieu du troisième temps, et vole pendant `VOL` secondes. */
const LACHER = 1.05;
const VOL = 0.75;
const APPUI = 0.28;
const RETOMBEE = 0.42;

/** Le Nunure saute, tire à l'arc en l'air et fait exploser un oursin. */
export const archerVolant: CreerFilm = (scene) => {
  const durees = [2.4, 1, 1.75, 3.1];
  const oursin = scene.ajouterModele("oursin");
  const arc = scene.ajouterModele("arc", false);
  const fleche = scene.ajouterModele("fleche", false);
  const flash = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: scene.ressources.textures.lueur,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    }),
  );
  flash.visible = false;
  flash.renderOrder = 6;
  scene.decor.add(flash);

  /** Place la flèche sur sa trajectoire en cloche, de l'archer (v = 0) à l'oursin (v = 1). */
  const placerFleche = (avancee: number, yArcher: number, yOursin: number) => {
    const v = borner(avancee);
    const [ax, ay] = [-0.3, yArcher + 0.35];
    const [bx, by] = [OURSIN_X - 0.3, yOursin + 0.2];
    const cloche = 1.1 * 4;
    fleche.position.set(melanger(ax, bx, v), melanger(ay, by, v) + cloche * v * (1 - v), melanger(1.5, 0, v));
    fleche.rotation.set(0, 0, Math.atan2(by - ay + cloche * (1 - 2 * v), bx - ax));
  };

  const exploser = (yOursin: number) => {
    scene.eclabousser(OURSIN_X, 1.4);
    for (let k = 0; k < 46; k++) {
      const angle = Math.random() * 6.3;
      const z = Math.random() * 2 - 1;
      const force = 3 + Math.random() * 6;
      const plat = Math.sqrt(1 - z * z);
      // Un éclat violet de coquille pour deux gerbes de feu, orange ou rouge.
      const teinte = k % 3;
      const [r, v, b] = teinte === 0 ? [0.42, 0.25, 0.5] : teinte === 1 ? [1, 0.72, 0.16] : [1, 0.42, 0.16];
      scene.particule({
        sorte: teinte ? "feu" : "goutte",
        x: OURSIN_X,
        y: yOursin + 0.3,
        z: 0,
        vx: Math.cos(angle) * force * plat,
        vy: Math.sin(angle) * force * 0.8 + 2,
        vz: z * force * 0.6,
        taille: 0.3 + Math.random() * 0.4,
        duree: 0.9 + Math.random() * 0.5,
        couleur: [r, v, b],
      });
    }
  };

  return {
    durees,
    poses: [1.2, 0.9, 0.95, 0.45],
    jouer(etape, s, pose, instant) {
      const { x: X, y: Y } = ARCHER;
      const yOursin = scene.surface(OURSIN_X) + 0.1;
      pose.noir = etape === 0 ? 1 - entre(0, 0.3, s) : etape === 3 ? entre(2.65, 3.05, s) : 0;
      pose.suivi = 0.2;
      pose.hauteur = 3.4;
      pose.distance = 21;
      arc.visible = fleche.visible = flash.visible = false;
      oursin.visible = true;
      oursin.position.set(OURSIN_X, yOursin, 0);
      oursin.rotation.set(scene.horloge * 0.3, scene.horloge * 0.5, 0);
      oursin.scale.setScalar(1.45 + Math.sin(scene.horloge * 5) * 0.03);

      if (etape === 0) {
        const k = s / durees[0];
        pose.x = melanger(-10, X, 1 - (1 - k) ** 2);
        pose.y = scene.surface(pose.x) + 0.1;
        pose.rz = 0.08;
        pose.nage = 0.7 * (1 - k * 0.5);
        pose.cadence = 11;
        if (scene.lecture && Math.random() < 0.25)
          scene.particule({
            x: pose.x - 1.6,
            y: 0.1,
            z: 0,
            vx: -1,
            vy: 2 + Math.random() * 1.5,
            vz: Math.random() - 0.5,
            taille: 0.16,
            duree: 0.8,
          });
      }

      if (etape === 1) {
        const seTasse = s < APPUI;
        const u = borner((s - APPUI) / (durees[1] - APPUI));
        pose.x = X;
        pose.ecrasement = seTasse ? 1 - 0.35 * lisser(s / APPUI) : melanger(1.32, 1, lisser(u * 1.4));
        pose.y = seTasse
          ? scene.surface(X) + 0.1 - 0.45 * lisser(s / APPUI)
          : melanger(-0.2, Y, 1 - (1 - u) ** 2.2);
        pose.rz = 0.35 * Math.sin(u * Math.PI);
        pose.ecart = 0.5 * u;
        if (instant(1, APPUI)) scene.eclabousser(X, 1);
      }

      if (etape === 2) {
        const parti = s >= LACHER;
        const tension = borner((s - 0.45) / 0.5);
        const apparition = Math.max(0.01, rebondir((s - 0.15) / 0.35));
        pose.x = X - (parti ? 0.35 * Math.exp(-(s - LACHER) * 5) : 0);
        pose.y = Y - 0.5 * (s / durees[2]) ** 3 + Math.sin(s * 9) * 0.05;
        pose.nage = 0.95;
        pose.cadence = 24;
        pose.rz = 0.1;
        pose.teteZ = -0.12;
        pose.langue = 0.35;

        arc.visible = s > 0.15;
        arc.position.set(pose.x + 3.75, pose.y + 0.35, 1.5);
        arc.scale.set(
          1.45 * apparition * (1 + tension * (parti ? 0 : 0.5)),
          1.45 * apparition * (1 - tension * (parti ? 0 : 0.1)),
          1.45 * apparition,
        );
        arc.rotation.set(0, 0, -0.12);

        fleche.visible = s > 0.35;
        if (parti) placerFleche((s - LACHER) / VOL, pose.y, yOursin);
        else {
          fleche.scale.setScalar(1.5);
          fleche.position.set(pose.x + 3.9 - tension * 0.7, pose.y + 0.35, 1.5);
          fleche.rotation.set(0, 0, -0.12);
        }
      }

      if (etape === 3) {
        const impact = LACHER + VOL - durees[2];
        const tombe = s < RETOMBEE;
        const apres = s - RETOMBEE;
        pose.x = X;
        pose.y = tombe
          ? melanger(Y - 0.5, -0.1, (s / RETOMBEE) ** 2)
          : scene.surface(X) - 1.5 * Math.exp(-apres * 2.4) * Math.cos(apres * 5 - 0.5) + 0.1;
        pose.rz = tombe ? -0.25 : 0.12 * entre(1, 1.6, s);
        pose.ecart = 0.6 * (1 - entre(RETOMBEE, RETOMBEE + 0.5, s));
        pose.nage = 0.3;
        pose.ry = -0.7 * entre(1.2, 1.8, s);
        pose.langue = 0.2;
        if (instant(3, RETOMBEE)) scene.eclabousser(X, 1.1);

        if (s < impact) {
          fleche.visible = true;
          placerFleche((durees[2] - LACHER + s) / VOL, Y - 0.4, yOursin);
        } else {
          const v = s - impact;
          oursin.visible = false;
          flash.visible = v < 0.55;
          flash.position.set(OURSIN_X, yOursin + 0.3, 0);
          flash.scale.setScalar(2 + 11 * (1 - Math.exp(-v * 9)));
          flash.material.opacity = borner(1 - v / 0.5);
          pose.tremblement = Math.exp(-v * 5) * 2.2;
        }
        if (instant(3, Math.max(0.001, impact))) exploser(yOursin);
      }
    },
  };
};
