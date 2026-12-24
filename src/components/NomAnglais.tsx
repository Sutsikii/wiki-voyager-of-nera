/** Le nom anglais, quand il diffère du nom français affiché à côté. */
export function NomAnglais({ objet }: { objet?: { fr: string | null; en: string } }) {
  return objet?.fr && objet.fr !== objet.en ? <i className="en">{objet.en}</i> : null;
}
