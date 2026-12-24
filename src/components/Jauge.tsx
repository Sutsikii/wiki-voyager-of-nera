export function Jauge({ part }: { part: number }) {
  return (
    <span className="jauge">
      <i style={{ width: `${part * 100}%` }} />
    </span>
  );
}

/** Une jauge et sa phrase : « 3 étapes sur 8 ». */
export function Progression({ part, texte, clair }: { part: number; texte: string; clair?: boolean }) {
  return (
    <div className={clair ? "avance clair" : "avance"}>
      <Jauge part={part} />
      <p aria-live="polite">{texte}</p>
    </div>
  );
}
