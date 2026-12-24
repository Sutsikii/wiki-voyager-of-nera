import type { CSSProperties } from "react";

/** Variables CSS pour l'attribut style : variables({ c: "#fff" }) donne --c: #fff. */
export function variables(valeurs: Record<string, string | undefined>): CSSProperties {
  return Object.fromEntries(
    Object.entries(valeurs)
      .filter(([, valeur]) => valeur !== undefined)
      .map(([nom, valeur]) => [`--${nom}`, valeur]),
  );
}
