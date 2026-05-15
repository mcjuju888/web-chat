import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [react()],
  define: {
    // Prevent React from using process.env in the IIFE bundle
    "process.env.NODE_ENV": JSON.stringify("production"),
  },
  build: {
    lib: {
      entry: resolve(__dirname, "src/main.tsx"),
      name: "ZenoWidget",
      fileName: () => "chatbot.js",
      formats: ["iife"],
    },
    rollupOptions: {
      // Bundle everything — no externals
      external: [],
    },
    outDir: "dist",
    emptyOutDir: true,
  },
});
