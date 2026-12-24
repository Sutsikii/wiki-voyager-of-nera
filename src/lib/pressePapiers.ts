/** Copie un texte. Renvoie `false` si le navigateur refuse. */
export async function copier(texte: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(texte);
    return true;
  } catch {
    return copierParSelection(texte);
  }
}

/** Pour les navigateurs qui réservent le presse-papiers aux sites en https. */
function copierParSelection(texte: string): boolean {
  const zone = document.createElement("textarea");
  zone.value = texte;
  zone.style.cssText = "position:fixed;opacity:0";
  document.body.append(zone);
  zone.select();
  try {
    return document.execCommand("copy");
  } catch {
    return false;
  } finally {
    zone.remove();
  }
}
