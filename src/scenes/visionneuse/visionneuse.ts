import { image } from "../../lib/images";
import type { Tour } from "../../lib/icones";
import { mouvementReduit } from "../../lib/preferences";

const TOUR_COMPLET = Math.PI * 2;
/** Durée du petit saut d'arrivée, en secondes. */
const DUREE_SAUT = 1.15;
/** En dessous de ce déplacement, un appui compte comme un clic. */
const SEUIL_CLIC = 4;

interface Options {
  cadre: HTMLElement;
  toile: HTMLCanvasElement;
  tour: Tour;
  /** Une créature ou un bateau flotte un peu plus qu'un objet. */
  vivant: boolean;
}

/**
 * Fait tourner un modèle du jeu à partir de ses vues déjà dessinées (24 pour une créature, 1 pour un objet).
 * Renvoie la fonction qui arrête tout.
 */
export function demarrerVisionneuse({ cadre, toile, tour, vivant }: Options): () => void {
  const contexte = toile.getContext("2d");
  if (!contexte) return () => {};
  const [fichier, premiere, vues, bas, largeur, colonnes] = tour;
  const fixe = vues < 2;
  const planche = new Image();

  let angle = 0;
  let vitesse = 0;
  let temps = 0;
  /** Avancée du saut, de 0 à 1. -1 : pas de saut en cours. */
  let saut = -1;
  let animation = 0;
  let arrete = false;

  let appuye = false;
  let dernierX = 0;
  let parcouru = 0;

  const ajusterTaille = () => {
    const densite = Math.min(devicePixelRatio, 2);
    toile.width = cadre.clientWidth * densite;
    toile.height = cadre.clientHeight * densite;
  };

  const dessiner = () => {
    const { width: L, height: H } = toile;
    const cote = planche.naturalWidth / colonnes;
    if (!cote || !L) return;
    contexte.clearRect(0, 0, L, H);

    const elan = saut < 0 ? 1 : 1 - (1 - saut) ** 3;
    const taille = Math.min(L, H) * (fixe ? 0.66 : 0.94) * (saut < 0 ? 1 : 0.82 + 0.18 * elan);
    const flottement = mouvementReduit ? 0 : Math.sin(temps * 1.7) * H * (vivant ? 0.012 : 0.006);
    // Position entre deux vues : on fond l'une dans l'autre.
    const position = fixe ? 0 : ((((angle + (elan - 1) * TOUR_COMPLET) / TOUR_COMPLET) * vues) % vues) + vues;
    const vue = fixe ? 0 : position % vues;
    const rang = Math.floor(vue);
    const fondu = Math.min(1, Math.max(0, (vue - rang - 0.3) / 0.4));

    const dessinerVue = (numero: number, opacite: number) => {
      if (opacite <= 0) return;
      const place = premiere + (numero % vues);
      contexte.globalAlpha = opacite;
      contexte.drawImage(
        planche,
        (place % colonnes) * cote,
        Math.floor(place / colonnes) * cote,
        cote,
        cote,
        (L - taille) / 2,
        (H - taille) / 2 + flottement - H * 0.04,
        taille,
        taille,
      );
    };
    contexte.globalCompositeOperation = "lighter";
    dessinerVue(rang, 1 - fondu);
    dessinerVue(rang + 1, fondu);

    // L'ombre se glisse sous le modèle.
    contexte.globalAlpha = 1;
    contexte.globalCompositeOperation = "destination-over";
    const sol = Math.min(H * 0.9, (H - taille) / 2 + bas * taille - H * 0.025);
    const rayon = largeur * taille * 0.46 * (1 - (flottement / H) * 4);
    contexte.save();
    contexte.translate(L / 2, sol);
    contexte.scale(1, 0.24);
    const ombre = contexte.createRadialGradient(0, 0, 0, 0, 0, rayon);
    ombre.addColorStop(0, "#04506e66");
    ombre.addColorStop(0.6, "#04506e3d");
    ombre.addColorStop(1, "#04506e00");
    contexte.fillStyle = ombre;
    contexte.fillRect(-rayon, -rayon, rayon * 2, rayon * 2);
    contexte.restore();
    contexte.globalCompositeOperation = "source-over";
  };

  const sauter = () => {
    if (!mouvementReduit && saut < 0) saut = 0;
  };

  toile.onpointerdown = (e) => {
    if (fixe) return sauter();
    appuye = true;
    parcouru = 0;
    dernierX = e.clientX;
    vitesse = 0;
    toile.setPointerCapture(e.pointerId);
    cadre.classList.add("pris");
  };
  toile.onpointermove = (e) => {
    if (!appuye) return;
    const deplacement = e.clientX - dernierX;
    parcouru += Math.abs(deplacement);
    vitesse = deplacement * 0.011;
    angle += vitesse;
    dernierX = e.clientX;
    if (mouvementReduit) dessiner();
  };
  toile.onpointerup = toile.onpointercancel = (e) => {
    if (!appuye) return;
    appuye = false;
    cadre.classList.remove("pris");
    if (e.type === "pointerup" && parcouru < SEUIL_CLIC) sauter();
  };
  toile.onkeydown = (e) => {
    const sens = e.key === "ArrowLeft" ? -1 : e.key === "ArrowRight" ? 1 : 0;
    if (!sens) return;
    angle += (sens * TOUR_COMPLET) / vues;
    e.preventDefault();
    if (mouvementReduit) dessiner();
  };

  const taille = new ResizeObserver(() => {
    ajusterTaille();
    dessiner();
  });
  taille.observe(cadre);
  ajusterTaille();

  cadre.classList.add("attend");
  planche.onload = () => {
    if (arrete) return;
    cadre.classList.remove("attend");
    if (mouvementReduit) return dessiner();
    saut = 0;
    let avant = performance.now();
    const image = (maintenant: number) => {
      const ecoule = Math.min(0.05, Math.max(0, maintenant - avant) / 1000);
      avant = maintenant;
      temps += ecoule;
      if (saut >= 0) {
        saut += ecoule / DUREE_SAUT;
        if (saut >= 1) saut = -1;
      }
      if (!appuye) {
        angle += vitesse;
        vitesse *= 0.93;
      }
      dessiner();
      animation = requestAnimationFrame(image);
    };
    animation = requestAnimationFrame(image);
  };
  planche.src = image(`planches/${fichier}.webp`);

  return () => {
    arrete = true;
    cancelAnimationFrame(animation);
    taille.disconnect();
    cadre.classList.remove("attend", "pris");
  };
}
