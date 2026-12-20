// POST /api/see {image: data URL (jpeg/png), text?, lang?} -> {json} : Kaju reads a photo (bill, ticket, prescription...) via an NVIDIA vision model.
interface Env { NVIDIA_API_KEY?: string; NVIDIA_VISION_MODEL?: string }

const PROMPT = (lang: string, text: string) => `You are Kaju, a caring assistant for Indians over 40. The user sent this photo${text ? ` and said: "${text}"` : ""}.
Read it carefully (amounts, due dates, names, medicine names, PNR, dates). Reply ONLY JSON:
{"kind":"bill"|"ticket"|"prescription"|"receipt"|"document"|"photo","say":"2-4 short warm sentences: what it is, the key details, and how you can help${lang === "hi" ? " (in simple Hindi, Devanagari)" : lang === "hinglish" ? " (in Hinglish, Roman letters)" : ""}","action":"pay_bill"|"order_meds"|"save_task"|"none","label":"short button text, e.g. Pay ₹1,890 to UPPCL","title":"short task title","amount":number|null,"items":[{"name":"medicine or item","qty":number}]|null}
Never invent numbers you cannot read; use null.`;

export const onRequestPost = async ({ request, env }: { request: Request; env: Env }) => {
  if (!env.NVIDIA_API_KEY) return Response.json({ error: "no key" }, { status: 503 });
  const { image, text, lang } = (await request.json()) as { image?: string; text?: string; lang?: string };
  if (!/^data:image\/(jpeg|png|webp);base64,/.test(String(image)) || String(image).length > 4_000_000) return Response.json({ error: "bad image" }, { status: 400 });
  // NVIDIA retires and pauses models often: try each until one answers
  const models = [env.NVIDIA_VISION_MODEL, "nvidia/nemotron-3.5-super-vl-120b-a12b", "nvidia/nemotron-3-nano-omni-30b-a3b-reasoning", "google/gemma-3-4b-it", "google/gemma-3-12b-it", "moonshotai/kimi-k3.1-pro"].filter(Boolean) as string[];
  let r: Response | null = null, last = "";
  for (const model of models) {
    try { r = await fetch("https://integrate.api.nvidia.com/v1/chat/completions", {
      method: "POST", signal: AbortSignal.timeout(20000),
      headers: { authorization: `Bearer ${env.NVIDIA_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: [{ type: "text", text: PROMPT(String(lang || "en"), String(text || "").slice(0, 500)) }, { type: "image_url", image_url: { url: image } }] }],
        temperature: 0.2, max_tokens: 600,
      }),
    }); } catch { last += `${model}: timeout | `; r = null; continue; }
    if (r.ok) break;
    last += `${model}: ${r.status} ${(await r.text()).slice(0, 120)} | `; r = null;
  }
  if (!r) return Response.json({ error: "upstream", detail: last }, { status: 502 });
  const out = ((await r.json()) as { choices?: { message?: { content?: string } }[] }).choices?.[0]?.message?.content ?? "";
  const a = out.indexOf("{");
  for (let b = out.lastIndexOf("}"); a >= 0 && b > a; b = out.lastIndexOf("}", b - 1)) { try { return Response.json({ json: JSON.parse(out.slice(a, b + 1)) }); } catch {} }
  return Response.json({ error: "bad json", text: out.slice(0, 400) }, { status: 502 });
};
