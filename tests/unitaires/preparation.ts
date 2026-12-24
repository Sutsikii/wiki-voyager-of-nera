import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

/* Ce que le navigateur fournit et que jsdom n'a pas. */

class ObservateurInerte {
  observe() {}
  unobserve() {}
  disconnect() {}
}
vi.stubGlobal("IntersectionObserver", ObservateurInerte);
vi.stubGlobal("ResizeObserver", ObservateurInerte);
vi.stubGlobal("matchMedia", (requete: string) => ({ matches: false, media: requete }));
vi.stubGlobal("scrollTo", () => {});
HTMLElement.prototype.scrollIntoView = () => {};
HTMLCanvasElement.prototype.getContext = () => null;
HTMLDialogElement.prototype.showModal = function () {
  this.open = true;
};
HTMLDialogElement.prototype.close = function () {
  this.open = false;
};

afterEach(cleanup);
