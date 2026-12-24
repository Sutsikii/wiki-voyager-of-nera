import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  // Adresses relatives : le site marche à la racine d'un domaine comme dans un sous-dossier.
  base: "./",
  build: {
    // three.js et les modèles 3D pèsent lourd, mais ne sont chargés que par les pages qui s'en servent.
    chunkSizeWarningLimit: 700,
  },
  test: {
    environment: "jsdom",
    include: ["tests/unitaires/**/*.test.{ts,tsx}"],
    setupFiles: ["tests/unitaires/preparation.ts"],
  },
});
