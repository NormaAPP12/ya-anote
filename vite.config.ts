import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Vite es el "motor" que arma la web app. El plugin de React le enseña a entender JSX.
export default defineConfig({
  plugins: [react()],
});
