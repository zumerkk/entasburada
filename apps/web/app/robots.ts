import type { MetadataRoute } from "next";
import { siteOrigin } from "../lib/site-origin";

export const dynamic = "force-dynamic";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/account", "/cart", "/orders", "/quote", "/quick-order", "/login", "/api"]
      }
    ],
    sitemap: `${siteOrigin()}/sitemap.xml`
  };
}
