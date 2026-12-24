import type { ReactNode } from "react";

interface Props {
  /** L'ancre du bloc sera s-<id>. La recherche s'en sert pour y mener. */
  id: string;
  titre: string;
  genre?: "alerte" | "conseil" | "futur";
  children: ReactNode;
}

/** Une section titrée d'une page. */
export function Bloc({ id, titre, genre, children }: Props) {
  return (
    <section className={genre ? `bloc ${genre}` : "bloc"} id={`s-${id}`}>
      <h2>{titre}</h2>
      {children}
    </section>
  );
}
