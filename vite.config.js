import { copyFileSync, mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";

const root = process.cwd();

export default defineConfig({
  base: "./",
  publicDir: false,
  build: {
    rollupOptions: {
      external: ["https://cdn.jsdelivr.net/npm/motion@latest/+esm"],
      input: {
        index: resolve(root, "index.html"),
        lab: resolve(root, "lab.html"),
        login: resolve(root, "login.html"),
        admin: resolve(root, "admin.html"),
      },
    },
  },
  plugins: [{
    name: "copy-font-licenses",
    closeBundle() {
      const licenses = resolve(root, "dist/assets/fonts");
      mkdirSync(licenses, { recursive: true });
      for (const file of ["Chakra-Petch-OFL.txt", "Inter-OFL.txt"]) {
        copyFileSync(resolve(root, "assets/fonts", file), resolve(licenses, file));
      }
    },
  }],
});
