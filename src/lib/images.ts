/** Adresse d'une image de public/img, valable aussi quand le site est servi depuis un sous-dossier. */
export function image(chemin: string): string {
  return `${import.meta.env.BASE_URL}img/${chemin}`;
}
