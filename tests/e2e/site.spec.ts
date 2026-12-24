import { expect, test } from "@playwright/test";

test.beforeEach(({ page }) => {
  page.on("pageerror", (erreur) => {
    throw erreur;
  });
});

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
  await page
    .locator("#barre .b-liste, #bas button")
    .filter({ hasText: "iste", visible: true })
    .first()
    .click();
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
  await page.goto("/#glitch-torpille");
  await expect(page.locator("#glitch-torpille.en3d canvas")).toBeVisible({ timeout: 20_000 });
});

test("aucune page ne déborde en largeur", async ({ page }) => {
  await page.goto("/#base");
  for (const adresse of ["crafts", "comparer", "tresor", "patchs", "signaler", "creature-rua", "cuisine"]) {
    await page.evaluate((a) => (location.hash = a), adresse);
    await expect(page.locator("#corps h1")).toBeVisible();
    const depasse = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(depasse, adresse).toBeLessThanOrEqual(0);
  }
});
