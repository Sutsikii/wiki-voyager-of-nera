import * as THREE from "three";
import { PARTICULES_FRAGMENT, PARTICULES_VERTEX, vague } from "./mer";

const MAXIMUM = 140;
const GRAVITE = { goutte: 11, feu: 2 };

export interface Particule {
  sorte?: "goutte" | "feu" | "bulle";
  x: number;
  y: number;
  z: number;
  vx?: number;
  vy?: number;
  vz?: number;
  taille: number;
  /** Durée de vie, en secondes. */
  duree: number;
  couleur?: [r: number, v: number, b: number];
}

type EnVie = Required<Particule> & { vie: number };

/** Bulles, gouttes et étincelles. Un nombre fixe : la plus ancienne laisse sa place à la nouvelle. */
export class Particules {
  readonly points: THREE.Points;
  private readonly forme = new THREE.BufferGeometry();
  private readonly echelle = { value: 300 };
  private readonly liste: (EnVie | null)[] = Array(MAXIMUM).fill(null);
  private prochaine = 0;

  constructor(texture: THREE.Texture) {
    for (const [nom, taille] of [
      ["position", 3],
      ["dim", 1],
      ["teinte", 4],
    ] as const)
      this.forme.setAttribute(nom, new THREE.BufferAttribute(new Float32Array(MAXIMUM * taille), taille));
    this.points = new THREE.Points(
      this.forme,
      new THREE.ShaderMaterial({
        uniforms: { b: { value: texture }, h: this.echelle },
        transparent: true,
        depthWrite: false,
        vertexShader: PARTICULES_VERTEX,
        fragmentShader: PARTICULES_FRAGMENT,
      }),
    );
    this.points.renderOrder = 5;
    this.points.frustumCulled = false;
  }

  /** À appeler avec la hauteur de la toile, pour que les particules gardent leur taille à l'écran. */
  mettreALEchelle(hauteur: number) {
    this.echelle.value = hauteur * 1.6;
  }

  ajouter(particule: Particule) {
    this.liste[this.prochaine++ % MAXIMUM] = {
      sorte: "goutte",
      vx: 0,
      vy: 0,
      vz: 0,
      couleur: [1, 1, 1],
      ...particule,
      vie: 1,
    };
  }

  effacer({ saufBulles = false } = {}) {
    this.liste.forEach((p, i) => {
      if (!saufBulles || p?.sorte !== "bulle") this.liste[i] = null;
    });
  }

  avancer(dt: number, horloge: number) {
    const { position, dim, teinte } = this.forme.attributes;
    this.liste.forEach((p, i) => {
      if (p && p.vie > 0 && dt) deplacer(p, dt, horloge, i);
      const vie = Math.max(0, p?.vie ?? 0);
      // Une particule éteinte attend loin sous la scène.
      position.setXYZ(i, p?.x ?? 0, p && vie ? p.y : -99, p?.z ?? 0);
      dim.setX(i, p && vie ? p.taille * (p.sorte === "feu" ? 2 - vie : 1) : 0);
      const [r, v, b] = p?.couleur ?? [1, 1, 1];
      teinte.setXYZW(i, r, v, b, Math.min(1, vie * 2.5) * 0.95);
    });
    for (const attribut of [position, dim, teinte]) (attribut as THREE.BufferAttribute).needsUpdate = true;
  }
}

function deplacer(p: EnVie, dt: number, horloge: number, rang: number) {
  p.vie -= dt / p.duree;
  if (p.sorte === "bulle") {
    p.y += p.vy * dt;
    p.x += Math.sin(horloge * 5 + rang) * dt * 0.35;
    if (p.y > vague(p.x, p.z, horloge) - 0.05) p.vie = 0;
    return;
  }
  p.vy -= GRAVITE[p.sorte] * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.z += p.vz * dt;
  if (p.sorte === "goutte" && p.y < -0.1 && p.vy < 0) p.vie = 0;
}
