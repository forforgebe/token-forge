import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { apiKey, prompt, model } = body;

    if (!apiKey) return NextResponse.json({ error: "API key required" }, { status: 400 });
    if (!prompt) return NextResponse.json({ error: "Prompt required" }, { status: 400 });

    const res = await fetch("https://api.xiaomimimo.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: model || "mimo-v2.5-pro",
        messages: [
          { role: "system", content: "You are a helpful security and cryptography assistant. Be concise." },
          { role: "user", content: prompt },
        ],
        max_tokens: 1024,
        temperature: 0.7,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      return NextResponse.json({ error: `MiMo API error: ${res.status} - ${errText}` }, { status: res.status });
    }

    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content || "No response";
    return NextResponse.json({ success: true, reply, usage: data.usage });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
