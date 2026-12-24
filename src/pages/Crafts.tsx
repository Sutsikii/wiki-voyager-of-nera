import { Filtres } from "../components/Choix";
import { IconeObjet } from "../components/Icone";
import { NomAnglais } from "../components/NomAnglais";
import { Page } from "../components/Page";
import { Pastille } from "../components/Pastille";
import { recettes } from "../data/recettes";
import { stations } from "../data/stations";
import type { Recette } from "../data/types";
import { useMagasin } from "../lib/magasin";
import { AUCUN_FILTRE, filtresCrafts, rayonsOuverts } from "../lib/magasins";
import { normaliser, pluriel } from "../lib/texte";

const ORDRE_DES_RAYONS = [
  "Outils",
  "Armes",
  "Boucliers",
  "Flèches",
  "Armure",
  "Accessoires",
  "Voyage",
  "Soins",
  "Potions",
  "Matériaux",
  "Graines",
  "Reflets",
  "Esprits",
  "Stations",
  "Bateau",
  "Rangement et utile",
  "Murs, sols et toits",
  "Meubles",
  "Lumières",
  "Décoration",
];
const RAYONS = [...new Set(recettes.map((r) => r.type))].sort(
  (a, b) => ORDRE_DES_RAYONS.indexOf(a) - ORDRE_DES_RAYONS.indexOf(b),
);
const STATIONS = [...new Set(recettes.map((r) => r.station))];

/** Sur téléphone, les rayons arrivent repliés. */
const petitEcran = matchMedia("(max-width:640px)");

function filtrer({ t, s, n, q }: typeof AUCUN_FILTRE): Recette[] {
  const cherche = normaliser(q);
  return recettes.filter(
    (r) =>
      (!t || r.type === t) &&
      (!s || r.station === s) &&
      (r.niveau ?? 0) <= n &&
      (!cherche || normaliser([r.fr, r.en, r.ancienNom, r.effet].join(" ")).includes(cherche)),
  );
}

function CarteCraft({ recette }: { recette: Recette }) {
  return (
    <a className="ccraft" href={`#craft-${recette.id}`}>
      <IconeObjet en={recette.en} />
      <span>
        <b>{recette.fr || recette.en}</b>
        <NomAnglais objet={recette} />
      </span>
      <small>{recette.niveau ? `niv. ${recette.niveau}` : ""}</small>
    </a>
  );
}

function Rayon({ nom, crafts, filtre }: { nom: string; crafts: Recette[]; filtre: boolean }) {
  const [ouverts, setOuverts] = useMagasin(rayonsOuverts);
  const ouvert = filtre || (ouverts[nom] ?? !petitEcran.matches);
  const parNiveau = [...crafts].sort((a, b) => (a.niveau ?? 99) - (b.niveau ?? 99));
  return (
    <details
      className="rayon"
      open={ouvert}
      onToggle={(e) => {
        // On ne retient le choix du joueur que quand aucun filtre n'ouvre les rayons d'office.
        if (!filtre && e.currentTarget.open !== ouvert)
          setOuverts({ ...ouverts, [nom]: e.currentTarget.open });
      }}
    >
      <summary>
        <h2>{nom}</h2>
        <b>{crafts.length}</b>
      </summary>
      <div className="grille crafts">
        {parNiveau.map((recette) => (
          <CarteCraft key={recette.id} recette={recette} />
        ))}
      </div>
    </details>
  );
}

export function Crafts() {
  const [filtres, setFiltres] = useMagasin(filtresCrafts);
  const modifier = (champ: Partial<typeof AUCUN_FILTRE>) => setFiltres({ ...filtres, ...champ });
  const trouvees = filtrer(filtres);
  const filtre = Boolean(filtres.t || filtres.s || filtres.q);

  return (
    <Page
      rubrique="crafts"
      titre="Tous les crafts"
      intro={`${recettes.length} recettes. Clique un objet pour voir ses ingrédients, où les trouver et le total à ramasser.`}
      icone="ile:crafts"
    >
      <a className="gros versus" href="#comparer">
        Quelle différence entre deux objets proches ?
      </a>
      <div className="outils">
        <label className="champ">
          <span className="sr">Filtrer par nom</span>
          <input
            id="cq"
            type="search"
            placeholder="Arrosoir, planeur, tidemetal..."
            value={filtres.q}
            onChange={(e) => modifier({ q: e.target.value })}
          />
        </label>
        <label className="champ">
          <span className="sr">Station</span>
          <select id="cs" value={filtres.s} onChange={(e) => modifier({ s: e.target.value })}>
            <option value="">Toutes les stations</option>
            {STATIONS.map((station) => (
              <option key={station} value={station}>
                {stations[station]}
              </option>
            ))}
          </select>
        </label>
        <label className="niveau">
          Jusqu'au niveau <b>{filtres.n}</b>
          <input
            id="cn"
            type="range"
            min="1"
            max={AUCUN_FILTRE.n}
            value={filtres.n}
            onChange={(e) => modifier({ n: Number(e.target.value) })}
          />
        </label>
      </div>
      <Filtres
        id="ct"
        options={["", ...RAYONS].map((valeur) => ({ valeur, nom: valeur || "Tout" }))}
        choisi={filtres.t}
        surChoix={(t) => modifier({ t })}
      />
      <p className="petit" id="compte" aria-live="polite">
        {trouvees.length} recette{pluriel(trouvees.length)}
      </p>
      <div id="liste">
        {RAYONS.map((nom) => {
          const crafts = trouvees.filter((r) => r.type === nom);
          // Un nouveau filtre rouvre les rayons fermés à la main.
          const cle = `${nom}|${filtres.t}|${filtres.s}|${filtre}`;
          return crafts.length > 0 && <Rayon key={cle} nom={nom} crafts={crafts} filtre={filtre} />;
        })}
        {!trouvees.length && (
          <p className="vide">
            Aucune recette avec ces filtres.{" "}
            <button className="lien" id="raz" onClick={() => setFiltres(AUCUN_FILTRE)}>
              Tout remettre à zéro
            </button>
          </p>
        )}
      </div>
      <p className="petit">
        <Pastille statut="jeu" /> Les noms en italique sont en anglais, pour les retrouver dans le jeu ou sur
        les wikis.
      </p>
    </Page>
  );
}
