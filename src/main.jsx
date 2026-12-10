import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { registerUpdates } from "./lib/updates.js";

createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
registerUpdates();
