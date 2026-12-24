import { useEffect, useRef, useState } from "react";
import type { Glitch as DonneesGlitch, Position } from "../data/types";
import type { FilmDeGlitch } from "../scenes/glitchs";
import { PuceObjet } from "./Puces";
import { SchemaGlitch } from "./SchemaGlitch";

/** Temps passé sur chaque étape du schéma, quand la 3D n'est pas là. */
const DUREE_ETAPE = 1300;
const SILLON = "M130 122H170L330 262";
/** L'étape où le Vogueur part, dans les glitchs à paliers. */
const ETAPE_LANCER = 3;

/** Le parcours du schéma dépend de la profondeur choisie. */
function parcours(glitch: DonneesGlitch, palier: number): { positions: Position[]; sillon: string } {
  const choisi = glitch.paliers?.[palier];
  if (!choisi) return { positions: glitch.positions, sillon: SILLON };
  const { y, fin } = choisi;
  const x = 110 + (y - 122) * 0.7;
  return {
    positions: [glitch.positions[0], [x, y, 58], [x + 40, y, 0], fin],
    sillon: `M110 122 ${x} ${y}H${x + 40}Q${x + 190} ${y} ${fin[0]} ${fin[1]}`,
  };
}

/** Le film 3D du glitch, ou `null` tant qu'il n'est pas prêt. */
function useFilm(id: string, surEtape: (etape: number) => void) {
  const cadre = useRef<HTMLDivElement>(null);
  const [film, setFilm] = useState<FilmDeGlitch | null>(null);

  useEffect(() => {
    let parti = false;
    let monte: FilmDeGlitch | null = null;
    // three.js est lourd : on ne le charge que sur cette page.
    import("../scenes/glitchs")
      .then(({ monterFilm }) => (cadre.current && !parti ? monterFilm(cadre.current, id, surEtape) : null))
      .then((resultat) => {
        if (parti) return resultat?.arreter();
        monte = resultat;
        setFilm(resultat);
      })
      .catch((erreur) => console.warn("Scène 3D indisponible", erreur));
    return () => {
      parti = true;
      monte?.arreter();
      setFilm(null);
    };
  }, [id, surEtape]);

  return { cadre, film };
}

/** Un glitch du labo : son film, ses étapes et ce qu'il faut pour le refaire. */
export function Glitch({ glitch }: { glitch: DonneesGlitch }) {
  const dernierPalier = (glitch.paliers?.length ?? 0) - 1;
  const [etape, setEtape] = useState(0);
  const [palier, setPalier] = useState(dernierPalier);
  /** Lecture du film 3D, ou défilement du schéma. */
  const [filmEnLecture, setFilmEnLecture] = useState<boolean | null>(null);
  const [schemaEnLecture, setSchemaEnLecture] = useState(false);
  const { cadre, film } = useFilm(glitch.id, setEtape);

  useEffect(() => {
    if (!schemaEnLecture || film) return;
    const minuteur = setInterval(() => {
      setEtape((avant) => Math.min(avant + 1, glitch.etapes.length - 1));
    }, DUREE_ETAPE);
    return () => clearInterval(minuteur);
  }, [schemaEnLecture, film, glitch]);

  const { positions, sillon } = parcours(glitch, palier);
  const lance = glitch.paliers !== undefined && etape === ETAPE_LANCER;
  const scene = ["scene", lance && "fusee", lance && palier === dernierPalier && "espace"];

  const choisirEtape = (i: number) => {
    setSchemaEnLecture(false);
    if (film) film.aller(i);
    else setEtape(i);
  };
  const choisirPalier = (i: number) => {
    setSchemaEnLecture(false);
    setPalier(i);
    if (film) film.choisirPalier(i);
    else setEtape(etape || 1);
  };
  const rejouer = () => {
    if (film) return setFilmEnLecture(film.basculer());
    setEtape(0);
    setSchemaEnLecture(true);
  };
  const enLecture = filmEnLecture ?? film?.enLecture();

  return (
    <article
      className={["glitch", glitch.cible && "tir", film && "en3d"].filter(Boolean).join(" ")}
      id={`glitch-${glitch.id}`}
    >
      <div className="cinema">
        <div ref={cadre} className={scene.filter(Boolean).join(" ")} data-pas={etape}>
          <SchemaGlitch glitch={glitch} position={positions[etape]} sillon={sillon} />
        </div>
        {glitch.paliers && (
          <>
            <div className="profs" role="group" aria-label="Profondeur">
              {glitch.paliers.map(({ nom }, i) => (
                <button key={nom} aria-pressed={i === palier} onClick={() => choisirPalier(i)}>
                  {nom}
                </button>
              ))}
            </div>
            <p className="prof-dit" aria-live="polite">
              {glitch.paliers[palier].texte}
            </p>
          </>
        )}
        <button className="gros rejoue" onClick={rejouer}>
          {film ? (enLecture ? "Pause" : "Lecture") : "Voir en mouvement"}
        </button>
      </div>
      <div>
        <h3>{glitch.titre}</h3>
        <p>{glitch.texte}</p>
        {glitch.multi && <span className="statut ok">{glitch.multi}</span>}
        <ol className="pas">
          {glitch.etapes.map(({ titre, texte, touches }, i) => (
            <li key={titre}>
              <button aria-pressed={i === etape} onClick={() => choisirEtape(i)}>
                <b>{i + 1}</b>
                <span>
                  <strong>
                    {titre}
                    {touches.map((touche) => (
                      <kbd key={touche}>{touche}</kbd>
                    ))}
                  </strong>
                  {texte}
                </span>
              </button>
            </li>
          ))}
        </ol>
        <p className="petit">{glitch.note}</p>
        {glitch.besoin.length > 0 && (
          <div className="puces">
            {glitch.besoin.map((en) => (
              <PuceObjet key={en} en={en} avant="Il te faut : " />
            ))}
          </div>
        )}
      </div>
    </article>
  );
}
