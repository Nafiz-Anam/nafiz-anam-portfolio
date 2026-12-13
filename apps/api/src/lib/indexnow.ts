// IndexNow (Bing, Yandex, Seznam, Naver; feeds Copilot/ChatGPT-search style indexes). Fire-and-forget; never throws.
// The key file is served by apps/web at /indexnow-key.txt (see apps/web/app/indexnow-key.txt/route.ts).
const SITE_URL = process.env.SITE_URL ?? process.env.NEXT_PUBLIC_SITE_URL ?? "https://nafizanam.com";
const KEY = process.env.INDEXNOW_KEY;

export async function submitIndexNow(paths: string[]): Promise<void> {
  // Skip in dev/unconfigured environments so local publishes never ping search engines with localhost URLs.
  if (!KEY || process.env.NODE_ENV !== "production") return;
  const host = new URL(SITE_URL).host;
  const urlList = [...new Set(paths)].map((p) => `${SITE_URL}${p}`);
  try {
    const res = await fetch("https://api.indexnow.org/IndexNow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host, key: KEY, keyLocation: `${SITE_URL}/indexnow-key.txt`, urlList }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) console.error("[IndexNow] rejected", res.status);
  } catch (err) {
    console.error("[IndexNow] failed", err);
  }
}
