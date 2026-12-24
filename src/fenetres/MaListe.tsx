import { IconeObjet } from "../components/Icone";
import { lienVers, nomDe, recetteDe } from "../lib/catalogue";
import { ingredientsPour, totalARamasser } from "../lib/fabrication";
import { image } from "../lib/images";
import { useMagasin } from "../lib/magasin";
import { fenetreOuverte, maListe, ressourcesCochees } from "../lib/magasins";
import { sansCle } from "../lib/objets";
import { BoutonFermer, Fenetre } from "./Fenetre";

function ListeVide() {
  return (
    <div className="rien">
      <img src={image("ui/nunure.svg")} width="130" height="130" alt="" />
      <p>
        Rien à avaler pour l'instant. Ouvre un craft et clique « Ajouter à ma liste » : le total des
        ressources se calcule ici.
      </p>
      <a className="gros" href="#crafts">
        Voir les crafts
      </a>
    </div>
  );
}

function ARamasser({ ressources }: { ressources: [en: string, quantite: number][] }) {
  const [cochees, cocher] = useMagasin(ressourcesCochees);
  return (
    <>
      <h3>À ramasser</h3>
      <ul className="ingr cochable">
        {ressources.map(([en, quantite]) => (
          <li key={en}>
            <label>
              <input
                type="checkbox"
                checked={cochees[en] ?? false}
                onChange={(e) => cocher({ ...cochees, [en]: e.target.checked })}
              />
              <IconeObjet en={en} />
              <b>{quantite}</b>
              <span>{nomDe(en)}</span>
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}

function Contenu() {
  const [liste, changer] = useMagasin(maListe);
  // Un craft retiré du jeu peut rester dans la liste d'un joueur.
  const voulus = Object.entries(liste).filter(([en]) => recetteDe.has(en));
  if (!voulus.length) return <ListeVide />;

  const vider = () => {
    changer({});
    ressourcesCochees.ecrire({});
  };
  return (
    <>
      <ul className="ingr">
        {voulus.map(([en, quantite]) => (
          <li key={en}>
            <a href={lienVers(en)}>
              <IconeObjet en={en} />
              <b>{quantite}</b>
              <span>{nomDe(en)}</span>
            </a>
            <button
              className="croix"
              aria-label={`Retirer ${nomDe(en)}`}
              onClick={() => changer(sansCle(liste, en))}
            >
              ×
            </button>
          </li>
        ))}
      </ul>
      <ARamasser
        ressources={totalARamasser(voulus.flatMap(([en, quantite]) => ingredientsPour(en, quantite)))}
      />
      <button className="gros pale" id="vider" onClick={vider}>
        Vider la liste
      </button>
    </>
  );
}

/** Les crafts que le joueur veut faire, et le total de ce qu'il doit ramasser. */
export function MaListe() {
  const [ouverte, ouvrir] = useMagasin(fenetreOuverte);
  const visible = ouverte === "liste";
  return (
    <Fenetre id="ma-liste" nom="Ma liste" ouverte={visible} surFermeture={() => ouvrir(null)}>
      <div className="haut">
        <h2>Ma liste</h2>
        <BoutonFermer />
      </div>
      <div id="liste-corps">{visible && <Contenu />}</div>
    </Fenetre>
  );
}
