import { afterEach, describe, expect, it, vi } from "vitest";
import robots from "../app/robots";
import sitemap from "../app/sitemap";
import { siteOrigin } from "./site-origin";

vi.mock("server-only", () => ({}));
vi.mock("./catalog-repository", () => ({
  loadCatalogStore: async () => ({
    products: [{ status: "ACTIVE", isVisible: true, slug: "ornek" }]
  })
}));

afterEach(() => vi.unstubAllEnvs());

describe("site origin", () => {
  it("uses the current domain for robots and product links across a cutover and rollback", async () => {
    for (const origin of ["https://entasburda.com", "https://entasburada.com"]) {
      vi.stubEnv("NEXT_PUBLIC_SITE_URL", ` ${origin}/ `);
      expect(siteOrigin()).toBe(origin);
      expect(robots().sitemap).toBe(`${origin}/sitemap.xml`);
      const urls = (await sitemap()).map(({ url }) => url);
      expect(urls).toContain(`${origin}/products/ornek`);
      expect(urls.every((url) => new URL(url).origin === origin)).toBe(true);
    }
  });

  it("keeps the original site as the unconfigured default", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", undefined);
    expect(siteOrigin()).toBe("https://entasburada.com");
  });

  it("rejects insecure production links", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "http://entasburda.com");
    expect(siteOrigin).toThrow("NEXT_PUBLIC_SITE_URL");
  });
});
