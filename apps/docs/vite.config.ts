import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import path from "path";

export default defineConfig(({ mode }) => {
  const env = {
    ...loadEnv(mode, path.resolve(import.meta.dirname, "../../"), ""),
    ...loadEnv(mode, path.resolve(import.meta.dirname, "../"), ""),
    ...loadEnv(mode, path.resolve(import.meta.dirname, "."), ""),
  };
  const backendUrl =
    env.VITE_BACKEND_URL ||
    env.NEXT_BACKEND_URL ||
    (env.API_PORT ? `http://localhost:${env.API_PORT}` : "http://localhost:5000");

  return {
    envDir: path.resolve(import.meta.dirname, "../"),
    envPrefix: ["VITE_", "NEXT_"],
    define: {
      "import.meta.env.VITE_BACKEND_URL": JSON.stringify(backendUrl),
    },
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
    server: {
      port: 3003,
      proxy: {
        "/openapi.json": {
          target: backendUrl,
          changeOrigin: true,
        },
        "/api": {
          target: backendUrl,
          changeOrigin: true,
        },
      },
    },
  };
});
