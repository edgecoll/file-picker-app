import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-client";

export async function GET(
  request: NextRequest,
  { params }: { params: { knowledgebaseId: string } }
) {
  const supabase = await createClient();
  const searchParams = request.nextUrl.searchParams;
  const path = searchParams.get("resource_path");

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  } else {
    const { data: knowlegebaseFiles } = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/knowledge_bases/${params.knowledgebaseId}/resources/children?resource_path=${path}`,
      {
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
        },
      }
    ).then((res) => res.json());

    return knowlegebaseFiles
      ? NextResponse.json({ success: true, files: knowlegebaseFiles })
      : NextResponse.json({ success: false, files: [] });
  }
}
