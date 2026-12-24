import type { DateIso } from "../data/types";
import { dateEnFrancais } from "../lib/texte";

/** La note de mise à jour qui confirme une info. */
export function Source({ date }: { date?: DateIso | null }) {
  return date ? <small className="src">Note du {dateEnFrancais(date)}</small> : null;
}
