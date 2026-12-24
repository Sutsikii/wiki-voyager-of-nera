import { useContext, type ReactNode } from "react";
import { pageASignaler } from "../lib/magasins";
import { TitreDePage } from "../navigation/TitreDePage";
import { Bandeau, type PropsBandeau } from "./Bandeau";
import { Photo } from "./Photo";

interface Props extends PropsBandeau {
  /** Photo du jeu en haut de page, voir data/photos.ts. */
  photo?: string;
  /** Mise en page particulière : « fiche » ou « aider ». */
  disposition?: "fiche" | "aider";
  /** Cache le lien « Une erreur ou un oubli ? ». */
  sansSignalement?: boolean;
  children: ReactNode;
}

/** Le cadre commun à toutes les pages du guide. */
export function Page({ photo, disposition, sansSignalement, children, ...bandeau }: Props) {
  const titre = useContext(TitreDePage);
  return (
    <>
      <Bandeau {...bandeau} />
      <div className={disposition ? `in page ${disposition}` : "in page"}>
        {photo && <Photo nom={photo} />}
        {children}
        {!sansSignalement && (
          <p className="coquille">
            <a href="#signaler" onClick={() => pageASignaler.ecrire(titre)}>
              Une erreur ou un oubli sur cette page ? Dis-le-nous
            </a>
          </p>
        )}
      </div>
    </>
  );
}
