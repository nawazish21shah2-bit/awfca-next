import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { subscribeNewsletter } from "@/lib/mail";
import { rateLimit } from "@/lib/cms/forms";

const schema = z.object({
  email: z.string().email("Please enter a valid email address."),
});

export async function POST(request: Request) {
  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    h.get("x-real-ip") ??
    "unknown";

  const limited = rateLimit(`newsletter:${ip}`);
  if (!limited.ok) {
    return NextResponse.json(
      { error: "Too many subscription attempts. Please try again later." },
      { status: 429 },
    );
  }

  try {
    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid email" },
        { status: 400 },
      );
    }
    await subscribeNewsletter(parsed.data.email);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Unable to subscribe right now." },
      { status: 500 },
    );
  }
}
