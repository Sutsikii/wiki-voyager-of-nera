import { useEffect, useRef } from "react";
import { tourDe } from "../lib/icones";
import { demarrerVisionneuse } from "../scenes/visionneuse/visionneuse";

function creditDe(cle: string): string {
  if (cle.startsWith("objet:")) return "Icône du jeu";
  if (cle.startsWith("bateau:")) return "Coque du jeu, sans aménagement";
  return "Modèle du jeu";
}

/** Le modèle d'une fiche, à faire tourner à la souris, au doigt ou au clavier. */
export function Modele({ cle }: { cle: string }) {
  const cadre = useRef<HTMLDivElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const tour = tourDe(cle);
  const estObjet = cle.startsWith("objet:");
  const fixe = tour !== undefined && tour[2] < 2;

  useEffect(() => {
    if (!tour || !cadre.current || !toile.current) return;
    return demarrerVisionneuse({ cadre: cadre.current, toile: toile.current, tour, vivant: !estObjet });
  }, [tour, estObjet]);

  return (
    <div>
      <div ref={cadre} className={fixe ? "vue3d fixe" : "vue3d"}>
        {tour && (
          <canvas
            // Une toile neuve par modèle : la précédente garde ses écouteurs et son dessin.
            key={cle}
            ref={toile}
            tabIndex={fixe ? undefined : 0}
            role="img"
            aria-label={
              fixe
                ? "Icône de l'objet dans le jeu"
                : "Modèle 3D, à faire tourner avec la souris, le doigt ou les flèches"
            }
          />
        )}
        {!estObjet && <span className="geste">Fais-moi tourner</span>}
      </div>
      <p className="fan">{creditDe(cle)}, © Treehouse Games</p>
    </div>
  );
}
