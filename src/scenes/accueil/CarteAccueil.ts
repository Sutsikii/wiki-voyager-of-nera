/*
 * La carte de l'accueil : une mer animée (WebGL) et des îles composées avec les décors du jeu,
 * © Treehouse Games, avec leur accord. Tout ce qu'elle fait est aussi possible avec le menu et la recherche.
 */
import * as THREE from "three";
import { image } from "../../lib/images";
import { mouvementReduit } from "../../lib/preferences";
import { ecrireStockage, lireStockage } from "../../lib/stockage";
import { ambiances, enregistrerHeure, TEINTES, type Heure, type Teinte } from "./heures";
import { BOUTEILLE, iles, LUISEILLES, TOURBILLON } from "./iles";
import { MER_FRAGMENT, MER_VERTEX } from "./mer";

const TAU = Math.PI * 2;
const vecteur = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const borner = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** Le bateau est dessiné sous 24 angles, rangés sur 6 colonnes et 4 lignes. */
const ANGLES_DU_BATEAU = 24;
const COLONNES = 6;
const VITESSE = 9;
const NOMBRE_SILLAGE = 18;
/** Temps laissé à la caméra pour plonger vers l'île avant d'ouvrir la page. */
const DUREE_PLONGEE = 780;

/** Au-dessus de cette durée d'image moyenne, en millisecondes, on allège le dessin. */
const IMAGE_TROP_LENTE = 40;
const IMAGES_IGNOREES = 12;
const IMAGES_MESUREES = 50;

type Direction = "haut" | "bas" | "gauche" | "droite";
/** Touches physiques : ZQSD sur un clavier AZERTY, WASD sur un QWERTY. */
const TOUCHES: Record<string, Direction> = {
  KeyW: "haut",
  KeyS: "bas",
  KeyA: "gauche",
  KeyD: "droite",
  ArrowLeft: "gauche",
  ArrowRight: "droite",
};

const MOUETTE =
  '<svg viewBox="0 0 100 40"><path d="M50 26Q34 2 4 12 30 12 50 34 70 12 96 12 66 2 50 26z" fill="#fff"/></svg>';

interface Options {
  /** Toute la zone de la carte. Reçoit les classes « haut » (téléphone) et « zoom ». */
  hero: HTMLElement;
  /** Où ajouter la mer et les images. */
  decor: HTMLElement;
  /** Les liens des îles, dans l'ordre de iles.ts. */
  liens: HTMLAnchorElement[];
  heure: Heure;
  ouvrir: (page: string) => void;
  surLuiseilles: (nombre: number) => void;
}

export class CarteAccueil {
  private readonly hero: HTMLElement;
  private readonly liens: HTMLAnchorElement[];
  private readonly ouvrir: Options["ouvrir"];
  private readonly surLuiseilles: Options["surLuiseilles"];
  private heure: Heure;
  /** 0 le jour, 1 la nuit, entre les deux pendant le passage. */
  private nuit: number;

  private readonly rendu: THREE.WebGLRenderer;
  private readonly scene = new THREE.Scene();
  private readonly camera = new THREE.PerspectiveCamera(28, 1, 1, 420);
  private readonly calque = document.createElement("div");
  private readonly mer: THREE.ShaderMaterial;
  private readonly teintes: Record<Teinte, THREE.Color>;

  private largeur = 0;
  private hauteur = 0;
  /** Écran plus haut que large. */
  private portrait = false;
  private echelle = 1;

  private actif = false;
  private aLEcran = true;
  private animation = 0;
  private avant = 0;
  private temps = 0;
  private lent = false;
  private imagesVues = 0;
  private dureeMesuree = 0;

  /** x, z et rayon de chaque île, partagés avec le shader. */
  private readonly rivages = iles.map(() => vecteur());
  private readonly images: { cadre: HTMLElement; levee: number }[] = [];
  private survol = -1;

  private readonly bateau = document.createElement("div");
  private readonly place = vecteur();
  private cap = 0.5;
  private vitesse = 0;
  private roulis = 0;
  private cible: THREE.Vector3 | null = null;
  private readonly touches = new Set<Direction>();

  private readonly sillage: {
    maille: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
    vie: number;
  }[];
  private prochaineTrace = 0;
  private depuisTrace = 0;

  private readonly luiseilles: { image: HTMLImageElement; x: number; z: number }[];
  private readonly prises = lireStockage<number[]>("nera-perles", []);
  private readonly poissons: {
    image: HTMLImageElement;
    temps: number;
    x: number;
    z: number;
    visible: boolean;
  }[];
  private readonly mouettes: HTMLElement[];
  private readonly rua: HTMLImageElement;
  private readonly etoiles: THREE.Mesh<THREE.BoxGeometry, THREE.MeshBasicMaterial>[];

  /** Position de repos de la caméra. */
  private readonly repos = vecteur();
  private readonly plongee = { ile: -1, vers: vecteur(), but: 0, avancee: 0 };
  private depart: number | undefined;
  private readonly pointeur = { x: 0, y: 0, suiviX: 0, suiviY: 0 };

  private readonly rayon = new THREE.Raycaster();
  private readonly plan = new THREE.Plane(vecteur(0, 1, 0), 0);
  private readonly regard = vecteur();
  private readonly tampon = vecteur();

  /** Lève une erreur si le navigateur n'a pas WebGL. */
  constructor({ hero, decor, liens, heure, ouvrir, surLuiseilles }: Options) {
    this.hero = hero;
    this.liens = liens;
    this.ouvrir = ouvrir;
    this.surLuiseilles = surLuiseilles;
    this.heure = heure;
    this.nuit = heure === "nuit" ? 1 : 0;
    this.rendu = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    this.rendu.domElement.setAttribute("aria-hidden", "true");
    this.calque.id = "calque";
    this.calque.setAttribute("aria-hidden", "true");
    decor.append(this.rendu.domElement, this.calque);

    this.teintes = Object.fromEntries(
      TEINTES.map((nom) => [nom, new THREE.Color(ambiances[heure][nom])]),
    ) as Record<Teinte, THREE.Color>;
    this.mer = this.creerMer();

    iles.forEach((_, i) => {
      const cadre = document.createElement("div");
      cadre.className = "ile3d";
      cadre.append(this.creerImage(`carte/${heure}-${i}.webp`, ""));
      this.calque.append(cadre);
      this.images.push({ cadre, levee: 0 });
    });
    this.bateau.className = "bat3d";
    this.calque.append(this.bateau);
    this.changerVoile();
    this.sillage = this.creerSillage();

    this.poissons = [0, 1, 2].map((i) => {
      const poisson = this.ajouterImage("poisson");
      poisson.hidden = true;
      return { image: poisson, temps: i * 2.3, x: 0, z: 0, visible: false };
    });
    this.mouettes = [0, 1, 2].map(() => {
      const mouette = document.createElement("div");
      mouette.className = "mouette";
      mouette.innerHTML = MOUETTE;
      mouette.style.zIndex = "5000";
      this.calque.append(mouette);
      return mouette;
    });
    this.rua = this.ajouterImage("rua", "rua3d");
    this.rua.style.zIndex = "5001";
    this.etoiles = this.creerEtoiles();
    this.luiseilles = LUISEILLES.large.map(() => ({
      image: this.ajouterImage("luiseille", "perle3d"),
      x: 0,
      z: 0,
    }));

    this.ecouter();
    surLuiseilles(this.prises.length);
  }

  montrer() {
    this.actif = true;
    this.annulerDepart();
    this.poser();
    this.lancer();
    if (mouvementReduit) this.dessiner(0.6);
  }

  cacher() {
    this.actif = false;
  }

  changerHeure(heure: Heure) {
    if (heure === this.heure) return;
    this.heure = heure;
    enregistrerHeure(heure);
    this.changerVoile();
    // La nouvelle image arrive en fondu sur l'ancienne.
    this.images.forEach(({ cadre }, i) => {
      const nouvelle = this.creerImage(`carte/${heure}-${i}.webp`, "vient");
      nouvelle.onload = () => {
        cadre.append(nouvelle);
        void nouvelle.offsetWidth; // Sans cette lecture, le navigateur sauterait le fondu.
        nouvelle.classList.remove("vient");
        setTimeout(() => {
          while (cadre.contains(nouvelle) && cadre.firstChild !== nouvelle) cadre.firstChild?.remove();
        }, 900);
      };
    });
    if (mouvementReduit) {
      this.dessiner(1);
      this.dessiner(1);
    }
  }

  // ----- Construction -----

  private creerImage(chemin: string, classe: string): HTMLImageElement {
    const img = new Image();
    img.alt = "";
    img.className = classe;
    img.decoding = "async";
    img.draggable = false;
    img.src = image(chemin);
    return img;
  }

  private ajouterImage(nom: string, classe = nom): HTMLImageElement {
    const img = this.creerImage(`carte/${nom}.webp`, classe);
    this.calque.append(img);
    return img;
  }

  private creerMer(): THREE.ShaderMaterial {
    let recues = 0;
    const texture = (nom: string) => {
      const t = new THREE.TextureLoader().load(image(`carte/eau-${nom}.webp`), () => {
        if (++recues < 2) return;
        this.mer.uniforms.ok.value = 1;
        if (mouvementReduit && this.actif) this.dessiner(0.016);
      });
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = 4;
      return t;
    };
    const ambiance = ambiances[this.heure];
    const { teintes } = this;
    const matiere = new THREE.ShaderMaterial({
      uniforms: {
        t: { value: 0 },
        ok: { value: 0 },
        I: { value: this.rivages },
        refl: { value: ambiance.forceReflet },
        ecl: { value: ambiance.forceEclats },
        rouge: { value: ambiance.rouge },
        soleil: { value: vecteur(0, 1, 0) },
        tache: { value: vecteur(0, 0, 9) },
        onde: { value: texture("onde") },
        fond: { value: texture("fond") },
        cA: { value: teintes.large },
        cB: { value: teintes.eau },
        cL: { value: teintes.ciel },
        cP: { value: teintes.lumiere },
        cV: { value: teintes.ecume },
        cS: { value: teintes.eclats },
      },
      vertexShader: MER_VERTEX,
      fragmentShader: MER_FRAGMENT,
    });
    this.scene.add(new THREE.Mesh(new THREE.PlaneGeometry(600, 600).rotateX(-Math.PI / 2), matiere));
    return matiere;
  }

  private creerSillage() {
    const toile = document.createElement("canvas");
    toile.width = toile.height = 64;
    const c = toile.getContext("2d");
    for (let i = 0; c && i < 90; i++) {
      const angle = i * 2.4;
      const distance = 8 + ((i * 37) % 17);
      c.fillStyle = `rgba(255,255,255,${0.12 + (i % 5) * 0.06})`;
      c.beginPath();
      c.arc(32 + Math.cos(angle) * distance, 32 + Math.sin(angle) * distance, 2 + (i % 4), 0, 7);
      c.fill();
    }
    const mousse = new THREE.CanvasTexture(toile);
    return Array.from({ length: NOMBRE_SILLAGE }, () => {
      const maille = new THREE.Mesh(
        new THREE.PlaneGeometry(1.5, 1.5).rotateX(-Math.PI / 2) as THREE.PlaneGeometry,
        new THREE.MeshBasicMaterial({
          map: mousse,
          color: "#ffffff",
          transparent: true,
          opacity: 0,
          depthWrite: false,
        }),
      );
      maille.position.y = 0.05;
      this.scene.add(maille);
      return { maille, vie: 0 };
    });
  }

  private creerEtoiles() {
    return Array.from({ length: 5 }, () => {
      const etoile = new THREE.Mesh(
        new THREE.BoxGeometry(3.4, 0.05, 0.05),
        new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 }),
      );
      etoile.rotation.y = 0.5;
      this.scene.add(etoile);
      return etoile;
    });
  }

  /** Sept luiseilles attrapées : la voile devient dorée. */
  private changerVoile() {
    const doree = this.prises.length >= LUISEILLES.large.length ? "-or" : "";
    this.bateau.style.backgroundImage = `url(${image(`carte/bat-${this.heure}${doree}.webp`)})`;
  }

  // ----- Souris, doigt et clavier -----

  private ecouter() {
    this.liens.forEach((lien, i) => {
      const survoler = () => (this.survol = i);
      const quitter = () => (this.survol = -1);
      lien.addEventListener("pointerenter", survoler);
      lien.addEventListener("pointerleave", quitter);
      lien.addEventListener("focus", survoler);
      lien.addEventListener("blur", quitter);
      lien.addEventListener("click", (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || mouvementReduit || this.lent) return;
        e.preventDefault();
        this.visiter(i);
      });
    });

    const toile = this.rendu.domElement;
    const placeDe = (e: MouseEvent): [number, number] => {
      const cadre = toile.getBoundingClientRect();
      return [(e.clientX - cadre.left) / this.largeur, (e.clientY - cadre.top) / this.hauteur];
    };
    toile.addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      const [x, y] = placeDe(e);
      this.pointeur.x = x - 0.5;
      this.pointeur.y = y - 0.5;
      this.survol = this.ileSous(this.auSol(x, y));
      toile.style.cursor = this.survol >= 0 ? "pointer" : "crosshair";
    });
    toile.addEventListener("pointerleave", () => {
      this.pointeur.x = this.pointeur.y = 0;
      this.survol = -1;
    });
    toile.addEventListener("click", (e) => {
      const sol = this.auSol(...placeDe(e));
      const ile = this.ileSous(sol);
      if (ile >= 0) return this.liens[ile].click();
      this.annulerDepart();
      this.cible = sol;
    });

    addEventListener("keydown", (e) => {
      const direction = TOUCHES[e.code];
      if (!direction || !this.actif || e.metaKey || e.ctrlKey || e.altKey) return;
      const ecrit = /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName ?? "");
      if (ecrit || document.querySelector("dialog[open]") || scrollY >= this.hauteur * 0.6) return;
      this.touches.add(direction);
      this.cible = null;
    });
    addEventListener("keyup", (e) => {
      const direction = TOUCHES[e.code];
      if (direction) this.touches.delete(direction);
    });
    addEventListener("blur", () => this.touches.clear());
    document.addEventListener("visibilitychange", () => this.lancer());

    new ResizeObserver(() => {
      const { clientWidth, clientHeight } = this.hero;
      // Sur téléphone, la barre d'adresse fait varier la hauteur d'un rien : on n'y touche pas.
      const change = clientWidth !== this.largeur || Math.abs(clientHeight - this.hauteur) > 2;
      if (!clientWidth || !change) return;
      this.poser();
      this.dessiner(0.016);
    }).observe(this.hero);
    new IntersectionObserver((entrees) => {
      this.aLEcran = entrees[0].isIntersecting;
      this.lancer();
    }).observe(this.hero);
  }

  private ileSous(sol: THREE.Vector3): number {
    return this.rivages.findIndex(
      (rivage) => Math.hypot(sol.x - rivage.x, sol.z + 0.6 - rivage.y) < Math.max(1.4, rivage.z) + 0.5,
    );
  }

  /** Le bateau part vers l'île et la caméra plonge, puis la page s'ouvre. Un second clic l'ouvre tout de suite. */
  private visiter(i: number) {
    this.annulerDepart();
    const { page } = iles[i];
    if (this.plongee.ile === i) return this.ouvrir(page);
    this.plongee.ile = i;
    const rivage = this.rivages[i];
    const distance = Math.max(0.6, rivage.z) * 1.15 + 1.2;
    const cote = vecteur(this.place.x - rivage.x, 0, this.place.z - rivage.y)
      .normalize()
      .multiplyScalar(distance);
    this.cible = vecteur(rivage.x + cote.x, 0, rivage.y + cote.z);
    this.plongee.vers.set(rivage.x, 0, rivage.y);
    this.plongee.but = 1;
    this.hero.classList.add("zoom");
    this.depart = window.setTimeout(() => {
      this.depart = undefined;
      this.ouvrir(page);
    }, DUREE_PLONGEE);
  }

  private annulerDepart() {
    clearTimeout(this.depart);
    this.depart = undefined;
  }

  // ----- Mise en place -----

  /** Le point de la mer sous une place de l'écran (de 0 à 1). */
  private auSol(x: number, y: number): THREE.Vector3 {
    this.rayon.setFromCamera({ x: x * 2 - 1, y: 1 - y * 2 }, this.camera);
    return this.rayon.ray.intersectPlane(this.plan, vecteur()) ?? vecteur();
  }

  private profondeurDe(z: number, avance = 0): string {
    return String(Math.round(z * 10) + 1000 + avance);
  }

  /** Place la caméra, les îles et le bateau selon la taille de l'écran. */
  private poser() {
    this.largeur = this.hero.clientWidth;
    this.hauteur = this.hero.clientHeight;
    if (!this.largeur) return;
    this.rendu.setPixelRatio(this.lent ? 1 : Math.min(devicePixelRatio, 1.5));
    this.rendu.setSize(this.largeur, this.hauteur, false);

    const proportions = this.largeur / this.hauteur;
    const portrait = (this.portrait = proportions < 1.05);
    this.camera.aspect = proportions;
    const recul = Math.max(portrait ? 2.1 : 1.05, (portrait ? 19.5 : 47) / (28.4 * proportions));
    this.repos.set(0, 41.5 * recul, 39.4 * recul);
    this.camera.position.copy(this.repos);
    this.camera.lookAt(0, 0, 0);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld();
    this.hero.classList.toggle("haut", portrait);

    const reflet = portrait ? this.auSol(0.5, 0.47) : this.auSol(0.17, 0.42);
    const versCamera = this.camera.position.clone().sub(reflet).normalize();
    this.mer.uniforms.soleil.value.set(-versCamera.x, versCamera.y, -versCamera.z);
    this.mer.uniforms.tache.value.set(reflet.x, reflet.z, portrait ? 7 : 11);

    this.echelle = portrait ? 0.95 : 1;
    iles.forEach((ile, i) => {
      const [x, y] = portrait ? ile.haut : ile.large;
      const sol = this.auSol(x, portrait ? y * 0.94 : y);
      const rayon = ile.rayon > 0 ? ile.rayon * this.echelle : ile.rayon;
      this.rivages[i].set(sol.x, sol.z, rayon);
      this.images[i].cadre.style.zIndex = this.profondeurDe(sol.z);
    });

    const depart = portrait ? this.auSol(0.5, 0.46) : this.auSol(0.355, 0.55);
    this.place.set(depart.x, 0, depart.z);
    this.cap = 0.5;
    this.cible = null;
    Object.assign(this.plongee, { ile: -1, but: 0, avancee: 0 });
    this.hero.classList.remove("zoom");

    const places = portrait ? LUISEILLES.haut : LUISEILLES.large;
    this.luiseilles.forEach((luiseille, i) => {
      const sol = this.auSol(...places[i]);
      luiseille.x = sol.x;
      luiseille.z = sol.z;
      luiseille.image.style.zIndex = this.profondeurDe(sol.z);
      luiseille.image.hidden = this.prises.includes(i);
    });
  }

  // ----- Animation -----

  private lancer() {
    if (!this.actif || !this.aLEcran || document.hidden || this.animation) return;
    if (mouvementReduit) return this.dessiner(0.016);
    this.avant = performance.now();
    this.animation = requestAnimationFrame((maintenant) => this.boucle(maintenant));
  }

  private boucle(maintenant: number) {
    this.animation = 0;
    const duree = maintenant - this.avant;
    this.avant = maintenant;
    this.mesurer(duree);
    this.dessiner(Math.min(0.05, duree / 1000 || 0.016));
    if (this.actif && this.aLEcran && !document.hidden)
      this.animation = requestAnimationFrame((suivant) => this.boucle(suivant));
  }

  /** Sur une machine lente, on baisse la définition et on ouvre les pages sans plongée. */
  private mesurer(duree: number) {
    if (this.lent || this.imagesVues >= IMAGES_MESUREES) return;
    if (++this.imagesVues <= IMAGES_IGNOREES) return;
    this.dureeMesuree += duree;
    const moyenne = this.dureeMesuree / (IMAGES_MESUREES - IMAGES_IGNOREES);
    if (this.imagesVues < IMAGES_MESUREES || moyenne <= IMAGE_TROP_LENTE) return;
    this.lent = true;
    this.rendu.setPixelRatio(0.75);
    this.rendu.setSize(this.largeur, this.hauteur, false);
  }

  /** Avance tout de `dt` secondes, puis dessine. */
  private dessiner(dt: number) {
    this.temps += dt;
    this.changerLumiere(dt);
    this.deplacerCamera(dt);
    this.animerIles(dt);
    this.deplacerBateau(dt);
    this.placerBateau();
    this.animerDecor(dt);
    this.placerEtiquettes();
    this.rendu.render(this.scene, this.camera);
  }

  /** Place une image de 100 px de côté pour qu'elle couvre `taille` unités du monde autour du point donné. */
  private placer(element: HTMLElement, x: number, y: number, z: number, taille: number, extra = "") {
    const point = this.tampon.set(x, y, z);
    const distance = point.clone().sub(this.camera.position).dot(this.regard);
    const champ = 2 * Math.tan((this.camera.fov * Math.PI) / 360) * distance;
    const echelle = ((this.hauteur / champ) * taille) / 100;
    point.project(this.camera);
    const gauche = (((point.x + 1) / 2) * this.largeur).toFixed(1);
    const haut = (((1 - point.y) / 2) * this.hauteur).toFixed(1);
    element.style.transform = `translate(${gauche}px,${haut}px) scale(${echelle.toFixed(4)}) translate(-50%,-50%)${extra}`;
  }

  private changerLumiere(dt: number) {
    const k = Math.min(1, dt * 2.4);
    const ambiance = ambiances[this.heure];
    for (const nom of TEINTES) this.teintes[nom].lerp(new THREE.Color(ambiance[nom]), k);
    this.nuit += ((this.heure === "nuit" ? 1 : 0) - this.nuit) * k;
    const { t, refl, ecl, rouge } = this.mer.uniforms;
    t.value = this.temps;
    refl.value += (ambiance.forceReflet - refl.value) * k;
    ecl.value += (ambiance.forceEclats - ecl.value) * k;
    rouge.value += (ambiance.rouge - rouge.value) * k;
  }

  /** Léger suivi du pointeur, puis plongée vers l'île choisie. */
  private deplacerCamera(dt: number) {
    const { pointeur, plongee, camera, repos, tampon } = this;
    const k = Math.min(1, dt * 3);
    pointeur.suiviX += (pointeur.x - pointeur.suiviX) * k;
    pointeur.suiviY += (pointeur.y - pointeur.suiviY) * k;
    plongee.avancee += (plongee.but - plongee.avancee) * Math.min(1, dt * 4.2);
    const z = plongee.avancee * 0.8;
    const { vers } = plongee;
    camera.position
      .set(repos.x + pointeur.suiviX * 3, repos.y, repos.z + pointeur.suiviY * 2)
      .lerp(tampon.set(vers.x, 11, vers.z + 10.4), z);
    camera.lookAt(
      vecteur(pointeur.suiviX * 1.2, 0, pointeur.suiviY).lerp(tampon.set(vers.x, 0.6, vers.z), z),
    );
    camera.updateMatrixWorld();
    camera.getWorldDirection(this.regard);
  }

  private animerIles(dt: number) {
    const t = this.temps;
    iles.forEach((ile, i) => {
      const dessin = this.images[i];
      dessin.levee += ((i === this.survol ? 1 : 0) - dessin.levee) * Math.min(1, dt * 9);
      let flottement = 0;
      if (i === BOUTEILLE) flottement = Math.sin(t * 1.6) * 0.06;
      if (i === TOURBILLON) flottement = Math.sin(t * 1.2) * 0.08;
      this.placer(
        dessin.cadre,
        this.rivages[i].x,
        ile.hauteur * this.echelle + flottement + dessin.levee * 0.25,
        this.rivages[i].y,
        ile.cadre * this.echelle * (1 + dessin.levee * 0.05),
        i === BOUTEILLE ? ` rotate(${(Math.sin(t * 1.3) * 3).toFixed(2)}deg)` : "",
      );
    });
  }

  private deplacerBateau(dt: number) {
    const { place, touches } = this;
    let dx = Number(touches.has("droite")) - Number(touches.has("gauche"));
    let dz = Number(touches.has("bas")) - Number(touches.has("haut"));
    let vitesseMax = VITESSE;
    if (this.cible) {
      dx = this.cible.x - place.x;
      dz = this.cible.z - place.z;
      const reste = Math.hypot(dx, dz);
      if (reste < 0.35) {
        this.cible = null;
        dx = dz = 0;
      } else {
        // Il file quand une page attend, et ralentit à l'arrivée.
        const allure = Math.max(this.depart === undefined ? VITESSE : 26, Math.min(reste * 2, 30));
        vitesseMax = allure * (reste < 3 ? Math.max(0.35, reste / 3) : 1);
      }
    }

    const distance = Math.hypot(dx, dz);
    this.vitesse += ((distance ? vitesseMax : 0) - this.vitesse) * Math.min(1, dt * 4);
    if (distance) {
      const ecart = Math.atan2(-dz, dx) - this.cap;
      const virage = Math.atan2(Math.sin(ecart), Math.cos(ecart));
      this.cap += virage * Math.min(1, dt * 7);
      this.roulis += (borner(virage * -14, -9, 9) - this.roulis) * Math.min(1, dt * 5);
    } else this.roulis *= 0.95;
    if (this.vitesse <= 0.05) return;

    const avance = this.vitesse * dt;
    const [cos, sin] = [Math.cos(this.cap), -Math.sin(this.cap)];
    if (this.cible && distance) {
      place.x += (dx / distance) * Math.min(distance, avance);
      place.z += (dz / distance) * Math.min(distance, avance);
    } else {
      place.x += cos * avance;
      place.z += sin * avance;
    }
    this.contournerLesIles();
    if (this.plongee.but === 0) this.resterALEcran();
    this.laisserUneTrace(avance, cos, sin);
    this.ramasserLesLuiseilles();
  }

  private contournerLesIles() {
    const { place } = this;
    this.rivages.forEach((rivage, i) => {
      if (i === BOUTEILLE) return;
      const x = place.x - rivage.x;
      const z = place.z - rivage.y;
      const distance = Math.hypot(x, z) || 1;
      const minimum = rivage.z * 1.08 + 1.1;
      if (distance >= minimum) return;
      place.x = rivage.x + (x / distance) * minimum;
      place.z = rivage.y + (z / distance) * minimum;
    });
  }

  private resterALEcran() {
    const { place } = this;
    const ecran = this.tampon.set(place.x, 0, place.z).project(this.camera);
    if (Math.abs(ecran.x) <= 0.97 && Math.abs(ecran.y) <= 0.96) return;
    const sol = this.auSol((borner(ecran.x, -0.96, 0.96) + 1) / 2, (1 - borner(ecran.y, -0.95, 0.95)) / 2);
    place.x = sol.x;
    place.z = sol.z;
  }

  private laisserUneTrace(avance: number, cos: number, sin: number) {
    this.depuisTrace += avance;
    if (this.depuisTrace <= 0.7) return;
    this.depuisTrace = 0;
    const trace = this.sillage[this.prochaineTrace++ % NOMBRE_SILLAGE];
    trace.maille.position.x = this.place.x - cos * 1.2;
    trace.maille.position.z = this.place.z - sin * 1.2;
    trace.vie = 1;
  }

  private ramasserLesLuiseilles() {
    this.luiseilles.forEach((luiseille, i) => {
      if (luiseille.image.hidden) return;
      if (Math.hypot(this.place.x - luiseille.x, this.place.z - luiseille.z) >= 1.6) return;
      luiseille.image.hidden = true;
      this.prises.push(i);
      ecrireStockage("nera-perles", this.prises);
      this.surLuiseilles(this.prises.length);
      if (this.prises.length === this.luiseilles.length) this.changerVoile();
    });
  }

  private placerBateau() {
    const t = this.temps;
    const angle = Math.round((this.cap / TAU) * ANGLES_DU_BATEAU) % ANGLES_DU_BATEAU;
    const vue = (angle + ANGLES_DU_BATEAU) % ANGLES_DU_BATEAU;
    this.bateau.style.backgroundPosition = `${(vue % COLONNES) * 20}% ${(Math.floor(vue / COLONNES) * 100) / 3}%`;
    this.bateau.style.zIndex = this.profondeurDe(this.place.z, 1);
    this.placer(
      this.bateau,
      this.place.x,
      0.7 * this.echelle * 0.8 + Math.sin(t * 1.9) * 0.06,
      this.place.z,
      4.4 * (this.portrait ? 0.68 : 0.8),
      ` rotate(${(this.roulis + Math.sin(t * 1.5) * 1.6).toFixed(2)}deg)`,
    );
  }

  private animerDecor(dt: number) {
    const t = this.temps;
    this.sillage.forEach((trace) => {
      trace.vie = Math.max(0, trace.vie - dt * 0.9);
      trace.maille.visible = trace.vie > 0;
      trace.maille.material.opacity = trace.vie * 0.8;
      trace.maille.scale.setScalar(1 + (1 - trace.vie) * 2);
    });
    this.luiseilles.forEach(({ image: perle, x, z }, i) => {
      if (!perle.hidden) this.placer(perle, x, 0.25 + Math.sin(t * 2 + i) * 0.1, z, 1.5);
    });
    this.mouettes.forEach((mouette, i) => {
      const angle = t * (0.2 + i * 0.05) + i * 2.1;
      const rayon = 9 + i * 4;
      const inclinaison = (Math.cos(angle) * 24).toFixed(1);
      const ailes = (0.75 + Math.sin(t * 7 + i * 2) * 0.4).toFixed(2);
      mouette.style.opacity = String(1 - this.nuit);
      this.placer(
        mouette,
        Math.cos(angle) * rayon * 1.7,
        6 + i,
        Math.sin(angle) * rayon,
        1.9,
        ` rotate(${inclinaison}deg) scaleY(${ailes})`,
      );
    });
    this.animerPoissons(dt);

    this.rua.style.opacity = String(Math.max(0, this.nuit * 1.4 - 0.4));
    if (this.nuit > 0.3)
      this.placer(
        this.rua,
        ((t * 1.1 + 24) % 76) - 38,
        8,
        -2 + Math.sin(t * 0.13) * 6,
        8,
        ` rotate(${(Math.sin(t * 0.7) * 3).toFixed(2)}deg)`,
      );
    this.etoiles.forEach((etoile, i) => {
      const u = (t * 0.35 + i * 0.37) % 2;
      etoile.material.opacity = u < 0.5 ? Math.sin(u * TAU) * this.nuit * 0.8 : 0;
      etoile.position.set(-20 + i * 11 + u * 22, 12 - u * 9, -12 + i * 5);
    });
  }

  /** Un poisson saute toutes les sept secondes, loin des îles et jamais la nuit. */
  private animerPoissons(dt: number) {
    for (const poisson of this.poissons) {
      poisson.temps += dt;
      const u = poisson.temps % 7;
      if (u < dt * 1.5 || !poisson.x) {
        const sol = this.auSol(0.1 + Math.random() * 0.8, 0.2 + Math.random() * 0.7);
        poisson.visible = this.rivages.every(
          (rivage) => Math.hypot(sol.x - rivage.x, sol.z - rivage.y) > Math.max(1, rivage.z) + 3,
        );
        poisson.x = sol.x || 0.1;
        poisson.z = sol.z;
      }
      const saute = poisson.visible && u < 1 && this.nuit < 0.4;
      poisson.image.hidden = !saute;
      if (!saute) continue;
      poisson.image.style.zIndex = this.profondeurDe(poisson.z);
      poisson.image.style.opacity = String(Math.min(1, u * 8, (1 - u) * 8));
      this.placer(
        poisson.image,
        poisson.x + u * 2.4,
        Math.sin(u * Math.PI) * 1.7 - 0.6,
        poisson.z,
        1.5,
        ` rotate(${(u * 100 - 50).toFixed(1)}deg)`,
      );
    }
  }

  private placerEtiquettes() {
    this.liens.forEach((lien, i) => {
      const rivage = this.rivages[i];
      const defaut = i === TOURBILLON ? (this.portrait ? 2.3 : 3.1) : iles[i].rayon * 1.02;
      const ecart = (iles[i].etiquette ?? defaut) * this.echelle;
      const ecran = this.tampon.set(rivage.x, 0, rivage.y + ecart).project(this.camera);
      const marge = lien.offsetWidth / 2 + 8;
      const x = borner(((ecran.x + 1) / 2) * this.largeur, marge, this.largeur - marge);
      const y = Math.min(this.hauteur - 54, ((1 - ecran.y) / 2) * this.hauteur);
      lien.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translateX(-50%)`;
      const proche =
        Math.hypot(this.place.x - rivage.x, this.place.z - rivage.y) < Math.max(0.5, rivage.z) * 1.1 + 1.6;
      lien.classList.toggle("vif", i === this.survol || proche);
    });
  }
}
