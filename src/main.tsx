import "@fontsource/nunito/400.css";
import "@fontsource/nunito/400-italic.css";
import "@fontsource/nunito/600.css";
import "@fontsource/nunito/800.css";
import "@fontsource/platypi/500.css";
import "@fontsource/platypi/700.css";
import "@fontsource/platypi/800.css";
import "./styles/index.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App";

const racine = document.getElementById("racine");
if (!racine) throw new Error("L'élément #racine manque dans index.html");

createRoot(racine).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
