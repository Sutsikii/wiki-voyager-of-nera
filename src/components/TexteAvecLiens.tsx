const LIEN = /\[([^\]]+)\]\((#[a-z0-9-]+)\)/;

/** Affiche un texte où [nom](#page) devient un lien. */
export function TexteAvecLiens({ texte }: { texte: string }) {
  // split garde les deux groupes : texte, nom, adresse, texte, nom, adresse, texte...
  const morceaux = texte.split(new RegExp(LIEN, "g"));
  return morceaux.map((morceau, i) => {
    if (i % 3 === 0) return morceau;
    return i % 3 === 1 ? (
      <a key={i} href={morceaux[i + 1]}>
        {morceau}
      </a>
    ) : null;
  });
}
