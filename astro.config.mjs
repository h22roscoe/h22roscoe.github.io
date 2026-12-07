import { defineConfig } from "astro/config";

// direnv's .direnv/ symlinks into the Nix store (incl. all of nixpkgs);
// keep Vite's watcher and dependency scanner out of it.
const ignored = ["**/.direnv/**", "**/result*/**"];

export default defineConfig({
  site: "https://h22roscoe.github.io",
  vite: {
    server: { watch: { ignored } },
    optimizeDeps: { entries: ["src/**/*.{astro,ts,tsx,js,jsx}"] },
  },
});
