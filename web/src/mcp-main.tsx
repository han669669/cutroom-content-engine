import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { McpStudioApp } from "./McpStudioApp";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <McpStudioApp />
  </StrictMode>,
);
