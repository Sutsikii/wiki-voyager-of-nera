import type { Scene } from "../Scene";

/** La pose du Nunure et le cadrage, remplis par le film à chaque image. */
export interface Pose {
  x: number;
  y: number;
  z: number;
  rx: number;
  ry: number;
  rz: number;
  /** Écrasement : 1 au repos, moins quand il se tasse. */
  ecrasement: number;
  /** Amplitude et cadence des pattes. */
  nage: number;
  cadence: number;
  /** Inclinaison et rotation de la tête. */
  teteZ: number;
  teteY: number;
  /** Pattes écartées, pattes vers l'avant, langue tirée. */
  ecart: number;
  visee: number;
  langue: number;
  /** La caméra suit-elle le Nunure ? 0 : non, 1 : tout à fait. */
  suivi: number;
  suiviY?: number;
  distance: number;
  hauteur: number;
  tremblement: number;
  /** 1 : on est dans l'espace. */
  espace: number;
  /** 1 : écran noir, entre deux lectures. */
  noir: number;
}

/** Vrai une seule fois, quand le film passe cet instant de cette étape. */
export type Instant = (etape: number, seconde: number) => boolean;

export interface Film {
  /** Durée de chaque étape, en secondes. */
  durees: number[];
  /** Instant à montrer quand le film est arrêté sur une étape. */
  poses: number[];
  jouer(etape: number, seconde: number, pose: Pose, instant: Instant): void;
}

export type CreerFilm = (scene: Scene) => Film;
