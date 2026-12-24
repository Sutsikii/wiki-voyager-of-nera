import * as THREE from "three";
import {
  COTES_FRAGMENT,
  COTES_VERTEX,
  EPAISSEUR,
  LARGEUR,
  PROFONDEUR,
  SURFACE_FRAGMENT,
  SURFACE_VERTEX,
} from "./mer";
import type { NomModele, Ressources } from "./ressources";

/** Modèle, x, z, échelle, rotation. */
const OBJETS_DU_FOND: [NomModele, number, number, number, number][] = [
  ["rocher", 7.6, -1.6, 1.5, 0.5],
  ["rocher", -9.6, -1.8, 1.1, 2],
  ["corail", 9.6, 1.4, 1.1, 0],
  ["corail", -7.4, -2.4, 1.5, 1],
  ["corail2", 4.6, -2.4, 1.2, 0],
  ["corail2", -10.2, 1.7, 0.9, 1],
  ["crane", 10.1, -2.4, 0.8, -2.2],
];
const ALGUES = [
  [-8.7, 0.6],
  [-6, -2.9],
  [2.4, -2.9],
  [6.2, 0.9],
  [10.9, 0],
  [-11, -0.6],
  [-4.2, -3.2],
];
/** x, y, z, largeur. */
const NUAGES = [
  [-13, 8, -14, 9],
  [2, 11, -18, 12],
  [15, 7, -12, 8],
  [8, 16, -9, 9],
  [-5, 19, -13, 11],
  [17, 22, -14, 12],
  [6, 27, -8, 8],
  [22, 14, -16, 11],
  [30, 9, -12, 10],
  [-20, 13, -16, 10],
  [16, 32, -11, 11],
];

/** Le relief du sable. */
const bosse = (x: number, z: number) => 0.28 * Math.sin(x * 0.7 + 1) * Math.cos(z * 0.8);

export interface Decor {
  scene: THREE.Scene;
  algues: THREE.Mesh[];
  nuages: THREE.Sprite[];
  uniformes: {
    t: { value: number };
    /** Le dernier plouf : x, z, instant, force. */
    plouf: { value: THREE.Vector4 };
  };
}

/** La tranche de mer où se jouent les films : lumière, eau, sable, coraux et nuages. */
export function creerDecor({ formes, matieres, textures }: Ressources): Decor {
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight("#f2faff", "#a9b8a4", 1.25));
  const soleil = new THREE.DirectionalLight("#fff1d6", 1.35);
  soleil.position.set(-5, 12, 9);
  scene.add(soleil);

  const uniformes = {
    t: { value: 0 },
    onde: { value: textures.onde },
    fond: { value: textures.fond },
    plouf: { value: new THREE.Vector4(0, 0, -9, 0) },
  };
  scene.add(...creerCotes(uniformes), creerSurface(uniformes), ...creerSable());

  const poser = (nom: NomModele, x: number, z: number, echelle: number, rotation: number) => {
    const objet = new THREE.Mesh(formes[nom], matieres[nom]);
    objet.position.set(x, -PROFONDEUR + bosse(x, z) - 0.1, z);
    objet.scale.setScalar(echelle);
    objet.rotation.y = rotation;
    scene.add(objet);
    return objet;
  };
  for (const objet of OBJETS_DU_FOND) poser(...objet);
  const algues = ALGUES.map(([x, z], i) => poser("algue", x, z, 0.8 + (i % 3) * 0.3, i));

  const nuages = NUAGES.map(([x, y, z, largeur]) => {
    const nuage = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: textures.nuage, transparent: true, opacity: 0.92, depthWrite: false }),
    );
    nuage.position.set(x, y, z);
    nuage.scale.set(largeur, largeur * 0.5, 1);
    nuage.renderOrder = -2;
    scene.add(nuage);
    return nuage;
  });
  return { scene, algues, nuages, uniformes };
}

type Uniformes = Record<string, THREE.IUniform>;

/** Les parois de l'aquarium : une opaque au fond, une transparente devant. */
function creerCotes(uniformes: Uniformes): THREE.Mesh[] {
  const boite = new THREE.BoxGeometry(LARGEUR, PROFONDEUR, EPAISSEUR, 70, 1, 24);
  boite.translate(0, -PROFONDEUR / 2, 0);
  // On ne garde que les quatre côtés : le dessus et le dessous ont leur propre dessin.
  const COTES = [0, 1, 4, 5];
  const triangles = boite.index ? Array.from(boite.index.array) : [];
  const gardes = COTES.flatMap((cote) => {
    const { start, count } = boite.groups[cote];
    return triangles.slice(start, start + count);
  });
  boite.setIndex(gardes);
  boite.clearGroups();

  const paroi = (face: THREE.Side, opacite: number, ordre: number) => {
    const maille = new THREE.Mesh(
      boite,
      new THREE.ShaderMaterial({
        uniforms: { ...uniformes, al: { value: opacite } },
        transparent: opacite < 1,
        depthWrite: opacite === 1,
        side: face,
        vertexShader: COTES_VERTEX,
        fragmentShader: COTES_FRAGMENT,
      }),
    );
    maille.renderOrder = ordre;
    maille.frustumCulled = false;
    return maille;
  };
  return [paroi(THREE.BackSide, 1, -1), paroi(THREE.FrontSide, 0.2, 4)];
}

function creerSurface(uniformes: Uniformes): THREE.Mesh {
  const surface = new THREE.Mesh(
    new THREE.PlaneGeometry(LARGEUR, EPAISSEUR, 90, 30).rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms: uniformes,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      vertexShader: SURFACE_VERTEX,
      fragmentShader: SURFACE_FRAGMENT,
    }),
  );
  surface.renderOrder = 3;
  surface.frustumCulled = false;
  return surface;
}

function creerSable(): THREE.Mesh[] {
  const forme = new THREE.PlaneGeometry(LARGEUR, EPAISSEUR, 60, 20).rotateX(-Math.PI / 2);
  const points = forme.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i);
    const z = points.getZ(i);
    points.setY(i, bosse(x, z) + 0.16 * Math.sin(x * 1.9 + z));
  }
  forme.computeVertexNormals();
  const sable = new THREE.Mesh(forme, new THREE.MeshStandardMaterial({ color: "#a48a60", roughness: 1 }));
  sable.position.y = -PROFONDEUR;
  const socle = new THREE.Mesh(
    new THREE.BoxGeometry(LARGEUR, 0.9, EPAISSEUR),
    new THREE.MeshStandardMaterial({ color: "#6f5a3c", roughness: 1 }),
  );
  socle.position.y = -PROFONDEUR - 0.95;
  return [sable, socle];
}
