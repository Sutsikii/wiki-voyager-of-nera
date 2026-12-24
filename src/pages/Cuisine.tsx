import { Fragment } from "react";
import { Bloc } from "../components/Bloc";
import { Filtres } from "../components/Choix";
import { IconeObjet } from "../components/Icone";
import { Page } from "../components/Page";
import { Pastille } from "../components/Pastille";
import { plats } from "../data/plats";
import type { Plat } from "../data/types";
import { nomDe } from "../lib/catalogue";
import { useMagasin } from "../lib/magasin";
import { menuDuRepas, triDesPlats } from "../lib/magasins";
import { variables } from "../lib/style";

const NOMBRE_ASSIETTES = 2;

/** Plats qui remplissent les jauges, puis philtres et bouillons qui ont un effet. */
const PLATS = plats.filter((p) => p.palier && !p.effet);
const REMEDES = plats.filter((p) => p.effet);

const JAUGES = [
  { mesure: "sante", nom: "Santé", maximum: 250, couleur: "#ff5d5d", couleurFiche: "#ff5d5d" },
  { mesure: "endurance", nom: "Endurance", maximum: 100, couleur: "#ffd23f", couleurFiche: "#e0ac00" },
  { mesure: "oxygene", nom: "Oxygène", maximum: 50, couleur: "#5fd8ff", couleurFiche: "#1fa8d8" },
] as const;
type Mesure = (typeof JAUGES)[number]["mesure"];

const TRIS: { valeur: Mesure; nom: string }[] = [
  { valeur: "sante", nom: "Le plus de santé" },
  { valeur: "endurance", nom: "Le plus d'endurance" },
  { valeur: "oxygene", nom: "Le plus d'oxygène" },
];

/** Part minimale d'une barre, pour que son chiffre reste lisible. */
const PART_MINIMUM = 9;

function listeDesIngredients(plat: Plat): string {
  return plat.ingredients.map(([quantite, en]) => `${quantite} ${nomDe(en)}`).join(", ");
}

/** Ajoute un plat, ou l'enlève s'il est déjà pris et que les assiettes sont pleines. */
function choisir(menu: string[], id: string): string[] {
  const place = menu.indexOf(id);
  if (menu.length >= NOMBRE_ASSIETTES && place >= 0) return menu.toSpliced(place, 1);
  return [...menu, id].slice(-NOMBRE_ASSIETTES);
}

function Repas({ menu, retirer }: { menu: string[]; retirer: (place: number) => void }) {
  const choisis = menu.map((id) => PLATS.find((p) => p.id === id)).filter((p) => p !== undefined);
  return (
    <div className="repas" id="repas">
      {Array.from({ length: NOMBRE_ASSIETTES }, (_, i) => {
        const plat = choisis[i];
        return (
          <Fragment key={i}>
            {i > 0 && <span className="et">et</span>}
            {plat ? (
              <button
                className="assiette"
                aria-label={`Retirer ${plat.fr}`}
                title="Retirer"
                onClick={() => retirer(i)}
              >
                <IconeObjet en={plat.en} taille="moyenne" />
                <b>{plat.fr}</b>
              </button>
            ) : (
              <span className="assiette vide">Choisis un plat</span>
            )}
          </Fragment>
        );
      })}
      <div className="somme">
        {JAUGES.map(({ mesure, nom, maximum, couleur }) => {
          const total = choisis.reduce((somme, plat) => somme + plat[mesure], 0);
          const part = Math.max(PART_MINIMUM, (total / maximum) * 100);
          return (
            <div key={mesure}>
              <span>{nom}</span>
              <i style={variables({ w: `${part}%`, c: couleur })}>+{total}</i>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function Cuisine() {
  const [menu, setMenu] = useMagasin(menuDuRepas);
  const [tri, setTri] = useMagasin(triDesPlats);
  const tries = [...PLATS].sort((a, b) => b[tri] - a[tri] || b.sante - a.sante);

  return (
    <Page
      rubrique="cuisine"
      titre="Compose ton repas"
      intro="Deux plats agissent en même temps, et tu peux prendre deux fois le même. Quand tes deux assiettes sont pleines, reclique sur un plat pour en retirer un."
      icone="ile:cuisine"
    >
      <Repas menu={menu} retirer={(place) => setMenu(menu.toSpliced(place, 1))} />
      <Filtres id="tri" options={TRIS} choisi={tri} surChoix={setTri} />
      <div className="grille plats" id="liste">
        {tries.map((plat) => (
          <button
            key={plat.id}
            className="cplat"
            aria-pressed={menu.includes(plat.id)}
            onClick={() => setMenu(choisir(menu, plat.id))}
          >
            {menu.filter((id) => id === plat.id).length > 1 && <span className="fois">x2</span>}
            <IconeObjet en={plat.en} taille="moyenne" />
            <b>{plat.fr}</b>
            <span className="stats">
              {JAUGES.map(({ mesure, couleurFiche }) => (
                <i key={mesure} style={variables({ c: couleurFiche })}>
                  {plat[mesure]}
                </i>
              ))}
            </span>
            <small>{listeDesIngredients(plat)}</small>
          </button>
        ))}
      </div>
      <Bloc id="remedes" titre="Philtres et bouillons">
        <ul className="ingr">
          {REMEDES.map((plat) => (
            <li key={plat.id}>
              <span className="nolien">
                <IconeObjet en={plat.en} />
                <span>
                  {plat.fr}
                  <i className="en">{plat.en}</i>
                </span>
              </span>
              <small className="fab">
                {plat.effet}. {listeDesIngredients(plat)}
              </small>
            </li>
          ))}
        </ul>
      </Bloc>
      <p className="petit">
        <Pastille statut="jeu" /> Pour les ingrédients. Les chiffres de santé, d'endurance et d'oxygène
        viennent en partie de relevés de joueurs.
      </p>
    </Page>
  );
}
