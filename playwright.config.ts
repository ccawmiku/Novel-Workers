import { defineConfig } from "@playwright/test";
import { existsSync } from "node:fs";
import { generateKeyPairSync, sign } from "node:crypto";

// Playwright workers inherit the same short-lived assertion as the runner.
if (!process.env.PW_ACCESS_TOKEN) {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
  process.env.PW_ACCESS_KEY = JSON.stringify(publicKey.export({ format: "jwk" }));
  const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString("base64url");
  const payload = encode({
    sub: "browser-test",
    iss: "https://ccawnas.cloudflareaccess.com",
    aud: "6b055a1a9dc63ac6005f023141d1d3556a5887d6db6bdd32ad34e6c0c6500f6f",
    exp: Math.floor(Date.now() / 1000) + 1800,
  });
  const message = encode({ alg: "RS256" }) + "." + payload;
  process.env.PW_ACCESS_TOKEN = message + "." + sign("sha256", Buffer.from(message), privateKey).toString("base64url");
}

export default defineConfig({
  testDir: "tests/browser",
  workers: 1,
  timeout: 30000,
  use: {
    baseURL: "http://localhost:5173",
    headless: true,
  },
  projects: [
    {
      name: "chromium",
      use: {
        browserName: "chromium",
        launchOptions: existsSync("/usr/bin/chromium")
          ? { executablePath: "/usr/bin/chromium" }
          : {},
      },
    },
    {
      name: "webkit-mobile",
      testMatch: [
        "mobile.spec.ts",
        "mobile-viewport.spec.ts",
        "length-layout.spec.ts",
        "navigation.spec.ts",
        "provider-settings.spec.ts",
        "request-budget.spec.ts",
        "plugins.spec.ts",
        "comparison.spec.ts",
        "plugin-settings.spec.ts",
        "summaries.spec.ts",
        "appearance.spec.ts",
        "body-styles.spec.ts",
        "account-usage.spec.ts",
        "stream-follow.spec.ts",
        "auth-security.spec.ts",
      ],
      use: { browserName: "webkit" },
    },
  ],
  webServer: {
    command: "node scripts/dev-init.mjs && npm run dev",
    url: "http://localhost:5173",
    reuseExistingServer: false,
    timeout: 120000,
  },
});
