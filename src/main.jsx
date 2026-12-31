import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles.css";

// No StrictMode: it runs effects twice in dev, which would start the 3D scene twice.
createRoot(document.getElementById("root")).render(<App />);
