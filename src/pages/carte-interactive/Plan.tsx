import { useEffect, useImperativeHandle, useLayoutEffect, useRef, type Ref } from "react";
import { Icone } from "../../components/Icone";
import { image } from "../../lib/images";
import { variables } from "../../lib/style";
import { VueCarte } from "../../scenes/atlas/VueCarte";
import { biomes, categorieDe, HAUTEUR, LARGEUR, type PointAffiche } from "./points";

/** Assez près pour lire l'île, assez loin pour la situer. */
const ETENDUE_AUTOUR_D_UN_POINT = 420;

export interface CommandesDuPlan {
  allerAuBiome(id: string | null): void;
  allerAuPoint(point: { x: number; y: number }): void;
  prendreLeFocus(): void;
  montrer(options: ScrollIntoViewOptions): void;
}

interface Props {
  ref: Ref<CommandesDuPlan>;
  points: PointAffiche[];
  choisi: string | null;
  estVu: (point: PointAffiche) => boolean;
  /** Le joueur est en train de placer un point, à cet endroit s'il a déjà cliqué. */
  placement: boolean;
  pose: { x: number; y: number } | null;
  /** Un clic sur un point le coche. */
  marquage: boolean;
  messageVide: string;
  surPoint: (point: PointAffiche) => void;
  surMer: (position: { x: number; y: number }) => void;
  surEchap: () => void;
}

/** Le fond de carte et ses points. */
export function Plan(props: Props) {
  const { ref, points, choisi, estVu, placement, pose, marquage, messageVide, surPoint, surEchap } = props;
  const mer = useRef<HTMLDivElement>(null);
  const fond = useRef<SVGSVGElement>(null);
  const couche = useRef<HTMLDivElement>(null);
  const vue = useRef<VueCarte>(null);
  const surMer = useRef(props.surMer);

  useEffect(() => {
    surMer.current = props.surMer;
  });

  useLayoutEffect(() => {
    if (!mer.current || !fond.current || !couche.current) return;
    const nouvelle = new VueCarte(
      { mer: mer.current, fond: fond.current, points: couche.current },
      { largeur: LARGEUR, hauteur: HAUTEUR, surClic: (position) => surMer.current(position) },
    );
    vue.current = nouvelle;
    return () => nouvelle.arreter();
  }, []);

  // React vient peut-être d'ajouter des points : la vue les met à leur place.
  useLayoutEffect(() => vue.current?.cadrer());

  useImperativeHandle(ref, () => ({
    allerAuBiome(id) {
      const biome = biomes.find((b) => b.id === id);
      if (biome) vue.current?.allerA(biome.x, biome.y, biome.largeur);
      else vue.current?.toutMontrer();
    },
    allerAuPoint: ({ x, y }) => vue.current?.allerA(x, y, ETENDUE_AUTOUR_D_UN_POINT),
    prendreLeFocus: () => mer.current?.focus({ preventScroll: true }),
    montrer: (options) => mer.current?.scrollIntoView(options),
  }));

  const zoomer = (facteur: number) => {
    mer.current?.focus({ preventScroll: true });
    vue.current?.zoomer(facteur);
  };

  return (
    <div
      ref={mer}
      id="plan-carte"
      className={["mer", placement && "place", marquage && "coche"].filter(Boolean).join(" ")}
      tabIndex={0}
      role="application"
      aria-label="Carte de Nera. Flèches pour se déplacer, plus et moins pour zoomer."
      onKeyDown={(e) => {
        if (e.key === "Escape") surEchap();
      }}
    >
      <svg ref={fond} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <image href={image("carte/monde.webp")} width={LARGEUR} height={HAUTEUR} />
      </svg>
      <div ref={couche} className="points">
        {biomes.map(({ id, nom, etiquetteX, etiquetteY }) => (
          <span key={id} className="nom-biome" data-x={etiquetteX} data-y={etiquetteY}>
            {nom}
          </span>
        ))}
        {points.map((point) => {
          const { couleur, icone } = categorieDe(point.c);
          const vu = estVu(point);
          return [
            point.r && (
              <i
                key={`zone-${point.id}`}
                className="zone"
                data-x={point.x}
                data-y={point.y}
                data-r={point.r}
                style={variables({ k: couleur })}
              />
            ),
            <button
              key={point.id}
              className={["point", point.moi && "moi", vu && "vu"].filter(Boolean).join(" ")}
              data-x={point.x}
              data-y={point.y}
              style={variables({ k: couleur })}
              aria-label={vu ? `${point.t}, déjà vu` : point.t}
              aria-pressed={point.id === choisi}
              onClick={() => surPoint(point)}
            >
              <Icone cle={icone} />
            </button>,
          ];
        })}
        {pose && <i className="pose" data-x={pose.x} data-y={pose.y} />}
      </div>
      <p className="vide-carte">{messageVide}</p>
      <div className="zoom">
        <button aria-label="Zoomer" onClick={() => zoomer(1.5)}>
          +
        </button>
        <button aria-label="Dézoomer" onClick={() => zoomer(0.67)}>
          −
        </button>
      </div>
    </div>
  );
}
