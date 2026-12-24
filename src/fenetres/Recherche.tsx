import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icone } from "../components/Icone";
import { image } from "../lib/images";
import { useMagasin } from "../lib/magasin";
import { fenetreOuverte } from "../lib/magasins";
import { chercher, preparer, type EntreePreparee } from "../lib/recherche/chercher";
import { entrees, entreesPopulaires, type Entree } from "../lib/recherche/entrees";
import { viserBloc } from "../navigation/adresse";
import { lireLesBlocs } from "./blocsDesPages";
import { BoutonFermer, Fenetre } from "./Fenetre";

let preparees: EntreePreparee[] | null = null;

/** Prêt à la première recherche seulement, pour ne pas ralentir l'ouverture du site. */
function trouver(saisie: string): Entree[] {
  if (!saisie.trim()) return entreesPopulaires;
  preparees ??= [...entrees, ...lireLesBlocs()].map(preparer);
  return chercher(saisie.trim(), preparees);
}

export function Recherche() {
  const [ouverte, ouvrir] = useMagasin(fenetreOuverte);
  const visible = ouverte === "recherche";
  const [saisie, setSaisie] = useState("");
  const [resultats, setResultats] = useState(entreesPopulaires);
  const [choisi, setChoisi] = useState(0);
  const champ = useRef<HTMLInputElement>(null);
  const liste = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (visible) champ.current?.select();
  }, [visible]);

  const surSaisie = (texte: string) => {
    setSaisie(texte);
    setResultats(trouver(texte));
    setChoisi(0);
  };

  const fermer = () => {
    setChoisi(0);
    ouvrir(null);
  };

  const liens = () => liste.current?.querySelectorAll("a") ?? [];
  const surTouche = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      fermer();
    } else if (e.key === "Enter") {
      e.preventDefault();
      liens()[choisi]?.click();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!resultats.length) return;
      const suivant = (choisi + (e.key === "ArrowDown" ? 1 : -1) + resultats.length) % resultats.length;
      setChoisi(suivant);
      liens()[suivant]?.scrollIntoView({ block: "nearest" });
    }
  };

  return (
    <Fenetre id="cherche" nom="Chercher" ouverte={visible} surFermeture={fermer}>
      <div className="haut">
        <input
          ref={champ}
          id="q"
          type="search"
          placeholder="Planeur, kraken, sharpstone..."
          autoComplete="off"
          aria-label="Chercher dans le guide"
          value={saisie}
          onChange={(e) => surSaisie(e.target.value)}
          onKeyDown={surTouche}
        />
        <BoutonFermer />
      </div>
      <div id="res" ref={liste}>
        {!saisie.trim() && <p className="petit">Souvent cherchés</p>}
        {resultats.map(({ titre, genre, lien, icone, bloc }, i) => (
          <a
            key={`${genre} ${lien} ${titre}`}
            href={lien}
            className={i === choisi ? "sel" : undefined}
            onClick={() => viserBloc(bloc ?? null, lien)}
          >
            <Icone key={icone} cle={icone} />
            <span>{titre}</span>
            <small>{genre}</small>
          </a>
        ))}
        {!resultats.length && (
          <p className="vide nunu">
            <img src={image("ui/nunure.svg")} width="64" height="64" alt="" />
            Même le Nunure n'a rien trouvé. Essaie avec un autre mot, ou le nom anglais.
          </p>
        )}
      </div>
    </Fenetre>
  );
}
