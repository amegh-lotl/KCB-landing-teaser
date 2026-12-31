import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" lets the built site work from a domain root or any sub-folder.
export default defineConfig({ base: "./", plugins: [react()] });
