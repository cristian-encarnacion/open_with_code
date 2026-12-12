import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [tailwindcss()],
  clearScreen: false,
  server: {
    host: "0.0.0.0",
    port: Number(process.env.PORT ?? 3000),
    allowedHosts: true,
  },
  build: {
    target: "es2022",
    cssMinify: true,
    rollupOptions: {
      output: {
        manualChunks: {
          react: ["react", "react-dom"],
          iconos: ["lucide-react"],
        },
      },
    },
  },
});
