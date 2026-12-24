import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";

interface Props {
  id: string;
  /** Lu par les lecteurs d'écran. */
  nom: string;
  ouverte: boolean;
  surFermeture: () => void;
  /** Un clic n'importe où la ferme, pas seulement sur un lien ou autour. */
  fermerAuClic?: boolean;
  children: ReactNode;
}

/** Une fenêtre par-dessus la page. Elle se ferme avec Échap, un clic autour, un lien ou le bouton Fermer. */
export function Fenetre({ id, nom, ouverte, surFermeture, fermerAuClic, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (ouverte) ref.current?.showModal();
    else ref.current?.close();
  }, [ouverte]);

  const surClic = (e: MouseEvent<HTMLDialogElement>) => {
    const cible = e.target as Element;
    if (fermerAuClic || cible === e.currentTarget || cible.closest("a, .fermer")) surFermeture();
  };

  return (
    <dialog ref={ref} id={id} aria-label={nom} onClick={surClic} onClose={surFermeture}>
      {children}
    </dialog>
  );
}

export function BoutonFermer() {
  return <button className="fermer">Fermer</button>;
}
