import { copyFileSync, cpSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";

const root = process.cwd();

export default defineConfig({
  base: "./",
  publicDir: false,
  build: {
    rollupOptions: {
      input: {
        login: resolve(root, "login.html"),
        admin: resolve(root, "admin.html"),
      },
    },
  },
  plugins: [{
    name: "copy-circuit-cosmos-static-app",
    closeBundle() {
      const dist = resolve(root, "dist");
      mkdirSync(dist, { recursive: true });
      for (const file of ["index.html", "app.js", "hero.js", "styles.css", "cosmos-hero.css", "motion.js"]) {
        copyFileSync(resolve(root, file), resolve(dist, file));
      }
      mkdirSync(resolve(dist, "assets"), { recursive: true });
      cpSync(resolve(root, "assets/fonts"), resolve(dist, "assets/fonts"), { recursive: true });
    },
  }],
});
