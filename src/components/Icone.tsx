import { useEffect, useRef, useState } from "react";
import { iconeObjet } from "../lib/catalogue";
import { imageIcone, type TailleIcone } from "../lib/icones";

const rappels = new WeakMap<Element, () => void>();
let observateur: IntersectionObserver | null = null;

/** Un seul observateur pour toutes les icônes : la page Crafts en affiche plus de cinq cents. */
function quandProche(element: Element, rappel: () => void): () => void {
  observateur ??= new IntersectionObserver(
    (entrees) => {
      for (const entree of entrees) if (entree.isIntersecting) rappels.get(entree.target)?.();
    },
    { rootMargin: "300px" },
  );
  rappels.set(element, rappel);
  observateur.observe(element);
  return () => {
    rappels.delete(element);
    observateur?.unobserve(element);
  };
}

interface Props {
  /** « famille:nom », voir lib/icones.ts. */
  cle: string;
  taille?: TailleIcone;
}

/** Une icône du jeu, chargée quand elle approche de l'écran. */
export function Icone({ cle, taille = "" }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible || !ref.current) return;
    return quandProche(ref.current, () => setVisible(true));
  }, [visible]);

  const dessin = visible ? imageIcone(cle, taille) : null;
  return (
    <span ref={ref} className={taille ? `ico ${taille}` : "ico"} data-m={cle}>
      {dessin &&
        ("src" in dessin ? (
          <img alt="" src={dessin.src} />
        ) : (
          <i className="vig" style={{ backgroundImage: dessin.fond, backgroundPosition: dessin.position }} />
        ))}
    </span>
  );
}

/** L'icône d'un objet, à partir de son nom anglais. */
export function IconeObjet({ en, taille }: { en: string; taille?: TailleIcone }) {
  return <Icone cle={iconeObjet(en)} taille={taille} />;
}
