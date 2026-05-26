"use client";
import { useState } from "react";

type Tab = "jwt" | "apikey" | "uuid" | "password" | "bcrypt" | "base64" | "hmac" | "hex";

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: "jwt", label: "JWT Token", icon: "🔐" },
  { id: "apikey", label: "API Key", icon: "🔑" },
  { id: "uuid", label: "UUID", icon: "🆔" },
  { id: "password", label: "Password", icon: "🛡️" },
  { id: "bcrypt", label: "Bcrypt", icon: "🔒" },
  { id: "base64", label: "Base64", icon: "📝" },
  { id: "hmac", label: "HMAC", icon: "✍️" },
  { id: "hex", label: "Random Hex", icon: "🎲" },
];

export default function Home() {
  const [tab, setTab] = useState<Tab>("jwt");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [mimoKey, setMimoKey] = useState("");
  const [mimoPrompt, setMimoPrompt] = useState("");
  const [mimoReply, setMimoReply] = useState("");
  const [mimoLoading, setMimoLoading] = useState(false);

  // JWT state
  const [jwtSecret, setJwtSecret] = useState("");
  const [jwtPayload, setJwtPayload] = useState('{\n  "sub": "1234567890",\n  "name": "User",\n  "role": "admin"\n}');
  const [jwtAlgo, setJwtAlgo] = useState("HS256");
  const [jwtExpiry, setJwtExpiry] = useState("1h");

  // API Key state
  const [keyLength, setKeyLength] = useState(32);
  const [keyPrefix, setKeyPrefix] = useState("");
  const [keyFormat, setKeyFormat] = useState("hex");

  // UUID state
  const [uuidCount, setUuidCount] = useState(5);

  // Password state
  const [pwLength, setPwLength] = useState(20);
  const [pwSymbols, setPwSymbols] = useState(true);
  const [pwNumbers, setPwNumbers] = useState(true);
  const [pwUpper, setPwUpper] = useState(true);
  const [pwCount, setPwCount] = useState(5);

  // Bcrypt state
  const [bcryptText, setBcryptText] = useState("");
  const [bcryptRounds, setBcryptRounds] = useState(10);

  // Base64 state
  const [b64Text, setB64Text] = useState("");
  const [b64Mode, setB64Mode] = useState("encode");

  // HMAC state
  const [hmacData, setHmacData] = useState("");
  const [hmacSecret, setHmacSecret] = useState("");
  const [hmacAlgo, setHmacAlgo] = useState("sha256");

  // Hex state
  const [hexBytes, setHexBytes] = useState(32);

  async function generate() {
    setLoading(true);
    setOutput("");
    try {
      let options: Record<string, unknown> = {};
      switch (tab) {
        case "jwt":
          options = { secret: jwtSecret, payload: jwtPayload, algorithm: jwtAlgo, expiresIn: jwtExpiry };
          break;
        case "apikey":
          options = { length: keyLength, prefix: keyPrefix, format: keyFormat };
          break;
        case "uuid":
          options = { version: "v4", count: uuidCount };
          break;
        case "password":
          options = { length: pwLength, symbols: pwSymbols, numbers: pwNumbers, uppercase: pwUpper, count: pwCount };
          break;
        case "bcrypt":
          options = { text: bcryptText, rounds: bcryptRounds };
          break;
        case "base64":
          options = { text: b64Text, mode: b64Mode };
          break;
        case "hmac":
          options = { data: hmacData, secret: hmacSecret, algorithm: hmacAlgo };
          break;
        case "hex":
          options = { bytes: hexBytes };
          break;
      }
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: tab, options }),
      });
      const data = await res.json();
      if (data.error) {
        setOutput(`Error: ${data.error}`);
      } else {
        setOutput(JSON.stringify(data.result, null, 2));
      }
    } catch (e: unknown) {
      setOutput(`Error: ${e instanceof Error ? e.message : "Request failed"}`);
    }
    setLoading(false);
  }

  async function askMimo() {
    if (!mimoKey || !mimoPrompt) return;
    setMimoLoading(true);
    setMimoReply("");
    try {
      const res = await fetch("/api/mimo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ apiKey: mimoKey, prompt: mimoPrompt }),
      });
      const data = await res.json();
      setMimoReply(data.error ? `Error: ${data.error}` : data.reply);
    } catch (e: unknown) {
      setMimoReply(`Error: ${e instanceof Error ? e.message : "Request failed"}`);
    }
    setMimoLoading(false);
  }

  function copyOutput() {
    if (output) {
      navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold gradient-text mb-2">⚙️ TokenForge</h1>
        <p className="text-neutral-400 text-sm">JWT • API Keys • UUID • Passwords • Bcrypt • Base64 • HMAC • Random Hex</p>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 mb-6 justify-center">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => { setTab(t.id); setOutput(""); }}
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-all border ${tab === t.id ? "tab-active" : "border-neutral-800 text-neutral-400 hover:border-neutral-600"}`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Left: Options */}
        <div className="glass rounded-xl p-6 glow">
          <h2 className="text-lg font-semibold mb-4 text-violet-300">
            {TABS.find((t) => t.id === tab)?.icon} {TABS.find((t) => t.id === tab)?.label} Options
          </h2>

          {tab === "jwt" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Secret (empty = auto-generate)</label>
                <input className="w-full rounded-lg px-3 py-2 text-sm" placeholder="my-secret-key" value={jwtSecret} onChange={(e) => setJwtSecret(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Payload (JSON)</label>
                <textarea className="w-full rounded-lg px-3 py-2 text-sm font-mono h-28" value={jwtPayload} onChange={(e) => setJwtPayload(e.target.value)} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-neutral-400 mb-1 block">Algorithm</label>
                  <select className="w-full rounded-lg px-3 py-2 text-sm" value={jwtAlgo} onChange={(e) => setJwtAlgo(e.target.value)}>
                    <option>HS256</option><option>HS384</option><option>HS512</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs text-neutral-400 mb-1 block">Expires In</label>
                  <input className="w-full rounded-lg px-3 py-2 text-sm" value={jwtExpiry} onChange={(e) => setJwtExpiry(e.target.value)} placeholder="1h" />
                </div>
              </div>
            </div>
          )}

          {tab === "apikey" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Length: {keyLength}</label>
                <input type="range" min="8" max="128" value={keyLength} onChange={(e) => setKeyLength(+e.target.value)} className="w-full" />
              </div>
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Prefix</label>
                <input className="w-full rounded-lg px-3 py-2 text-sm" placeholder="sk-" value={keyPrefix} onChange={(e) => setKeyPrefix(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Format</label>
                <select className="w-full rounded-lg px-3 py-2 text-sm" value={keyFormat} onChange={(e) => setKeyFormat(e.target.value)}>
                  <option value="hex">Hex</option><option value="base64">Base64</option><option value="alphanumeric">Alphanumeric</option>
                </select>
              </div>
            </div>
          )}

          {tab === "uuid" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Count: {uuidCount}</label>
                <input type="range" min="1" max="50" value={uuidCount} onChange={(e) => setUuidCount(+e.target.value)} className="w-full" />
              </div>
            </div>
          )}

          {tab === "password" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Length: {pwLength}</label>
                <input type="range" min="8" max="64" value={pwLength} onChange={(e) => setPwLength(+e.target.value)} className="w-full" />
              </div>
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Count: {pwCount}</label>
                <input type="range" min="1" max="20" value={pwCount} onChange={(e) => setPwCount(+e.target.value)} className="w-full" />
              </div>
              <div className="flex gap-4">
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pwUpper} onChange={(e) => setPwUpper(e.target.checked)} /> Uppercase</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pwNumbers} onChange={(e) => setPwNumbers(e.target.checked)} /> Numbers</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={pwSymbols} onChange={(e) => setPwSymbols(e.target.checked)} /> Symbols</label>
              </div>
            </div>
          )}

          {tab === "bcrypt" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Text to Hash</label>
                <input className="w-full rounded-lg px-3 py-2 text-sm" placeholder="password123" value={bcryptText} onChange={(e) => setBcryptText(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Rounds: {bcryptRounds}</label>
                <input type="range" min="4" max="14" value={bcryptRounds} onChange={(e) => setBcryptRounds(+e.target.value)} className="w-full" />
              </div>
            </div>
          )}

          {tab === "base64" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Mode</label>
                <select className="w-full rounded-lg px-3 py-2 text-sm" value={b64Mode} onChange={(e) => setB64Mode(e.target.value)}>
                  <option value="encode">Encode</option><option value="decode">Decode</option>
                </select>
              </div>
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Text</label>
                <textarea className="w-full rounded-lg px-3 py-2 text-sm font-mono h-24" placeholder={b64Mode === "encode" ? "Hello World" : "SGVsbG8gV29ybGQ="} value={b64Text} onChange={(e) => setB64Text(e.target.value)} />
              </div>
            </div>
          )}

          {tab === "hmac" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Data</label>
                <textarea className="w-full rounded-lg px-3 py-2 text-sm font-mono h-20" placeholder="data to sign" value={hmacData} onChange={(e) => setHmacData(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Secret</label>
                <input className="w-full rounded-lg px-3 py-2 text-sm" placeholder="secret-key" value={hmacSecret} onChange={(e) => setHmacSecret(e.target.value)} />
              </div>
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Algorithm</label>
                <select className="w-full rounded-lg px-3 py-2 text-sm" value={hmacAlgo} onChange={(e) => setHmacAlgo(e.target.value)}>
                  <option>sha256</option><option>sha384</option><option>sha512</option><option>sha1</option>
                </select>
              </div>
            </div>
          )}

          {tab === "hex" && (
            <div className="space-y-3">
              <div>
                <label className="text-xs text-neutral-400 mb-1 block">Bytes: {hexBytes}</label>
                <input type="range" min="8" max="128" value={hexBytes} onChange={(e) => setHexBytes(+e.target.value)} className="w-full" />
              </div>
            </div>
          )}

          <button onClick={generate} disabled={loading} className="btn-primary w-full mt-4 py-2.5 rounded-lg font-semibold text-white">
            {loading ? "⏳ Generating..." : "⚡ Generate"}
          </button>
        </div>

        {/* Right: Output */}
        <div className="glass rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-cyan-300">📋 Output</h2>
            {output && (
              <button onClick={copyOutput} className="text-xs px-3 py-1 rounded bg-neutral-800 hover:bg-neutral-700 transition">
                {copied ? "✅ Copied!" : "📋 Copy"}
              </button>
            )}
          </div>
          <div className="output-box rounded-lg p-4 min-h-[200px] max-h-[500px] overflow-auto text-sm whitespace-pre-wrap">
            {output || <span className="text-neutral-600">Click Generate to see output...</span>}
          </div>
        </div>
      </div>

      {/* MiMo AI Section */}
      <div className="glass rounded-xl p-6 mt-8">
        <h2 className="text-lg font-semibold mb-4 gradient-text">🤖 MiMo AI Assistant</h2>
        <p className="text-xs text-neutral-500 mb-3">Ask MiMo about cryptography, tokens, security best practices, or anything else.</p>
        <div className="space-y-3">
          <input className="w-full rounded-lg px-3 py-2 text-sm" placeholder="MiMo API Key" type="password" value={mimoKey} onChange={(e) => setMimoKey(e.target.value)} />
          <div className="flex gap-2">
            <input className="flex-1 rounded-lg px-3 py-2 text-sm" placeholder="Ask something... e.g. 'Explain JWT RS256 vs HS256'" value={mimoPrompt} onChange={(e) => setMimoPrompt(e.target.value)} onKeyDown={(e) => e.key === "Enter" && askMimo()} />
            <button onClick={askMimo} disabled={mimoLoading} className="btn-primary px-6 py-2 rounded-lg font-semibold text-white whitespace-nowrap">
              {mimoLoading ? "..." : "Ask"}
            </button>
          </div>
          {mimoReply && (
            <div className="output-box rounded-lg p-4 text-sm whitespace-pre-wrap max-h-[300px] overflow-auto">{mimoReply}</div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="text-center mt-8 text-xs text-neutral-600">
        TokenForge • Built with Next.js + MiMo AI • All generation happens server-side
      </div>
    </div>
  );
}
