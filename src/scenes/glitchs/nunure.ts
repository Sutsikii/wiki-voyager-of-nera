import * as THREE from "three";
import type { Ressources } from "./ressources";

/** Le squelette : nom, os parent (-1 : aucun), puis position x, y, z. */
const OS = [
  ["corps", -1, 0, 1, 0],
  ["tete", 0, 0.7, 1.2, 0],
  ["langue", 1, 1.62, 1.08, 0],
  ["antenneG", 1, 1.15, 1.62, 0.25],
  ["antenneD", 1, 1.15, 1.62, -0.25],
  ["avantG", 0, 0.35, 0.95, 0.55],
  ["avantD", 0, 0.35, 0.95, -0.55],
  ["arriereG", 0, -0.95, 0.95, 0.5],
  ["arriereD", 0, -0.95, 0.95, -0.5],
  ["queue", 0, -1.5, 1.35, 0],
] as const;

export type NomOs = (typeof OS)[number][0];

export interface Nunure {
  groupe: THREE.Group;
  os: Record<NomOs, THREE.Bone>;
}

export function creerNunure({ formes, matieres }: Ressources): Nunure {
  const corps = new THREE.SkinnedMesh(formes.nunure, matieres.nunure);
  const squelette = OS.map(() => new THREE.Bone());
  const liste: readonly (typeof OS)[number][] = OS;
  liste.forEach(([, parent, x, y, z], i) => {
    const [, , px, py, pz] = parent < 0 ? ["", -1, 0, 0, 0] : liste[parent];
    squelette[i].position.set(x - px, y - py, z - pz);
    (parent < 0 ? corps : squelette[parent]).add(squelette[i]);
  });
  corps.updateMatrixWorld(true);
  corps.bind(new THREE.Skeleton(squelette));
  corps.frustumCulled = false;
  corps.position.y = -1;

  const groupe = new THREE.Group();
  groupe.rotation.order = "YZX";
  groupe.add(corps);
  const os = Object.fromEntries(OS.map(([nom], i) => [nom, squelette[i]])) as Nunure["os"];
  return { groupe, os };
}
