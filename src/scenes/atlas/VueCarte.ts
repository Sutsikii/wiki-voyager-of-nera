import { mouvementReduit } from "../../lib/preferences";

interface Position {
  x: number;
  y: number;
}
interface Cadrage extends Position {
  zoom: number;
}
type Pointeur = Pick<PointerEvent, "clientX" | "clientY">;

interface Elements {
  mer: HTMLElement;
  fond: SVGSVGElement;
  /** Ses enfants portent leur place dans data-x et data-y, et data-r pour le rayon d'une zone. */
  points: HTMLElement;
}

interface Options {
  largeur: number;
  hauteur: number;
  /** Un clic sur la mer, sans avoir glissé. */
  surClic: (position: Position) => void;
}

const ZOOM_MAX = 7;
/** Les épingles rétrécissent quand on dézoome, mais jamais en dessous de cette taille. */
const TAILLE_MIN_EPINGLE = 0.36;
const GLISSE_MAX_POUR_UN_CLIC = 6;
const PAS_CLAVIER = 60;

const FLECHES: Record<string, [number, number]> = {
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
};
const ZOOMS_CLAVIER: Record<string, number> = { "+": 1.4, "=": 1.4, "-": 0.7 };

/**
 * Déplacement et zoom de la carte interactive.
 * Les points sont placés sans passer par React : il y en a six cents, à bouger soixante fois par seconde.
 */
export class VueCarte {
  private vue: Cadrage;
  private but: Cadrage | null = null;
  private animation = 0;
  private readonly doigts = new Map<number, Pointeur>();
  private glisse = 0;
  private ecart = 0;
  private readonly ecoutes = new AbortController();
  private readonly taille: ResizeObserver;

  constructor(
    private readonly elements: Elements,
    private readonly options: Options,
  ) {
    this.vue = { x: options.largeur / 2, y: options.hauteur / 2, zoom: 0.1 };
    this.ecouter();
    this.taille = new ResizeObserver(() => this.cadrer());
    this.taille.observe(elements.mer);
  }

  arreter() {
    this.ecoutes.abort();
    this.taille.disconnect();
    cancelAnimationFrame(this.animation);
  }

  /** Applique le cadrage au fond et à tous les points. À rappeler quand la liste des points change. */
  cadrer() {
    const { mer, fond, points } = this.elements;
    const { clientWidth: l, clientHeight: h } = mer;
    if (!l) return;
    this.borner();
    const echelle = this.echelle();
    const { x, y } = this.vue;
    const [largeur, hauteur] = [l / echelle, h / echelle];
    fond.setAttribute("viewBox", `${x - largeur / 2} ${y - hauteur / 2} ${largeur} ${hauteur}`);
    mer.classList.toggle("proche", echelle * this.options.largeur > l * 1.05);

    const epingle = Math.max(TAILLE_MIN_EPINGLE, Math.min(1, echelle / 1.3));
    for (const point of points.children as HTMLCollectionOf<HTMLElement>) {
      const rayon = Number(point.dataset.r ?? 0) * echelle;
      const px = (Number(point.dataset.x) - x) * echelle + l / 2;
      const py = (Number(point.dataset.y) - y) * echelle + h / 2;
      const marge = rayon || 60;
      point.hidden = px < -marge || py < -marge || px > l + marge || py > h + marge;
      if (point.hidden) continue;
      const taille = point.classList.contains("point") ? ` scale(${epingle})` : "";
      point.style.transform = `translate(${px}px,${py}px)${taille}`;
      if (rayon) point.style.setProperty("--r", `${rayon * 2}px`);
    }
  }

  /** Va jusqu'à un endroit, en montrant environ `etendue` unités de large. */
  allerA(x: number, y: number, etendue: number) {
    const { clientWidth: l, clientHeight: h } = this.elements.mer;
    this.glisserVers({ x, y, zoom: Math.min(l, h * 1.2) / etendue / this.echelleDeBase() });
  }

  toutMontrer() {
    const { largeur, hauteur } = this.options;
    this.glisserVers({ x: largeur / 2, y: hauteur / 2, zoom: 0.1 });
  }

  /** Zoome autour du pointeur, ou du centre. */
  zoomer(facteur: number, autour?: Pointeur) {
    this.but = null;
    const { vue } = this;
    const { x, y } = autour ? this.positionDe(autour) : vue;
    const avant = vue.zoom;
    vue.zoom *= facteur;
    this.borner();
    const rapport = avant / vue.zoom;
    vue.x = x + (vue.x - x) * rapport;
    vue.y = y + (vue.y - y) * rapport;
    this.cadrer();
  }

  /** Échelle qui remplit le cadre au zoom 1. */
  private echelleDeBase(): number {
    const { clientWidth, clientHeight } = this.elements.mer;
    return Math.max(clientWidth / this.options.largeur, clientHeight / this.options.hauteur);
  }

  private echelle(): number {
    return this.echelleDeBase() * this.vue.zoom;
  }

  /** Empêche de sortir de la carte. */
  private borner() {
    const { clientWidth, clientHeight } = this.elements.mer;
    const { largeur, hauteur } = this.options;
    const { vue } = this;
    const [a, b] = [clientWidth / largeur, clientHeight / hauteur];
    vue.zoom = Math.max(Math.min(a, b) / Math.max(a, b), Math.min(ZOOM_MAX, vue.zoom));
    const echelle = this.echelle();
    const garder = (v: number, demi: number, total: number) =>
      demi * 2 >= total ? total / 2 : Math.max(demi, Math.min(total - demi, v));
    vue.x = garder(vue.x, clientWidth / echelle / 2, largeur);
    vue.y = garder(vue.y, clientHeight / echelle / 2, hauteur);
  }

  private glisserVers(but: Cadrage) {
    cancelAnimationFrame(this.animation);
    if (mouvementReduit) {
      this.vue = but;
      this.cadrer();
      return;
    }
    this.but = but;
    const avancer = () => {
      const { but, vue } = this;
      if (!but) return;
      vue.x += (but.x - vue.x) * 0.17;
      vue.y += (but.y - vue.y) * 0.17;
      vue.zoom += (but.zoom - vue.zoom) * 0.17;
      const arrive = Math.abs(but.zoom - vue.zoom) < 0.004 && Math.hypot(but.x - vue.x, but.y - vue.y) < 0.6;
      if (arrive) {
        this.vue = but;
        this.but = null;
      }
      this.cadrer();
      if (!arrive) this.animation = requestAnimationFrame(avancer);
    };
    avancer();
  }

  /** Où pointe-t-on sur la carte ? */
  private positionDe({ clientX, clientY }: Pointeur): Position {
    const cadre = this.elements.mer.getBoundingClientRect();
    const echelle = this.echelle();
    return {
      x: this.vue.x + (clientX - cadre.left - cadre.width / 2) / echelle,
      y: this.vue.y + (clientY - cadre.top - cadre.height / 2) / echelle,
    };
  }

  private ecouter() {
    const { mer } = this.elements;
    const { signal } = this.ecoutes;
    mer.addEventListener("pointerdown", (e) => this.appuyer(e), { signal });
    mer.addEventListener("pointermove", (e) => this.glisser(e), { signal });
    mer.addEventListener("pointerup", (e) => this.relacher(e), { signal });
    mer.addEventListener("pointercancel", (e) => this.relacher(e), { signal });
    mer.addEventListener("wheel", (e) => this.rouler(e), { signal, passive: false });
    mer.addEventListener("keydown", (e) => this.taper(e), { signal });
  }

  private appuyer(e: PointerEvent) {
    if ((e.target as Element).closest("button")) return;
    this.doigts.set(e.pointerId, e);
    this.glisse = 0;
    this.ecart = 0;
    this.but = null;
    if (e.pointerType !== "touch") this.elements.mer.setPointerCapture(e.pointerId);
  }

  private glisser(e: PointerEvent) {
    const avant = this.doigts.get(e.pointerId);
    if (!avant) return;
    if (this.doigts.size === 1) {
      const echelle = this.echelle();
      const dx = e.clientX - avant.clientX;
      const dy = e.clientY - avant.clientY;
      this.glisse += Math.abs(dx) + Math.abs(dy);
      this.vue.x -= dx / echelle;
      this.vue.y -= dy / echelle;
      this.cadrer();
    }
    this.doigts.set(e.pointerId, e);
    if (this.doigts.size === 2) this.pincer();
  }

  private pincer() {
    const [a, b] = [...this.doigts.values()];
    const ecart = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    this.glisse = Infinity;
    if (this.ecart)
      this.zoomer(ecart / this.ecart, {
        clientX: (a.clientX + b.clientX) / 2,
        clientY: (a.clientY + b.clientY) / 2,
      });
    this.ecart = ecart;
  }

  private relacher(e: PointerEvent) {
    const appuye = this.doigts.delete(e.pointerId);
    if (appuye && e.type === "pointerup" && this.glisse < GLISSE_MAX_POUR_UN_CLIC)
      this.options.surClic(this.positionDe(e));
  }

  /** La molette ne zoome que si la carte est active, pour ne pas bloquer le défilement de la page. */
  private rouler(e: WheelEvent) {
    const { mer } = this.elements;
    if (!e.ctrlKey && !mer.contains(document.activeElement)) return;
    e.preventDefault();
    this.zoomer(Math.exp(-e.deltaY * 0.0016), e);
  }

  private taper(e: KeyboardEvent) {
    const fleche = FLECHES[e.key];
    const zoom = ZOOMS_CLAVIER[e.key];
    if (fleche) {
      this.vue.x += (fleche[0] * PAS_CLAVIER) / this.vue.zoom;
      this.vue.y += (fleche[1] * PAS_CLAVIER) / this.vue.zoom;
      this.cadrer();
    } else if (zoom) this.zoomer(zoom);
    else return;
    e.preventDefault();
  }
}
