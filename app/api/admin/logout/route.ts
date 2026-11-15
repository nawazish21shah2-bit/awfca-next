import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const accept = request.headers.get("accept") || "";
    // If request was submitted as a standard HTML form (no JS / non-fetch)
    if (accept.includes("text/html") && !accept.includes("application/json")) {
      return NextResponse.redirect(new URL("/admin/login", request.url), {
        status: 303,
      });
    }

    return NextResponse.json({ success: true });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Sign out failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

