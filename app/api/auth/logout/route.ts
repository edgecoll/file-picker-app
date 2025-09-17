import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-client";

export async function POST() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });

  return response;
}
