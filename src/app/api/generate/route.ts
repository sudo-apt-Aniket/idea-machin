import { z } from "zod";
import { BriefSchema, PackSchema, SECTION_KEYS } from "@/lib/schema";
import { generatePack, regenerateSection, GenerationError } from "@/lib/generate";

export const maxDuration = 60;

const BodySchema = z.object({
  brief: BriefSchema,
  section: z.enum(SECTION_KEYS).optional(),
  current: PackSchema.optional(),
});

/* Tiny in-memory rate limit so a public demo can't drain the API key. */
const hits = new Map<string, number[]>();
const LIMIT = Number(process.env.RATE_LIMIT_PER_MIN ?? 8);
function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > LIMIT;
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const userKey = req.headers.get("x-user-api-key")?.trim() || undefined;

  // Visitors who bring their own key aren't limited by the shared quota.
  if (!userKey && rateLimited(ip)) {
    return Response.json({ error: "Slow down a little — try again in a minute." }, { status: 429 });
  }

  let body: z.infer<typeof BodySchema>;
  try {
    body = BodySchema.parse(await req.json());
  } catch (e) {
    const msg = e instanceof z.ZodError ? e.issues[0]?.message : "Invalid request";
    return Response.json({ error: msg }, { status: 400 });
  }

  try {
    const started = Date.now();
    const result =
      body.section && body.current
        ? await regenerateSection(body.brief, body.section, body.current, userKey)
        : await generatePack(body.brief, userKey);
    return Response.json({ ...result, ms: Date.now() - started });
  } catch (e) {
    const err = e instanceof GenerationError ? e : new GenerationError("Unexpected error");
    return Response.json({ error: err.message }, { status: err.status });
  }
}
