// POST /api/stt (raw audio body, e.g. audio/webm) -> {text} from ElevenLabs Scribe.
interface Env { ELEVENLABS_API_KEY?: string }

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!env.ELEVENLABS_API_KEY) return Response.json({ error: "no key" }, { status: 503 });
  const audio = await request.arrayBuffer();
  if (!audio.byteLength || audio.byteLength > 10_000_000) return Response.json({ error: "bad audio" }, { status: 400 });
  const fd = new FormData();
  fd.append("file", new Blob([audio], { type: request.headers.get("content-type") || "audio/webm" }), "speech.webm");
  fd.append("model_id", "scribe_v1");
  const lang = new URL(request.url).searchParams.get("lang");
  if (lang === "en" || lang === "hi") fd.append("language_code", lang);
  fd.append("tag_audio_events", "false");
  const r = await fetch("https://api.elevenlabs.io/v1/speech-to-text", { method: "POST", headers: { "xi-api-key": env.ELEVENLABS_API_KEY }, body: fd });
  if (!r.ok) return Response.json({ error: "upstream", status: r.status, detail: (await r.text()).slice(0, 300) }, { status: 502 });
  const j = (await r.json()) as { text?: string };
  return Response.json({ text: (j.text ?? "").trim() });
};
