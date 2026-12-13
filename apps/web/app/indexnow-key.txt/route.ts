// IndexNow ownership proof: the key must be readable at the keyLocation URL sent with each submission.
// Read the env at request time; a statically prerendered route would bake in the (empty) build-time value.
export const dynamic = "force-dynamic";

export async function GET() {
  const key = process.env.INDEXNOW_KEY;
  if (!key) return new Response("Not found", { status: 404 });
  return new Response(key, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
