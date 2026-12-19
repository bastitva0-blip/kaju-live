// POST /api/kaju {messages:[{role,content}]} -> {json} from NVIDIA's OpenAI-compatible endpoint.
interface Env { NVIDIA_API_KEY?: string; NVIDIA_MODEL?: string }

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!env.NVIDIA_API_KEY) return Response.json({ error: "no key" }, { status: 503 });
  const { messages } = (await request.json()) as { messages?: { role: string; content: string }[] };
  if (!Array.isArray(messages) || !messages.length) return Response.json({ error: "no messages" }, { status: 400 });
  const clean = messages.slice(-24).map((m) => ({ role: ["system", "user", "assistant"].includes(m.role) ? m.role : "user", content: String(m.content).slice(0, 12000) }));
  const t0 = Date.now();
  const r = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
    method: "POST",
    headers: { authorization: `Bearer ${env.NVIDIA_API_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({ model: env.NVIDIA_MODEL || "nvidia/nemotron-3.5-lightning-30b-a3b", messages: clean.map((m, i) => (i === 0 ? { ...m, role: "system", content: "/no_think\n" + m.content } : m)), temperature: 0.3, max_tokens: 1000, chat_template_kwargs: { enable_thinking: false } }),
  });
  if (!r.ok) return Response.json({ error: "upstream", status: r.status, detail: (await r.text()).slice(0, 300) }, { status: 502 });
  const j = (await r.json()) as { choices?: { message?: { content?: string } }[] };
  const text = j.choices?.[0]?.message?.content ?? "";
  const json = parseLoose(text);
  if (json) return Response.json({ json, ms: Date.now() - t0 });
  return Response.json({ error: "bad json", text: text.slice(0, 500) }, { status: 502 });
};

// The model sometimes adds a stray "}" or trailing junk: take the longest "{...}" prefix that parses.
function parseLoose(text: string): unknown {
  const a = text.indexOf("{");
  if (a < 0) return null;
  for (let b = text.lastIndexOf("}"); b > a; b = text.lastIndexOf("}", b - 1)) {
    try { return JSON.parse(text.slice(a, b + 1)); } catch {}
  }
  return null;
}
