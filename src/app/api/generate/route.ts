import { NextRequest, NextResponse } from "next/server";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import crypto from "crypto";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { type, options } = body;

    let result: Record<string, string> = {};

    switch (type) {
      case "jwt": {
        const secret = options.secret || crypto.randomBytes(32).toString("hex");
        const payload = options.payload ? JSON.parse(options.payload) : { sub: "1234567890", name: "User", iat: Math.floor(Date.now() / 1000) };
        const algo = options.algorithm || "HS256";
        const expiresIn = options.expiresIn || "1h";

        const token = jwt.sign(payload, secret, { algorithm: algo as jwt.Algorithm, expiresIn });
        result = {
          token,
          secret,
          algorithm: algo,
          payload: JSON.stringify(payload, null, 2),
        };
        break;
      }

      case "apikey": {
        const length = options.length || 32;
        const prefix = options.prefix || "";
        const format = options.format || "hex";

        let key: string;
        if (format === "base64") {
          key = crypto.randomBytes(length).toString("base64url").slice(0, length);
        } else if (format === "alphanumeric") {
          const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
          key = Array.from(crypto.randomBytes(length), (b) => chars[b % chars.length]).join("");
        } else {
          key = crypto.randomBytes(length).toString("hex").slice(0, length);
        }
        result = { apikey: prefix + key, length: String(length), format };
        break;
      }

      case "uuid": {
        const version = options.version || "v4";
        const count = Math.min(options.count || 1, 50);
        const uuids = Array.from({ length: count }, () => uuidv4());
        result = { uuids: uuids.join("\n"), count: String(count), version };
        break;
      }

      case "password": {
        const length = options.length || 20;
        const useSymbols = options.symbols !== false;
        const useNumbers = options.numbers !== false;
        const useUpper = options.uppercase !== false;
        const count = Math.min(options.count || 1, 20);

        let chars = "abcdefghijklmnopqrstuvwxyz";
        if (useUpper) chars += "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
        if (useNumbers) chars += "0123456789";
        if (useSymbols) chars += "!@#$%^&*()_+-=[]{}|;:,.<>?";

        const passwords = Array.from({ length: count }, () =>
          Array.from(crypto.randomBytes(length), (b) => chars[b % chars.length]).join("")
        );
        result = { passwords: passwords.join("\n"), count: String(count), length: String(length) };
        break;
      }

      case "bcrypt": {
        const plain = options.text || "password";
        const rounds = options.rounds || 10;
        const hash = await bcrypt.hash(plain, rounds);
        result = { hash, rounds: String(rounds), original: plain };
        break;
      }

      case "base64": {
        const text = options.text || "";
        const mode = options.mode || "encode";
        const encoded = mode === "encode"
          ? Buffer.from(text).toString("base64")
          : Buffer.from(text, "base64").toString("utf-8");
        result = { result: encoded, mode };
        break;
      }

      case "hmac": {
        const data = options.data || "hello";
        const secret = options.secret || "secret";
        const algorithm = options.algorithm || "sha256";
        const hmac = crypto.createHmac(algorithm, secret).update(data).digest("hex");
        result = { hmac, algorithm, data };
        break;
      }

      case "random_hex": {
        const bytes = options.bytes || 32;
        const hex = crypto.randomBytes(bytes).toString("hex");
        result = { hex, bytes: String(bytes) };
        break;
      }

      default:
        return NextResponse.json({ error: "Unknown type" }, { status: 400 });
    }

    return NextResponse.json({ success: true, type, result });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Internal error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
