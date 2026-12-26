import type { Page } from "@playwright/test";

export async function withAccess(page: Page) {
  const token = process.env.PW_ACCESS_TOKEN;
  if (!token) throw new Error("Missing Playwright Access fixture");
  await page.route("http://localhost:5173/api/**", route =>
    route.fallback({
      headers: { ...route.request().headers(), "Cf-Access-Jwt-Assertion": token },
    }),
  );
}
