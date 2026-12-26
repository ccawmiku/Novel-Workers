import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import tailwindcss from "@tailwindcss/vite";
export default defineConfig({
  plugins: [
    Boolean(process.env.PW_ACCESS_KEY) && {
      name: "playwright-access",
      apply: "serve",
      enforce: "pre",
      transform(code, id) {
        if (!id.endsWith("/src/server/security.ts")) return;
        return code
          .replace("import { createRemoteJWKSet,", "import { createLocalJWKSet,")
          .replace('createRemoteJWKSet(new URL(accessIssuer + "/cdn-cgi/access/certs"))',
            'createLocalJWKSet({ keys: [' + process.env.PW_ACCESS_KEY + '] })');
      },
    },
    react(), svelte(), tailwindcss(), cloudflare()],
  // Svelte Flow is browser-only; prevent its dependency scan from marking
  // Node externals on the Cloudflare Worker environment during development.
  ssr: { noExternal: true },
  server: { host: process.env.PW_ACCESS_KEY ? "localhost" : "0.0.0.0", port: 5173 },
});
