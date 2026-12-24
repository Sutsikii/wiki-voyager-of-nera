/** Copie d'un objet sans une de ses clés. */
export function sansCle<T>(objet: Record<string, T>, cle: string): Record<string, T> {
  return Object.fromEntries(Object.entries(objet).filter(([k]) => k !== cle));
}
