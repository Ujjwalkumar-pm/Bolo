import { connection } from "next/server";

// Tells the client whether the voice service key is configured, without exposing it.
// connection() keeps this dynamic so it reads the runtime env, not the build-time one.
export async function GET() {
  await connection();
  return Response.json({ keySet: Boolean(process.env.SARVAM_API_KEY) });
}
