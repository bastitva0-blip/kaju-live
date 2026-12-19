// POST /api/tts {text} -> audio/mpeg from ElevenLabs (Flash model: lowest latency; English, or Hindi with lang "hi").
interface Env { ELEVENLABS_API_KEY?: string; ELEVENLABS_VOICE?: string }

// GET /api/tts?text=…&lang=en streams the same audio, so an <audio src> starts playing before the clip is complete.
export const onRequestGet = async ({ request, env }: { request: Request; env: Env }) => {
  const u = new URL(request.url);
  return speak(env, u.searchParams.get("text"), u.searchParams.get("lang"));
};

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  const { text, lang } = (await request.json()) as { text?: string; lang?: string };
  return speak(env, text, lang);
};

async function speak(env: Env, text?: string | null, lang?: string | null) {
  if (!env.ELEVENLABS_API_KEY) return Response.json({ error: "no key" }, { status: 503 });
  const t = String(text ?? "").slice(0, 600);
  if (!t.trim()) return Response.json({ error: "empty" }, { status: 400 });
  const voice = env.ELEVENLABS_VOICE || "XrExE9yKIg1WjnnlVkGX";
  const r = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}/stream?output_format=mp3_44100_64&optimize_streaming_latency=3`, {
    method: "POST",
    headers: { "xi-api-key": env.ELEVENLABS_API_KEY, "content-type": "application/json" },
    body: JSON.stringify({ text: t, model_id: "eleven_flash_v2_5", ...(lang === "hi" ? { language_code: "hi" } : {}), voice_settings: { stability: 0.5, similarity_boost: 0.75 } }),
  });
  if (!r.ok) return Response.json({ error: "upstream", status: r.status, detail: (await r.text()).slice(0, 300) }, { status: 502 });
  return new Response(r.body, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
}
