import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-client";

export async function GET() {
  const supabase = await createClient();

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  } else {
    const connections = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/connections?connection_provider=gdrive&limit=1`,
      {
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
          "Cache-Control": "max-age=60",
        },
      }
    ).then((res) => res.json());

    if (connections.length === 0) {
      return NextResponse.json(
        { error: "No Google Drive connection found" },
        { status: 404 }
      );
    }
    const connectionId = connections[0].connection_id;

    const { data: rootResources } = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/connections/${connectionId}/resources/children`,
      {
        next: { revalidate: 60 },
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
          "Cache-Control": "max-age=60",
        },
      }
    ).then((res) => res.json());

    return NextResponse.json({ success: true, files: rootResources });
  }
}
