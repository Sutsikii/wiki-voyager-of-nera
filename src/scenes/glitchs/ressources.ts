import * as THREE from "three";
import { image } from "../../lib/images";

/** Un modèle compressé de nunure3d.json : des tableaux de nombres en base64. */
interface ModeleCompresse {
  /** Échelle des positions. */
  e: number;
  /** Positions, normales, coordonnées de texture, triangles. */
  p: string;
  n: string;
  u: string;
  i: string;
  /** Texture. */
  t?: string;
  /** Poids et numéros des os. */
  w?: string;
  wi?: string;
}

export type NomModele =
  "nunure" | "planche" | "oursin" | "arc" | "fleche" | "corail" | "corail2" | "algue" | "crane" | "rocher";

export interface Ressources {
  /** Une seule carte graphique partagée : chaque scène est dessinée à son tour, puis copiée dans sa toile. */
  rendu: THREE.WebGLRenderer;
  formes: Record<NomModele, THREE.BufferGeometry>;
  matieres: Record<NomModele, THREE.MeshStandardMaterial>;
  textures: Record<"onde" | "fond" | "bulle" | "lueur" | "nuage", THREE.Texture>;
}

const COULEURS_SANS_TEXTURE: Partial<Record<NomModele, string>> = {
  fleche: "#a9794a",
  crane: "#d9cdb4",
  corail2: "#e2705c",
};

function octets(base64: string): ArrayBuffer {
  const brut = atob(base64);
  const tableau = new Uint8Array(brut.length);
  for (let i = 0; i < brut.length; i++) tableau[i] = brut.charCodeAt(i);
  return tableau.buffer;
}

function creerForme(m: ModeleCompresse): THREE.BufferGeometry {
  const forme = new THREE.BufferGeometry();
  const attribut = (valeurs: Float32Array | Uint8Array, taille: number) =>
    new THREE.BufferAttribute(valeurs, taille);
  forme.setAttribute(
    "position",
    attribut(
      Float32Array.from(new Int16Array(octets(m.p)), (v) => (v / 32767) * m.e),
      3,
    ),
  );
  forme.setAttribute(
    "normal",
    attribut(
      Float32Array.from(new Int8Array(octets(m.n)), (v) => v / 127),
      3,
    ),
  );
  forme.setAttribute(
    "uv",
    attribut(
      Float32Array.from(new Uint16Array(octets(m.u)), (v) => v / 65535),
      2,
    ),
  );
  forme.setIndex(new THREE.BufferAttribute(new Uint16Array(octets(m.i)), 1));
  if (m.w && m.wi) {
    forme.setAttribute(
      "skinWeight",
      attribut(
        Float32Array.from(new Uint8Array(octets(m.w)), (v) => v / 255),
        4,
      ),
    );
    forme.setAttribute("skinIndex", attribut(new Uint8Array(octets(m.wi)), 4));
  }
  return forme;
}

function creerMatiere(nom: NomModele, m: ModeleCompresse, surTexture: () => void) {
  const matiere = new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, roughness: 0.7 });
  if (m.t) {
    const texture = new THREE.TextureLoader().load(m.t, surTexture);
    texture.flipY = false;
    texture.encoding = THREE.sRGBEncoding;
    texture.anisotropy = 4;
    matiere.map = texture;
  } else {
    matiere.color.set(COULEURS_SANS_TEXTURE[nom] ?? "#c9b79a");
  }
  if (nom === "nunure") matiere.skinning = true;
  if (nom === "oursin") {
    matiere.emissive.set("#ffffff");
    matiere.emissiveMap = matiere.map;
    matiere.emissiveIntensity = 0.55;
  }
  return matiere;
}

function dessinerTexture(
  largeur: number,
  hauteur: number,
  dessiner: (c: CanvasRenderingContext2D) => void,
): THREE.Texture {
  const toile = document.createElement("canvas");
  toile.width = largeur;
  toile.height = hauteur;
  const contexte = toile.getContext("2d");
  if (contexte) dessiner(contexte);
  return new THREE.CanvasTexture(toile);
}

function rond(c: CanvasRenderingContext2D, x: number, y: number, rayon: number) {
  c.beginPath();
  c.arc(x, y, rayon, 0, 7);
}

const textureBulle = () =>
  dessinerTexture(64, 64, (c) => {
    c.fillStyle = "#ffffff55";
    rond(c, 32, 32, 27);
    c.fill();
    c.lineWidth = 5;
    c.strokeStyle = "#fff";
    c.stroke();
    c.fillStyle = "#fff";
    rond(c, 23, 22, 6);
    c.fill();
  });

const textureLueur = () =>
  dessinerTexture(128, 128, (c) => {
    const degrade = c.createRadialGradient(64, 64, 0, 64, 64, 64);
    degrade.addColorStop(0, "#fffef0");
    degrade.addColorStop(0.28, "#ffe27a");
    degrade.addColorStop(0.55, "#ff9a3dbb");
    degrade.addColorStop(1, "#ff6a2a00");
    c.fillStyle = degrade;
    c.fillRect(0, 0, 128, 128);
  });

/** x, y, rayon de chaque boule du nuage. */
const NUAGE = [
  [62, 84, 26],
  [98, 64, 36],
  [140, 56, 42],
  [180, 74, 32],
  [212, 90, 20],
  [120, 90, 28],
  [160, 92, 26],
  [38, 96, 14],
];

const textureNuage = () =>
  dessinerTexture(256, 128, (c) => {
    // Une ombre bleutée, décalée vers le bas, puis le nuage.
    for (const [decalage, couleur] of [
      [7, "#b9d3e6"],
      [0, "#ffffff"],
    ] as const) {
      c.fillStyle = couleur;
      for (const [x, y, rayon] of NUAGE) {
        rond(c, x, y + decalage, rayon);
        c.fill();
      }
    }
  });

let attente: Promise<Ressources> | null = null;

/** Charge les modèles une seule fois. `surTexture` est appelé à chaque image arrivée. */
export function chargerRessources(surTexture: () => void): Promise<Ressources> {
  attente ??= import("../../data/generated/nunure3d.json").then(({ default: json }) => {
    const modeles = json as unknown as Record<NomModele, ModeleCompresse>;
    const rendu = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true,
    });
    rendu.outputEncoding = THREE.sRGBEncoding;
    rendu.setClearColor(0, 0);

    const noms = Object.keys(modeles) as NomModele[];
    const parNom = <T>(creer: (nom: NomModele) => T) =>
      Object.fromEntries(noms.map((nom) => [nom, creer(nom)])) as Record<NomModele, T>;

    const textureDeMer = (nom: "onde" | "fond") => {
      const texture = new THREE.TextureLoader().load(image(`carte/eau-${nom}.webp`), surTexture);
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      return texture;
    };
    return {
      rendu,
      formes: parNom((nom) => creerForme(modeles[nom])),
      matieres: parNom((nom) => creerMatiere(nom, modeles[nom], surTexture)),
      textures: {
        onde: textureDeMer("onde"),
        fond: textureDeMer("fond"),
        bulle: textureBulle(),
        lueur: textureLueur(),
        nuage: textureNuage(),
      },
    };
  });
  return attente;
}
