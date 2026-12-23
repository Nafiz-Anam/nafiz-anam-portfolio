const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const apiHostname = (() => {
  try { return new URL(API_URL).hostname; } catch { return "localhost"; }
})();

const isDev = process.env.NODE_ENV !== "production";
const apiOrigin = (() => {
  try { return new URL(API_URL).origin; } catch { return "http://localhost:4000"; }
})();

// GTM (plus the sst.nafizanam.com server-side container) and Turnstile are the only script hosts. Any tag GTM loads
// (Meta, TikTok, etc.) needs its hosts added to script-src / connect-src / img-src.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://www.googletagmanager.com https://www.google-analytics.com https://sst.nafizanam.com https://challenges.cloudflare.com`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https: ${apiOrigin}`,
  "font-src 'self' data:",
  `connect-src 'self' ${apiOrigin} https://sst.nafizanam.com https://www.google-analytics.com https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://*.g.doubleclick.net https://challenges.cloudflare.com`,
  "frame-src https://challenges.cloudflare.com https://www.googletagmanager.com https://sst.nafizanam.com",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'self'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@portfolio/ui", "@portfolio/types"],

  images: {
    remotePatterns: [
      { protocol: "http", hostname: "localhost", port: "4000", pathname: "/uploads/**" },
      { protocol: "https", hostname: apiHostname, pathname: "/uploads/**" },
      // Prod-hosted uploads referenced by content copied into local dev DBs.
      { protocol: "https", hostname: "api.nafizanam.com", pathname: "/uploads/**" },
    ],
    // Default imageSizes jumps 384 -> 640 (first deviceSize), so a fixed
    // ~256-288px slot at 2x DPR (effective 512-576px) gets rounded up all
    // the way to 640px. Filling the gap lets the browser pick a closer size.
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 480, 576],
  },

  // Legacy WordPress-era URLs still crawled by Google (Search Console "Not found (404)").
  async redirects() {
    return [
      { source: "/projects", destination: "/case-studies", permanent: true },
      { source: "/projects/:slug*", destination: "/case-studies", permanent: true },
      { source: "/all-projects", destination: "/case-studies", permanent: true },
      { source: "/all-projects/", destination: "/case-studies", permanent: true },
      { source: "/all-projects/:path*", destination: "/case-studies", permanent: true },
      { source: "/blog", destination: "/insights", permanent: true },
      { source: "/blogs", destination: "/insights", permanent: true },
      { source: "/work", destination: "/case-studies", permanent: true },
      { source: "/et-malesuada-fames-ac-turpis", destination: "/insights", permanent: true },
      { source: "/et-malesuada-fames-ac-turpis/", destination: "/insights", permanent: true },
      { source: "/wordpress/:path*", destination: "/insights", permanent: true },
      { source: "/category/:path*", destination: "/insights", permanent: true },
      { source: "/tag/:path*", destination: "/insights", permanent: true },
      { source: "/author/:path*", destination: "/about", permanent: true },
      { source: "/contacts", destination: "/contact", permanent: true },
      { source: "/feed", destination: "/feed.xml", permanent: true },
      { source: "/:path*/feed", destination: "/feed.xml", permanent: true },
      { source: "/why-developers-prefer-react-js", destination: "/insights", permanent: true },
      { source: "/why-is-mern-called-the-future-of-web-development", destination: "/insights", permanent: true },
      { source: "/demand-for-web-development", destination: "/insights", permanent: true },
      { source: "/react-frontend", destination: "/insights", permanent: true },
      { source: "/mern-stack-development-course", destination: "/insights", permanent: true },
    ];
  },

  // Markdown twins for AI agents: /x.md and `Accept: text/markdown` on /x serve app/md/x.
  async rewrites() {
    const mdSections = ["insights", "case-studies", "services"];
    return {
      beforeFiles: [
        { source: "/index.md", destination: "/md/page/home" },
        ...["about", "how-i-work", "contact"].flatMap((p) => [
          { source: `/${p}.md`, destination: `/md/page/${p}` },
          {
            source: `/${p}`,
            has: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }],
            destination: `/md/page/${p}`,
          },
        ]),
        {
          source: "/",
          has: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }],
          destination: "/md/page/home",
        },
        ...mdSections.flatMap((s) => [
          { source: `/${s}/:slug.md`, destination: `/md/${s}/:slug` },
          { source: `/${s}.md`, destination: `/md/${s}` },
          {
            source: `/${s}/:slug`,
            has: [{ type: "header", key: "accept", value: "(.*)text/markdown(.*)" }],
            destination: `/md/${s}/:slug`,
          },
        ]),
      ],
    };
  },

  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "Content-Security-Policy", value: csp },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
