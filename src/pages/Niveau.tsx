import { Bloc } from "../components/Bloc";
import { CarteCraft } from "../components/CarteCraft";
import { IconeObjet } from "../components/Icone";
import { Page } from "../components/Page";
import { PageSuivante } from "../components/PageSuivante";
import { Pastille } from "../components/Pastille";
import { PuceObjet } from "../components/Puces";
import type { Recette } from "../data/types";
import { useMagasin } from "../lib/magasin";
import { AUCUN_FILTRE, filtresCrafts, niveauDuJoueur } from "../lib/magasins";
import { equipementAuNiveau, NIVEAU_MAX, niveauValide, nouveautesDuNiveau } from "../lib/niveaux";
import { pluriel } from "../lib/texte";

/** Les familles à suivre, voir data/familles.ts. */
const EQUIPEMENT = [
  { titre: "Outils", familles: ["pioches", "haches", "couteaux"] },
  { titre: "Armes", familles: ["lames", "lances", "arcs", "boucliers"] },
  { titre: "Armure", familles: ["casques", "torses", "jambes"] },
  { titre: "Pour tenir le coup", familles: ["soins", "oxygene", "masques", "focus"] },
];

const NIVEAUX_A_VENIR = 3;

const piecesDeBase = (nombre: number) => `${nombre} pièce${pluriel(nombre)} pour ta base`;

function Puces({ recettes }: { recettes: Recette[] }) {
  return (
    <div className="puces">
      {recettes.map(({ id, en }) => (
        <PuceObjet key={id} en={en} />
      ))}
    </div>
  );
}

function Nouveautes({ niveau }: { niveau: number }) {
  const { utiles, pourLaBase } = nouveautesDuNiveau(niveau);
  return (
    <Bloc id="nouveau" titre={`Nouveau au niveau ${niveau}`}>
      {utiles.length > 0 ? (
        <div className="grille crafts">
          {utiles.map((recette) => (
            <CarteCraft key={recette.id} recette={recette} />
          ))}
        </div>
      ) : (
        <p>Rien à part de quoi construire et décorer.</p>
      )}
      {pourLaBase.length > 0 && (
        <details className="pieces" key={niveau}>
          <summary>
            {utiles.length > 0 && "Et "}
            {piecesDeBase(pourLaBase.length)}
          </summary>
          <Puces recettes={pourLaBase} />
        </details>
      )}
    </Bloc>
  );
}

function LigneEquipement({ famille, niveau }: { famille: string; niveau: number }) {
  const { famille: nom, actuel, prochain } = equipementAuNiveau(famille, niveau);
  const montre = actuel ?? prochain;
  if (!montre) return null;
  const suite = prochain
    ? `${actuel ? "Ensuite" : "Premier"} : ${prochain.fr || prochain.en}, niveau ${prochain.niveau}`
    : "Rien de plus haut";
  const contenu = (
    <>
      <IconeObjet en={montre.en} />
      <span>
        <b>{actuel ? actuel.fr || actuel.en : nom}</b>
        <small>{suite}</small>
      </span>
    </>
  );
  return (
    <li className={actuel ? undefined : "rien"}>
      <a href={`#craft-${montre.id}`}>{contenu}</a>
    </li>
  );
}

function AVenir({ niveau }: { niveau: number }) {
  const suivants = Array.from({ length: NIVEAUX_A_VENIR }, (_, i) => niveau + 1 + i).filter(
    (n) => n <= NIVEAU_MAX,
  );
  return (
    <Bloc id="suite" titre="Ce qui arrive">
      {suivants.map((n) => {
        const { utiles, pourLaBase } = nouveautesDuNiveau(n);
        return (
          <div key={n} className="palier-a-venir">
            <h3>Niveau {n}</h3>
            {utiles.length > 0 && <Puces recettes={utiles} />}
            {pourLaBase.length > 0 && (
              <p className="petit">
                {utiles.length > 0 && "Et "}
                {piecesDeBase(pourLaBase.length)}
              </p>
            )}
          </div>
        );
      })}
      {!suivants.length && <p>Tu as ouvert tout ce que l'Arbre du savoir propose aujourd'hui.</p>}
    </Bloc>
  );
}

export function Niveau() {
  const [enregistre, setNiveau] = useMagasin(niveauDuJoueur);
  const niveau = niveauValide(enregistre);

  return (
    <Page
      rubrique="niveau"
      titre={
        <>
          Je suis niveau <span className="mon-niveau">{niveau}</span>
        </>
      }
      intro="Dis ton niveau, on te montre ce que tu peux fabriquer maintenant et ce qui arrive ensuite."
      icone="ile:niveau"
    >
      <div className="regle">
        <button aria-label="Un niveau de moins" disabled={niveau <= 1} onClick={() => setNiveau(niveau - 1)}>
          −
        </button>
        <input
          type="range"
          min="1"
          max={NIVEAU_MAX}
          value={niveau}
          aria-label="Ton niveau"
          onChange={(e) => setNiveau(Number(e.target.value))}
        />
        <button
          aria-label="Un niveau de plus"
          disabled={niveau >= NIVEAU_MAX}
          onClick={() => setNiveau(niveau + 1)}
        >
          +
        </button>
      </div>

      <Nouveautes niveau={niveau} />

      <Bloc id="equipement" titre="Ton équipement">
        <p>Le plus avancé que tu peux fabriquer, et le prochain à viser.</p>
        <div className="equipement">
          {EQUIPEMENT.map(({ titre, familles }) => (
            <section key={titre}>
              <h3>{titre}</h3>
              <ul>
                {familles.map((famille) => (
                  <LigneEquipement key={famille} famille={famille} niveau={niveau} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      </Bloc>

      <AVenir niveau={niveau} />

      <p>
        <a
          className="gros tout-voir"
          href="#crafts"
          onClick={() => filtresCrafts.ecrire({ ...AUCUN_FILTRE, n: niveau })}
        >
          Toutes les recettes jusqu'au niveau {niveau}
        </a>
      </p>
      <p className="petit">
        <Pastille statut="jeu" /> C'est le niveau où la recette s'ouvre dans l'Arbre du savoir. Celles qui se
        trouvent en explorant ou qui viennent d'un bonus n'apparaissent pas ici.
      </p>
      <PageSuivante id="multijoueur" />
    </Page>
  );
}
