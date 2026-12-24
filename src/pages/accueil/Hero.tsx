import { useEffect, useRef, useState } from "react";
import { image } from "../../lib/images";
import { allerA } from "../../navigation/adresse";
import type { CarteAccueil } from "../../scenes/accueil/CarteAccueil";
import { heureEnregistree, type Heure } from "../../scenes/accueil/heures";
import { iles, LUISEILLES } from "../../scenes/accueil/iles";

const HEURES: { id: Heure; nom: string }[] = [
  { id: "jour", nom: "Jour" },
  { id: "couchant", nom: "Couchant" },
  { id: "nuit", nom: "Nuit" },
];

/** La carte 3D de l'accueil. Sans WebGL, les îles deviennent une simple liste de liens. */
export function Hero({ visible }: { visible: boolean }) {
  const hero = useRef<HTMLDivElement>(null);
  const decor = useRef<HTMLDivElement>(null);
  const nav = useRef<HTMLElement>(null);
  /** La carte n'est construite qu'une fois, et seulement si le joueur passe par l'accueil. */
  const carte = useRef<Promise<CarteAccueil | null>>(null);
  const [etat, setEtat] = useState<"attente" | "prete" | "plate">("attente");
  const [heure, setHeure] = useState(heureEnregistree);
  const [luiseilles, setLuiseilles] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const construire = async () => {
      try {
        const { CarteAccueil } = await import("../../scenes/accueil/CarteAccueil");
        const nouvelle = new CarteAccueil({
          hero: hero.current!,
          decor: decor.current!,
          liens: [...nav.current!.querySelectorAll("a")],
          heure: heureEnregistree(),
          ouvrir: allerA,
          surLuiseilles: setLuiseilles,
        });
        setEtat("prete");
        return nouvelle;
      } catch {
        hero.current?.classList.add("plat");
        setEtat("plate");
        return null;
      }
    };
    carte.current ??= construire();
    let parti = false;
    void carte.current.then((prete) => {
      if (!parti) prete?.montrer();
    });
    return () => {
      parti = true;
      void carte.current?.then((prete) => prete?.cacher());
    };
  }, [visible]);

  const changerHeure = (nouvelle: Heure) => {
    setHeure(nouvelle);
    void carte.current?.then((prete) => prete?.changerHeure(nouvelle));
  };

  return (
    // Pas de className ici : la carte 3D pose elle-même « haut », « zoom » et « plat ».
    <div id="hero" ref={hero}>
      <div ref={decor} />
      <div id="titre">
        <h1>
          <img src={image("ui/nunure-b.svg")} alt="" />
          Nunure
        </h1>
        <p>Le guide français de Voyagers of Nera qui a tout avalé. Choisis une île, le bateau t'y emmène.</p>
      </div>
      <nav
        id="iles"
        ref={nav}
        aria-label="Rubriques sur la carte"
        // Tant que la carte n'a pas placé les étiquettes, elles seraient toutes empilées dans un coin.
        style={etat === "attente" ? { visibility: "hidden" } : undefined}
      >
        {iles.map(({ page, nom }) => (
          <a key={page} href={`#${page}`}>
            {nom}
          </a>
        ))}
      </nav>
      <div id="heure" role="group" aria-label="Moment de la journée">
        {HEURES.map(({ id, nom }) => (
          <button key={id} aria-pressed={id === heure} onClick={() => changerHeure(id)}>
            {nom}
          </button>
        ))}
      </div>
      <p id="perles" hidden={etat === "attente"}>
        {luiseilles >= LUISEILLES.large.length
          ? "Voile dorée gagnée"
          : `Luiseilles : ${luiseilles} sur ${LUISEILLES.large.length}`}
      </p>
    </div>
  );
}
