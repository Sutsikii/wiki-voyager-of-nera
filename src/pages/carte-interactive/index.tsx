import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Bloc } from "../../components/Bloc";
import { BoutonsDeChoix } from "../../components/Choix";
import { Progression } from "../../components/Jauge";
import { Page } from "../../components/Page";
import { PageSuivante } from "../../components/PageSuivante";
import type { PointCarte } from "../../data/types";
import { useMagasin } from "../../lib/magasin";
import { viseeDeLaCarte } from "../../lib/magasins";
import { defilementDoux } from "../../lib/preferences";
import { copier } from "../../lib/pressePapiers";
import { pluriel } from "../../lib/texte";
import { Calques } from "./Calques";
import { FichePoint } from "./FichePoint";
import { FormulairePoint } from "./FormulairePoint";
import { Plan, type CommandesDuPlan } from "./Plan";
import {
  biomes,
  calquesAffiches,
  cleDe,
  estCochable,
  exporterProgression,
  filtreCarte,
  lireImport,
  mesPoints,
  pointsAffichables,
  pointsCochables,
  pointsTrouves,
  pointVise,
  type FiltreCarte,
  type PointAffiche,
} from "./points";
import { Sauvegarde } from "./Sauvegarde";

const FILTRES: { valeur: FiltreCarte; nom: string }[] = [
  { valeur: "", nom: "Tous" },
  { valeur: "reste", nom: "À trouver" },
  { valeur: "vus", nom: "Déjà vus" },
];

const BOUTONS_BIOMES: { id: string | null; nom: string }[] = [{ id: null, nom: "Tout Nera" }, ...biomes];

export function CarteInteractive() {
  const [calquesDuJoueur, setCalquesDuJoueur] = useMagasin(calquesAffiches);
  const [trouves, setTrouves] = useMagasin(pointsTrouves);
  const [filtreDuJoueur, setFiltreDuJoueur] = useMagasin(filtreCarte);
  const [miens, setMiens] = useMagasin(mesPoints);

  /** Venu d'une fiche : on ne montre que ce qu'elle demande, sans toucher aux choix enregistrés. */
  const [demande] = useState(viseeDeLaCarte.lire);
  const [visee, setVisee] = useState(() => demande && { ...demande, filtre: "" as FiltreCarte });
  const calques = visee?.categories ?? calquesDuJoueur;
  const filtre = visee?.filtre ?? filtreDuJoueur;
  const setCalques = (affiches: string[]) => {
    setCalquesDuJoueur(affiches);
    setVisee(null);
  };
  const setFiltre = (valeur: FiltreCarte) =>
    visee ? setVisee({ ...visee, filtre: valeur }) : setFiltreDuJoueur(valeur);

  const [choisi, setChoisi] = useState<string | null>(() => pointVise(demande)?.id ?? null);
  const [marquage, setMarquage] = useState(false);
  const [placement, setPlacement] = useState(false);
  const [pose, setPose] = useState<{ x: number; y: number } | null>(null);
  /** Texte du formulaire d'import, ou `null` quand il est fermé. */
  const [aImporter, setAImporter] = useState<string | null>(null);
  const [messageProgression, setMessageProgression] = useState("");
  const [messagePoints, setMessagePoints] = useState("");

  const plan = useRef<CommandesDuPlan>(null);
  const zoneImport = useRef<HTMLTextAreaElement>(null);
  const importOuvert = aImporter !== null;
  useEffect(() => {
    // Rempli d'avance, il sert à copier à la main : tout est sélectionné.
    if (importOuvert) zoneImport.current?.select();
  }, [importOuvert]);

  useLayoutEffect(() => {
    const point = pointVise(demande);
    if (point) plan.current?.allerAuPoint(point);
    else if (demande?.biome) plan.current?.allerAuBiome(demande.biome);
    viseeDeLaCarte.ecrire(null);
  }, [demande]);

  const cles = new Set(trouves);
  const estVu = (point: PointCarte & { moi?: boolean }) => estCochable(point) && cles.has(cleDe(point));
  const points = pointsAffichables(miens);
  const dansLesCalques = points.filter(
    (p) => calques.includes(p.c) && (!visee?.debut || p.t.startsWith(visee.debut)),
  );
  const visibles = dansLesCalques.filter(
    (p) => !filtre || (filtre === "vus" ? estVu(p) : estCochable(p) && !estVu(p)),
  );
  const pointChoisi = points.find((p) => p.id === choisi);
  const nombreVus = pointsCochables.filter(estVu).length;

  const messageVide = () => {
    if (visibles.length || placement) return "";
    if (!calques.length) return "Rien n'est affiché. Coche une catégorie pour lever le voile.";
    if (filtre === "vus") return "Tu n'as encore rien coché dans ces catégories.";
    if (filtre && dansLesCalques.some(estCochable))
      return "Tu as tout trouvé dans ces catégories. Bien joué !";
    return "Aucun point placé dans ces catégories pour l'instant. Tu peux ajouter les tiens plus bas.";
  };

  const compteDuBiome = (id: string | null) => {
    const siens = pointsCochables.filter((p) => !id || p.b === id);
    return siens.length ? `${siens.filter(estVu).length} / ${siens.length}` : "";
  };

  const arreterPlacement = () => {
    setPlacement(false);
    setPose(null);
  };

  const basculerVu = (point: PointAffiche) => {
    const cle = cleDe(point);
    setTrouves(cles.has(cle) ? trouves.filter((c) => c !== cle) : [...trouves, cle]);
  };

  const surPoint = (point: PointAffiche) => {
    if (marquage && estCochable(point)) {
      basculerVu(point);
      // Avec un filtre, le point coché disparaît : la carte reprend le clavier.
      if (filtre) plan.current?.prendreLeFocus();
    }
    setChoisi(point.id);
  };

  const surPlacement = () => {
    if (placement) return arreterPlacement();
    setMarquage(false);
    setPlacement(true);
    plan.current?.montrer({ block: "center", behavior: defilementDoux });
  };

  const surMarquage = () => {
    if (!marquage) arreterPlacement();
    setMarquage(!marquage);
  };

  const surAjout = (point: PointCarte) => {
    setMiens([...miens, point]);
    if (!calques.includes(point.c)) setCalques([...calques, point.c]);
    arreterPlacement();
    setChoisi(`m${miens.length}`);
    setMessagePoints("C'est placé.");
  };

  const copierProgression = async () => {
    if (!nombreVus) return setMessageProgression("Tu n'as encore rien coché.");
    const texte = exporterProgression(trouves);
    if (await copier(texte))
      return setMessageProgression("Progression copiée. Colle-la dans un message ou sur ton autre appareil.");
    setAImporter(texte);
    setMessageProgression("Copie le texte affiché plus bas.");
  };

  const copierPoints = async () => {
    if (!miens.length) return setMessagePoints("Tu n'as pas encore de point à copier.");
    const texte = JSON.stringify(miens);
    if (await copier(texte))
      return setMessagePoints(
        miens.length > 1
          ? `${miens.length} points copiés. Colle-les dans un message.`
          : "Point copié. Colle-le dans un message.",
      );
    setAImporter(texte);
    setMessagePoints("Copie le texte ci-dessous.");
  };

  const importer = () => {
    const recu = lireImport(aImporter ?? "");
    if (recu.type === "progression") {
      const nouveaux = recu.cles.filter((cle) => !cles.has(cle));
      setTrouves([...trouves, ...nouveaux]);
      setAImporter(null);
      setChoisi(null);
      const s = pluriel(nouveaux.length);
      return setMessagePoints(
        nouveaux.length
          ? `Progression importée : ${nouveaux.length} point${s} coché${s} en plus.`
          : "Rien de nouveau dans cette progression.",
      );
    }
    const nouveaux = recu.points.filter((p) => !miens.some((m) => m.t === p.t && m.x === p.x && m.y === p.y));
    if (!nouveaux.length) return setMessagePoints("Aucun nouveau point trouvé dans ce texte.");
    setMiens([...miens, ...nouveaux]);
    setCalques([...new Set([...calques, ...nouveaux.map((p) => p.c)])]);
    setAImporter(null);
    setMessagePoints(nouveaux.length > 1 ? `${nouveaux.length} points ajoutés.` : "1 point ajouté.");
  };

  return (
    <Page
      rubrique="tresor"
      titre="La carte interactive"
      intro="Affiche ce que tu cherches et coche ce que tu as déjà vu. Tout est caché au départ pour ne rien te gâcher."
      icone="ile:tresor"
    >
      <div className="atlas">
        <Calques
          points={points}
          affiches={calques}
          estVu={estVu}
          surChange={(affiches) => {
            setCalques(affiches);
            setChoisi(null);
          }}
        />
        <div className="plan">
          <div className="explo">
            <Progression
              part={nombreVus / pointsCochables.length}
              texte={
                nombreVus
                  ? `${nombreVus} point${pluriel(nombreVus)} vu${pluriel(nombreVus)} sur ${pointsCochables.length}`
                  : "Rien de coché pour l'instant"
              }
            />
            <div className="montre" role="group" aria-label="Points à montrer">
              <BoutonsDeChoix
                options={FILTRES}
                choisi={filtre}
                surChoix={(valeur) => {
                  setFiltre(valeur);
                  setChoisi(null);
                }}
              />
            </div>
            <button className="gros pale" id="cocher" aria-pressed={marquage} onClick={surMarquage}>
              {marquage ? "Terminer le marquage" : "Marquer en un clic"}
            </button>
          </div>
          <div className="onglets" role="group" aria-label="Aller à un biome">
            {BOUTONS_BIOMES.map(({ id, nom }) => (
              <button key={nom} onClick={() => plan.current?.allerAuBiome(id)}>
                {nom}
                <small>{compteDuBiome(id)}</small>
              </button>
            ))}
          </div>
          <Plan
            ref={plan}
            points={visibles}
            choisi={choisi}
            estVu={estVu}
            placement={placement}
            pose={pose}
            marquage={marquage}
            messageVide={messageVide()}
            surPoint={surPoint}
            surMer={({ x, y }) => placement && setPose({ x: Math.round(x), y: Math.round(y) })}
            surEchap={arreterPlacement}
          />
          <div className="fiche-point" hidden={!pointChoisi} aria-live="polite">
            {pointChoisi && (
              <FichePoint
                point={pointChoisi}
                vu={estVu(pointChoisi)}
                surVu={() => basculerVu(pointChoisi)}
                surRetrait={() => {
                  setMiens(miens.filter((_, i) => `m${i}` !== pointChoisi.id));
                  setChoisi(null);
                }}
              />
            )}
          </div>
        </div>
      </div>
      <p className="petit">
        Carte et icônes du jeu, © Treehouse Games, avec leur accord. Les positions sont lues dans les fichiers
        du jeu : un point peut manquer dans ta partie, ou avoir déjà été vidé. Un grand cercle veut dire «
        quelque part par là ».
      </p>

      <p>
        Envie de savoir avant d'ouvrir ? Regarde <a href="#coffres">ce que cachent les coffres</a>.
      </p>

      <Sauvegarde
        message={messageProgression}
        surCopie={copierProgression}
        surImport={() => setAImporter(aImporter ?? "")}
        rienDeCoche={!trouves.length}
        surRienADecocher={() => setMessageProgression("Il n'y a rien à décocher.")}
        surRemiseAZero={() => {
          setTrouves([]);
          setChoisi(null);
          setMessageProgression("C'est remis à zéro.");
        }}
      />

      <Bloc id="mes" titre="Tes propres points" genre="conseil">
        <p>
          Un bon coin, une base, un rendez-vous ? Place-le. Il reste dans ton navigateur, et tu peux l'envoyer
          à tes potes ou à nous.
        </p>
        <div className="envoi">
          <button className="gros" id="placer" onClick={surPlacement}>
            {placement ? "Clique sur la carte" : "Placer un point"}
          </button>
          <button className="gros pale" onClick={copierPoints}>
            Copier mes points
          </button>
          <button className="gros pale" id="importer" onClick={() => setAImporter(importOuvert ? null : "")}>
            Importer
          </button>
          <p aria-live="polite">{messagePoints}</p>
        </div>
        <FormulairePoint pose={pose} surAjout={surAjout} surAnnulation={arreterPlacement} />
        <form
          id="import"
          hidden={!importOuvert}
          onSubmit={(e) => {
            e.preventDefault();
            importer();
          }}
        >
          <div className="ligne">
            <label htmlFor="ip">Colle ici les points ou la progression reçus</label>
            <textarea
              ref={zoneImport}
              id="ip"
              rows={4}
              value={aImporter ?? ""}
              onChange={(e) => setAImporter(e.target.value)}
            />
          </div>
          <div className="envoi">
            <button className="gros">Ajouter à ma carte</button>
          </div>
        </form>
      </Bloc>
      <PageSuivante id="plongee" />
    </Page>
  );
}
