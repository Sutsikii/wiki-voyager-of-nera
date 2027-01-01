import * as THREE from "three";
import { mouvementReduit } from "../../lib/preferences";
import { creerDecor, type Decor } from "./decor";
import type { CreerFilm, Film, Pose } from "./films/types";
import { vague } from "./mer";
import { creerNunure, type Nunure } from "./nunure";
import { borner, melanger } from "./outils";
import { Particules, type Particule } from "./Particules";
import { TAILLE_NUNURE } from "./reglages";
import type { NomModele, Ressources } from "./ressources";

/** Position et vitesse d'un ressort. */
type Ressort = [position: number, vitesse: number];

const DENSITE_MAX = 1.75;

const poseDeDepart = (): Pose => ({
  x: 0,
  y: 0,
  z: 0,
  rx: 0,
  ry: 0,
  rz: 0,
  ecrasement: 1,
  nage: 0,
  cadence: 9,
  teteZ: 0,
  teteY: 0,
  ecart: 0,
  visee: 0,
  langue: 0,
  suivi: 0.3,
  distance: 20.5,
  hauteur: 0,
  tremblement: 0,
  espace: 0,
  noir: 0,
});

interface Options {
  /** L'élément qui reçoit la toile. */
  cadre: HTMLElement;
  ressources: Ressources;
  creerFilm: CreerFilm;
  /** Prévient quand le film passe à une autre étape. */
  surEtape: (etape: number) => void;
  /** Demande à la boucle d'animation de tourner. */
  lancer: () => void;
}

/** Un glitch rejoué en 3D : son décor, son film, sa caméra. */
export class Scene {
  readonly cadre: HTMLElement;
  readonly ressources: Ressources;
  readonly decor: THREE.Scene;

  /** Le film avance-t-il tout seul ? */
  lecture = !mouvementReduit;
  /** La scène est-elle à l'écran ? */
  visible = false;
  /** Palier choisi, pour les glitchs qui en ont. */
  palier = 2;
  etape = -1;
  /** Temps écoulé depuis la création, sans jamais revenir en arrière : il anime l'eau. */
  horloge = Math.random() * 9;

  private readonly toile = document.createElement("canvas");
  private readonly contexte = this.toile.getContext("2d");
  private readonly camera = new THREE.PerspectiveCamera(34, 2, 0.5, 220);
  private readonly fond: Decor;
  private readonly nunure: Nunure;
  private readonly particules: Particules;
  private readonly film: Film;
  private readonly surEtape: Options["surEtape"];
  private readonly lancer: Options["lancer"];
  private readonly observateurs: { disconnect(): void }[];

  /** Instant du film, en secondes. */
  private temps = 0;
  /** Angles de vue : voulus par le joueur, puis atteints en douceur. */
  private vise: [number, number] = [0, 0];
  private tour: [number, number] = [0, 0];
  private cadrage: { x: number; y: number; distance: number } | null = null;
  private readonly langue: Ressort = [0, 0];
  private readonly antennes: Ressort = [0, 0];
  private readonly elan = { x: 0, y: 0, vx: 0, vy: 0 };

  constructor({ cadre, ressources, creerFilm, surEtape, lancer }: Options) {
    this.cadre = cadre;
    this.ressources = ressources;
    this.surEtape = surEtape;
    this.lancer = lancer;
    this.fond = creerDecor(ressources);
    this.decor = this.fond.scene;
    this.nunure = creerNunure(ressources);
    this.decor.add(this.nunure.groupe);
    this.particules = new Particules(ressources.textures.bulle);
    this.decor.add(this.particules.points);

    this.toile.className = "toile3d";
    cadre.append(this.toile);
    this.film = creerFilm(this);
    this.ecouterPointeur();

    const presence = new IntersectionObserver(
      (entrees) => {
        this.visible = entrees[0].isIntersecting;
        if (!this.visible) return;
        if (this.lecture) this.lancer();
        else this.dessiner();
      },
      { rootMargin: "80px" },
    );
    presence.observe(cadre);
    const taille = new ResizeObserver(() => {
      this.ajusterTaille();
      if (!this.lecture) this.dessiner();
    });
    taille.observe(cadre);
    this.observateurs = [presence, taille];
    this.ajusterTaille();
  }

  arreter() {
    this.observateurs.forEach((o) => o.disconnect());
    this.toile.remove();
  }

  // ----- Pour les films -----

  ajouterModele(nom: NomModele, visible = true): THREE.Mesh {
    const modele = new THREE.Mesh(this.ressources.formes[nom], this.ressources.matieres[nom]);
    modele.visible = visible;
    this.decor.add(modele);
    return modele;
  }

  /** Hauteur à laquelle le Nunure flotte. */
  surface(x: number): number {
    return vague(x, 0, this.horloge) - 0.25;
  }

  particule(particule: Particule) {
    this.particules.ajouter(particule);
  }

  bulles(nombre: number, x: number, y: number, z = 0, etendue = 0.5) {
    const autour = (centre: number) => centre + (Math.random() - 0.5) * etendue;
    for (let i = 0; i < nombre; i++)
      this.particule({
        sorte: "bulle",
        x: autour(x),
        y: autour(y),
        z: autour(z),
        vy: 1.2 + Math.random() * 1.4,
        taille: 0.1 + Math.random() * 0.22,
        duree: 2.6,
      });
  }

  eclabousser(x: number, force = 1) {
    this.fond.uniformes.plouf.value.set(x, 0, this.horloge, Math.min(1.4, force));
    for (let i = 0; i < 34 * force; i++) {
      const angle = Math.random() * 6.3;
      const elan = 1 + Math.random() * 2.4;
      this.particule({
        x,
        y: 0.1,
        z: 0,
        vx: Math.cos(angle) * elan,
        vz: Math.sin(angle) * elan * 0.7,
        vy: 2.5 + Math.random() * 5 * force,
        taille: 0.12 + Math.random() * 0.26,
        duree: 1.3,
      });
    }
  }

  // ----- Lecture -----

  /** Va au début d'une étape, ou sur sa pose si le film est arrêté. */
  aller(etape: number) {
    const enMarche = this.lecture && !mouvementReduit;
    this.temps = this.debutDe(etape) + (enMarche ? 0.001 : this.film.poses[etape]);
    this.etape = -1;
    this.cadrage = null;
    this.particules.effacer();
    this.dessiner();
    if (this.lecture) this.lancer();
  }

  /** Avance le film de `dt` secondes, puis dessine. */
  dessiner(dt = 0) {
    const pose = this.avancerFilm(dt);
    this.placerNunure(pose, dt);
    this.animerDecor(pose, dt);
    this.placerCamera(pose, dt);
    this.fond.uniformes.t.value = this.horloge;
    this.cadre.style.setProperty("--espace", pose.espace.toFixed(3));
    this.cadre.style.setProperty("--noir", pose.noir.toFixed(3));
    this.copierSurLaToile();
  }

  private debutDe(etape: number): number {
    return this.film.durees.slice(0, etape).reduce((a, b) => a + b, 0);
  }

  private avancerFilm(dt: number): Pose {
    const { durees } = this.film;
    const avant = this.temps;
    this.temps += dt;
    this.horloge += dt;
    if (this.temps >= this.debutDe(durees.length)) {
      this.temps = 0;
      this.cadrage = null;
      this.particules.effacer({ saufBulles: true });
    }
    let etape = 0;
    let seconde = this.temps;
    while (etape < durees.length - 1 && seconde >= durees[etape]) seconde -= durees[etape++];
    if (etape !== this.etape) {
      this.etape = etape;
      this.surEtape(etape);
    }
    const pose = poseDeDepart();
    this.film.jouer(etape, seconde, pose, (e, s) => {
      const instant = this.debutDe(e) + s;
      return dt > 0 && avant < instant && this.temps >= instant;
    });
    return pose;
  }

  private placerNunure(pose: Pose, dt: number) {
    const { groupe, os } = this.nunure;
    const t = this.horloge;
    groupe.position.set(pose.x, pose.y, pose.z);
    groupe.rotation.set(pose.rx, pose.ry - 0.42, pose.rz);
    // Tassé en hauteur, il s'élargit d'autant.
    const largeur = (1 / Math.sqrt(pose.ecrasement)) * TAILLE_NUNURE;
    groupe.scale.set(largeur, pose.ecrasement * TAILLE_NUNURE, largeur);

    this.animerRessorts(pose, dt);
    const { nage, ecart, visee } = pose;
    const rythme = t * pose.cadence;
    const battement = Math.sin(rythme) * nage;
    os.langue.rotation.set(Math.sin(t * 3) * 0.1, Math.sin(t * 2.3) * 0.12, this.langue[0]);
    os.antenneG.rotation.z = this.antennes[0] + Math.sin(t * 2.6) * 0.1;
    os.antenneD.rotation.z = this.antennes[0] + Math.sin(t * 2.6 + 1) * 0.1;
    os.antenneG.rotation.x = Math.sin(t * 2) * 0.08;
    os.antenneD.rotation.x = -Math.sin(t * 2.2) * 0.08;
    os.avantG.rotation.set(ecart, 0, battement + visee);
    os.avantD.rotation.set(-ecart, 0, -battement + visee);
    os.arriereG.rotation.set(ecart * 0.8, 0, -battement - visee);
    os.arriereD.rotation.set(-ecart * 0.8, 0, battement - visee);
    os.queue.rotation.set(0, Math.sin(t * (3 + nage * 6)) * (0.22 + nage * 0.3), Math.sin(t * 2) * 0.08);
    os.tete.rotation.set(0, pose.teteY, pose.teteZ + Math.sin(t * 1.7) * 0.03);
    os.corps.rotation.set(Math.sin(rythme) * nage * 0.06, Math.sin(rythme * 0.5) * nage * 0.08, 0);
  }

  /** Langue et antennes traînent derrière le mouvement. */
  private animerRessorts(pose: Pose, dt: number) {
    const { elan } = this;
    if (dt > 0) {
      const vx = (pose.x - elan.x) / dt;
      const vy = (pose.y - elan.y) / dt;
      // Au-delà, le Nunure a changé de place d'un coup : ce n'est pas un mouvement.
      if (Math.abs(vx) + Math.abs(vy) < 90) {
        elan.vx = melanger(elan.vx, vx, Math.min(1, dt * 12));
        elan.vy = melanger(elan.vy, vy, Math.min(1, dt * 12));
      }
    }
    elan.x = pose.x;
    elan.y = pose.y;
    if (!dt) return;
    const cos = Math.cos(pose.rz);
    const sin = Math.sin(pose.rz);
    const enAvant = elan.vx * cos + elan.vy * sin;
    const versLeHaut = -elan.vx * sin + elan.vy * cos;
    const pas = Math.min(dt, 0.033);
    const tirer = (ressort: Ressort, but: number, raideur: number, frein: number) => {
      ressort[1] += ((but - ressort[0]) * raideur - ressort[1] * frein) * pas;
      ressort[0] += ressort[1] * pas;
    };
    tirer(this.langue, borner(-versLeHaut * 0.16 - enAvant * 0.05, -1.1, 1.2) + pose.langue, 90, 7);
    tirer(this.antennes, borner(enAvant * 0.07, -0.5, 1.1), 70, 6);
  }

  private animerDecor(pose: Pose, dt: number) {
    const t = this.horloge;
    this.fond.nuages.forEach((nuage, i) => {
      nuage.material.opacity = 0.92 * (1 - pose.espace);
      nuage.position.x += dt * (0.12 + (i % 3) * 0.05);
    });
    this.fond.algues.forEach((algue, i) => {
      algue.rotation.z = Math.sin(t * 1.1 + i) * 0.1;
      algue.rotation.x = Math.sin(t * 0.8 + i * 2) * 0.06;
    });
    this.particules.avancer(dt, t);
  }

  /** Vue d'ensemble, qui suit le Nunure quand il décolle. */
  private placerCamera(pose: Pose, dt: number) {
    const { suivi } = pose;
    const cadrage = (this.cadrage ??= { x: 0, y: -4.1, distance: pose.distance });
    const deTresPres = suivi > 0.8;
    const k = dt ? Math.min(1, dt * (deTresPres ? 14 : 3)) : 1;
    const avance = deTresPres ? borner(this.elan.vy * 0.075, -1.5, 3) : 0;
    const y = melanger(-4.1, pose.y, borner(pose.suiviY ?? suivi * 0.8)) + pose.hauteur + avance;
    cadrage.x = melanger(cadrage.x, pose.x * suivi, k);
    cadrage.y = melanger(cadrage.y, y, k);
    cadrage.distance = melanger(cadrage.distance, pose.distance, k);

    const kTour = dt ? Math.min(1, dt * 8) : 1;
    this.tour = [melanger(this.tour[0], this.vise[0], kTour), melanger(this.tour[1], this.vise[1], kTour)];

    const proportions = this.toile.width / this.toile.height;
    // Sur un écran étroit, on recule pour garder toute la scène.
    const distance = cadrage.distance * Math.max(1, 1.75 / proportions);
    const lacet = 0.16 + this.tour[0] + Math.sin(this.horloge * 0.25) * 0.05;
    const elevation = 0.16 + this.tour[1];
    const secousse = pose.tremblement * Math.sin(this.horloge * 70) * 0.16;
    this.camera.aspect = proportions;
    this.camera.position.set(
      cadrage.x + Math.sin(lacet) * Math.cos(elevation) * distance,
      cadrage.y + Math.sin(elevation) * distance + secousse,
      Math.cos(lacet) * Math.cos(elevation) * distance,
    );
    this.camera.lookAt(cadrage.x, cadrage.y + secousse, 0);
    this.camera.updateProjectionMatrix();
  }

  private copierSurLaToile() {
    const { width: largeur, height: hauteur } = this.toile;
    const { rendu } = this.ressources;
    const source = rendu.domElement;
    if (source.width < largeur || source.height < hauteur)
      rendu.setSize(Math.max(largeur, source.width), Math.max(hauteur, source.height), false);
    const bas = source.height - hauteur;
    rendu.setScissorTest(true);
    rendu.setViewport(0, bas, largeur, hauteur);
    rendu.setScissor(0, bas, largeur, hauteur);
    rendu.clear();
    rendu.render(this.decor, this.camera);
    this.contexte?.clearRect(0, 0, largeur, hauteur);
    this.contexte?.drawImage(source, 0, 0, largeur, hauteur, 0, 0, largeur, hauteur);
  }

  private ajusterTaille() {
    const densite = Math.min(devicePixelRatio, DENSITE_MAX);
    this.toile.width = Math.round(this.cadre.clientWidth * densite) || 2;
    this.toile.height = Math.round(this.cadre.clientHeight * densite) || 2;
    this.particules.mettreALEchelle(this.toile.height);
  }

  /** On tourne autour de la scène en glissant. */
  private ecouterPointeur() {
    let prise: { x: number; y: number; lacet: number; elevation: number } | null = null;
    this.toile.addEventListener("pointerdown", (e) => {
      prise = { x: e.clientX, y: e.clientY, lacet: this.vise[0], elevation: this.vise[1] };
      this.toile.setPointerCapture(e.pointerId);
    });
    this.toile.addEventListener("pointermove", (e) => {
      if (!prise) return;
      this.vise = [
        borner(prise.lacet - (e.clientX - prise.x) * 0.006, -0.95, 0.95),
        borner(prise.elevation + (e.clientY - prise.y) * 0.004, -0.2, 0.6),
      ];
      if (!this.lecture) this.dessiner();
    });
    for (const fin of ["pointerup", "pointercancel"])
      this.toile.addEventListener(fin, () => {
        prise = null;
      });
  }
}
