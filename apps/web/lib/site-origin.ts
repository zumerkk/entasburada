import "server-only";

// Read through the environment object so Next.js doesn't inline the build-time URL.
export function siteOrigin(): string {
  const env = process.env;
  const url = new URL(env.NEXT_PUBLIC_SITE_URL?.trim() || "https://entasburada.com");
  const developmentHttp = env.NODE_ENV !== "production" && url.protocol === "http:";
  if ((url.protocol !== "https:" && !developmentHttp) || url.username || url.password) {
    throw new Error("NEXT_PUBLIC_SITE_URL geçerli bir site adresi olmalıdır.");
  }
  return url.origin;
}
