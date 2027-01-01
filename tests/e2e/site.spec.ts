import { expect, test, type Page, type Request } from "@playwright/test";

test.beforeEach(({ page }) => {
  page.on("pageerror", (erreur) => {
    throw erreur;
  });
});

/** « Ma liste » : en haut sur ordinateur, en bas sur téléphone. */
const boutonListe = (page: Page) =>
  page.locator("#barre .b-liste, #bas button").filter({ hasText: "iste", visible: true }).first();

test("l'accueil affiche la carte 3D et ses îles", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#hero canvas")).toHaveCount(1);
  const ile = page.getByRole("navigation", { name: "Rubriques sur la carte" }).getByText("Crafts");
  await expect(ile).toBeVisible();
});

test("la recherche mène à une fiche malgré une faute de frappe", async ({ page }) => {
  await page.goto("/#base");
  await expect(page.locator("#corps h1")).toBeVisible();
  await page.keyboard.press("/");
  await page.getByRole("searchbox", { name: "Chercher dans le guide" }).fill("plannneur");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#craft-/);
  await expect(page.locator("dialog[open]")).toHaveCount(0);
});

test("un craft ajouté à la liste y reste après un rechargement", async ({ page }) => {
  await page.goto("/#craft-stone-pickaxe");
  await page.getByRole("button", { name: "Ajouter à ma liste" }).click();
  await page.reload();
  await boutonListe(page).click();
  const liste = page.getByRole("dialog", { name: "Ma liste" });
  await expect(liste.getByText("Pioche en pierre")).toBeVisible();
  await expect(liste.getByText("À ramasser")).toBeVisible();
});

test("le bouton retour du navigateur ramène à la même hauteur", async ({ page }) => {
  await page.goto("/#ressources");
  await page.evaluate(() => scrollTo({ top: 600, behavior: "instant" }));
  await page.evaluate(() => (location.hash = "cuisine"));
  await expect(page.getByRole("heading", { name: "Compose ton repas" })).toBeVisible();
  await page.goBack();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(500);
});

test("un glitch se joue en 3D", async ({ page }) => {
  await page.goto("/#glitch-archer-volant");
  await expect(page.locator("#glitch-archer-volant.en3d canvas")).toBeVisible({ timeout: 20_000 });
});

test("aucune page ne déborde en largeur", async ({ page }) => {
  await page.goto("/#base");
  for (const adresse of [
    "crafts",
    "comparer",
    "coffres",
    "tresor",
    "patchs",
    "signaler",
    "creature-rua",
    "cuisine",
  ]) {
    await page.evaluate((a) => (location.hash = a), adresse);
    await expect(page.locator("#corps h1")).toBeVisible();
    const depasse = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(depasse, adresse).toBeLessThanOrEqual(0);
  }
});

test("un point coché sur la carte interactive le reste après un rechargement", async ({ page }) => {
  await page.goto("/#tresor");
  await page.locator(".calques label", { hasText: "Coffres communs" }).click();
  const point = page.locator(".mer button.point:not([hidden])").first();
  await point.focus();
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Marquer comme vu" }).click();
  await page.reload();
  await expect(page.getByText(/^1 point vu sur/)).toBeVisible();
  await expect(page.locator(".mer button.point.vu")).toHaveCount(1);
});

test("une fiche ouvre la carte interactive sur le bon endroit", async ({ page }) => {
  await page.goto("/#ressource-peau-robuste");
  await page.getByRole("link", { name: "Voir l'Antre du sanglier sur la carte" }).click();
  await expect(page.locator(".fiche-point h3")).toHaveText("Antre du sanglier");
  await expect(page.locator("#plan-carte")).toBeInViewport();
  const epingle = page.getByRole("button", { name: "Antre du sanglier", pressed: true });
  await expect(epingle.locator(".ico")).toBeInViewport();
});

test("un point placé d'un clic sur la carte garde son nom", async ({ page }) => {
  await page.goto("/#tresor");
  await page.getByRole("button", { name: "Placer un point" }).click();
  await page.getByRole("application", { name: /Carte de Nera/ }).click();
  await page.getByLabel("Nom du point").fill("Ma base");
  await page.getByRole("button", { name: "Enregistrer" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Ma base" }).locator(".ico")).toBeVisible();
});

test("une fenêtre fermée avec Échap peut se rouvrir", async ({ page }) => {
  await page.goto("/#base");
  const bouton = boutonListe(page);
  const liste = page.getByRole("dialog", { name: "Ma liste" });
  await bouton.click();
  await expect(liste).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(liste).toBeHidden();
  await bouton.click();
  await expect(liste).toBeVisible();
});

test("tout se charge depuis un sous-dossier, sans rien demander à un autre site", async ({
  page,
  baseURL,
}) => {
  const soucis: string[] = [];
  const enCours = new Set<Request>();
  page.on("request", (requete) => enCours.add(requete));
  page.on("requestfinished", (requete) => enCours.delete(requete));
  page.on("requestfailed", (requete) => enCours.delete(requete));
  page.on("response", (reponse) => {
    if (reponse.status() >= 400) soucis.push(`${reponse.status()} : ${reponse.url()}`);
  });
  const dossier = `${baseURL}/un/dossier/`;
  await page.route(/^https?:/, async (route) => {
    const adresse = route.request().url();
    if (adresse.startsWith(dossier))
      return route.fulfill({
        response: await route.fetch({ url: adresse.replace(dossier, `${baseURL}/`) }),
      });
    soucis.push(`hors du dossier : ${adresse}`);
    return route.abort();
  });
  await page.goto(dossier);
  await expect(page.locator("#hero canvas")).toHaveCount(1);
  for (const adresse of ["crafts", "tresor", "patchs", "biomes", "creature-rua", "glitch-archer-volant"]) {
    await page.evaluate((a) => (location.hash = a), adresse);
    await expect(page.locator("#corps h1")).toBeVisible();
    // « networkidle » ne vaut que pour un chargement complet, pas pour un changement après le #.
    await expect.poll(() => enCours.size).toBe(0);
  }
  await page.unrouteAll({ behavior: "wait" });
  expect(soucis).toEqual([]);
});
