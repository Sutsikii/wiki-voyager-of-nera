import { useEffect, useRef, type FormEvent } from "react";
import type { PointCarte } from "../../data/types";
import { defilementDoux } from "../../lib/preferences";
import { categories, LONGUEUR_DETAIL, LONGUEUR_TITRE } from "./points";

interface Props {
  /** L'endroit choisi sur la carte. Sans lui, le formulaire est caché. */
  pose: { x: number; y: number } | null;
  surAjout: (point: PointCarte) => void;
  surAnnulation: () => void;
}

/** Nommer le point qu'on vient de poser. */
export function FormulairePoint({ pose, surAjout, surAnnulation }: Props) {
  const formulaire = useRef<HTMLFormElement>(null);
  const titre = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!pose) return;
    titre.current?.focus({ preventScroll: true });
    formulaire.current?.scrollIntoView({ block: "nearest", behavior: defilementDoux });
  }, [pose]);

  const surEnvoi = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const champs = new FormData(e.currentTarget);
    const lire = (nom: string) => String(champs.get(nom) ?? "").trim();
    if (!lire("titre") || !pose) return;
    surAjout({ c: lire("categorie"), t: lire("titre"), d: lire("detail"), ...pose });
    e.currentTarget.reset();
  };

  return (
    <form id="nouveau" ref={formulaire} hidden={!pose} onSubmit={surEnvoi}>
      <div className="ligne">
        <label htmlFor="np-t">Nom du point</label>
        <input
          ref={titre}
          id="np-t"
          name="titre"
          maxLength={LONGUEUR_TITRE}
          required
          placeholder="Ruine au nord de la plage"
        />
      </div>
      <div className="ligne">
        <label htmlFor="np-c">Catégorie</label>
        <select id="np-c" name="categorie">
          {categories.map(({ id, nom }) => (
            <option key={id} value={id}>
              {nom}
            </option>
          ))}
        </select>
      </div>
      <div className="ligne">
        <label htmlFor="np-d">Un détail utile</label>
        <input
          id="np-d"
          name="detail"
          maxLength={LONGUEUR_DETAIL}
          placeholder="Entrée sous l'eau, prends une torche"
        />
      </div>
      <div className="envoi">
        <button className="gros">Enregistrer</button>
        <button type="button" className="gros pale" onClick={surAnnulation}>
          Annuler
        </button>
      </div>
    </form>
  );
}
