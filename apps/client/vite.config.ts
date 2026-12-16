import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_APP_");
  const server = {
    port: Number(env.VITE_APP_PORT || 5173),
    host: true,
    strictPort: true,
    proxy: {
      "/api": {
        target: env.VITE_APP_API_PROXY_TARGET || "http://localhost:8000",
        changeOrigin: true,
      },
    },
  };
  return {
    server,
    preview: server,
    plugins: [react(), tsconfigPaths(), tailwindcss()],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            react: ["react", "react-dom", "react-router"],
            query: ["@tanstack/react-query"],
          },
        },
      },
    },
  };
});
