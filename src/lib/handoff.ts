// Packs a finished card into the URL fragment (#...). Browsers never send the
// fragment to a server, so the doctor can open the card on their own screen
// without anything being stored or sent to us.
import { FieldsSchema, type Fields } from "./intake";
import { z } from "zod";

export type Handoff = { lang: string; at: number; redFlags: string[]; fields: Fields };

const PayloadSchema = z.object({
  v: z.literal(1),
  l: z.string().max(4),
  t: z.number(),
  r: z.array(z.string().max(80)).max(10),
  f: FieldsSchema,
});

function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(s: string): Uint8Array {
  const b64 = s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4);
  const bin = atob(b64);
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

async function pipe(bytes: Uint8Array, stream: CompressionStream | DecompressionStream): Promise<Uint8Array> {
  const out = new Blob([bytes as BlobPart]).stream().pipeThrough(stream);
  return new Uint8Array(await new Response(out).arrayBuffer());
}

export async function encodeHandoff(h: Handoff): Promise<string> {
  const json = JSON.stringify({ v: 1, l: h.lang, t: h.at, r: h.redFlags, f: h.fields });
  const packed = await pipe(new TextEncoder().encode(json), new CompressionStream("deflate-raw"));
  return toBase64Url(packed);
}

export async function decodeHandoff(token: string): Promise<Handoff | null> {
  try {
    const raw = await pipe(fromBase64Url(token), new DecompressionStream("deflate-raw"));
    const p = PayloadSchema.parse(JSON.parse(new TextDecoder().decode(raw)));
    return { lang: p.l, at: p.t, redFlags: p.r, fields: p.f };
  } catch {
    return null;
  }
}
