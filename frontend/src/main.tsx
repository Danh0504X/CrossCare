import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Academy } from "./academy/App";
import "./academy/academy.css";
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Academy />
  </StrictMode>,
);
