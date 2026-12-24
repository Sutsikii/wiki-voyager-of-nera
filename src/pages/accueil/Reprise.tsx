import { Icone } from "../../components/Icone";
import { Jauge } from "../../components/Jauge";
import { creatures } from "../../data/creatures";
import { etapes } from "../../data/premiereHeure";
import { useMagasin } from "../../lib/magasin";
import { carnet, etapesFaites, maListe, niveauDuJoueur } from "../../lib/magasins";
import { NIVEAU_MAX } from "../../lib/niveaux";
import { pluriel } from "../../lib/texte";
import { cleDe, pointsCochables, pointsTrouves } from "../carte-interactive/points";

interface Carte {
  lien: string;
  icone: string;
  titre: string;
  texte: string;
  part: number;
}

function CarteReprise({ lien, icone, titre, texte, part }: Carte) {
  return (
    <a className="reprise" href={lien}>
      <Icone cle={icone} taille="moyenne" />
      <span>
        <b>{titre}</b>
        {texte}
        <Jauge part={part} />
      </span>
    </a>
  );
}

/** « Reprends où tu en étais » : la progression enregistrée du joueur. */
export function Reprise() {
  const [trouves] = useMagasin(pointsTrouves);
  const nombreVus = pointsCochables.filter((point) => trouves.includes(cleDe(point))).length;
  const [faites] = useMagasin(etapesFaites);
  const [croisees] = useMagasin(carnet);
  const [liste] = useMagasin(maListe);
  const [niveau] = useMagasin(niveauDuJoueur);
  const nombreFaites = etapes.filter(({ id }) => faites[id]).length;
  const nombreCroisees = creatures.filter(({ id }) => croisees[id]).length;
  const nombreListe = Object.keys(liste).length;
  return (
    <div className="trois" id="resume">
      <CarteReprise
        lien="#niveau"
        icone="ile:niveau"
        titre="Ton niveau"
        texte={niveau ? `Niveau ${niveau} sur ${NIVEAU_MAX}` : "Vois ce que tu débloques"}
        part={niveau / NIVEAU_MAX}
      />
      <CarteReprise
        lien="#debuter"
        icone="ile:debuter"
        titre="Première heure"
        texte={`${nombreFaites} étape${pluriel(nombreFaites)} sur ${etapes.length}`}
        part={nombreFaites / etapes.length}
      />
      <CarteReprise
        lien="#tresor"
        icone="ile:tresor"
        titre="Ta carte"
        texte={
          nombreVus
            ? `${nombreVus} point${pluriel(nombreVus)} vu${pluriel(nombreVus)} sur ${pointsCochables.length}`
            : "Coche ce que tu as vu"
        }
        part={nombreVus / pointsCochables.length}
      />
      <CarteReprise
        lien="#bestiaire"
        icone="bete:glimmerling"
        titre="Ton carnet"
        texte={`${nombreCroisees} créature${pluriel(nombreCroisees)} sur ${creatures.length}`}
        part={nombreCroisees / creatures.length}
      />
      <CarteReprise
        lien="#crafts"
        icone="objet:Small Storage Basket"
        titre="Ta liste"
        texte={nombreListe ? `${nombreListe} objet${pluriel(nombreListe)} à fabriquer` : "Encore vide"}
        part={nombreListe ? 1 : 0}
      />
    </div>
  );
}
