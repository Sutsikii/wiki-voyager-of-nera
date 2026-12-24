/*
 * Les glitchs rejoués en 3D par le Nunure.
 * Modèles et textures de Voyagers of Nera, © Treehouse Games, avec leur accord.
 */
import { mouvementReduit } from "../../lib/preferences";
import { films } from "./films";
import { chargerRessources } from "./ressources";
import { Scene } from "./Scene";

const scenes = new Set<Scene>();
let animation = 0;
let avant = 0;

function boucle(maintenant: number) {
  animation = 0;
  const dt = Math.min(0.05, (maintenant - avant) / 1000 || 0.016);
  avant = maintenant;
  let enMarche = false;
  for (const scene of scenes) {
    if (!scene.visible || !scene.lecture) continue;
    scene.dessiner(dt);
    enMarche = true;
  }
  if (enMarche && !document.hidden) animation = requestAnimationFrame(boucle);
}

function lancer() {
  if (animation || document.hidden) return;
  avant = performance.now();
  animation = requestAnimationFrame(boucle);
}
document.addEventListener("visibilitychange", lancer);

function redessinerSiFige() {
  if (mouvementReduit) scenes.forEach((scene) => scene.dessiner());
}

export interface FilmDeGlitch {
  enLecture(): boolean;
  /** Met en pause ou relance. Renvoie le nouvel état. */
  basculer(): boolean;
  aller(etape: number): void;
  choisirPalier(palier: number): void;
  arreter(): void;
}

/** Installe le film d'un glitch dans `cadre`. Renvoie `null` si la 3D n'est pas disponible. */
export async function monterFilm(
  cadre: HTMLElement,
  id: string,
  surEtape: (etape: number) => void,
): Promise<FilmDeGlitch | null> {
  const creerFilm = films[id];
  if (!creerFilm) return null;
  try {
    const ressources = await chargerRessources(redessinerSiFige);
    if (!cadre.isConnected) return null;
    const scene = new Scene({ cadre, ressources, creerFilm, surEtape, lancer });
    scenes.add(scene);
    scene.aller(0);
    return {
      enLecture: () => scene.lecture,
      basculer() {
        scene.lecture = !scene.lecture;
        lancer();
        return scene.lecture;
      },
      aller: (etape) => scene.aller(etape),
      choisirPalier(palier) {
        // On rejoue à partir de la plongée : c'est là que la profondeur se voit.
        const etape = scene.etape > 2 ? 2 : Math.max(1, scene.etape);
        scene.palier = palier;
        scene.aller(etape);
      },
      arreter() {
        scenes.delete(scene);
        scene.arreter();
      },
    };
  } catch (erreur) {
    console.warn("Scène 3D indisponible", erreur);
    return null;
  }
}
