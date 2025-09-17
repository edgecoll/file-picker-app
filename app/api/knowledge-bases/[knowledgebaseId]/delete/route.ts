import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-client";

export async function DELETE(
  request: NextRequest,
  { params }: { params: { knowledgebaseId: string } }
) {
  const supabase = await createClient();
  const searchParams = request.nextUrl.searchParams;
  const path: string | null = searchParams.get("resource_path");

  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  } else if (path) {
    const parametersData = new URLSearchParams({
      resource_path: path,
    }).toString();
    const result = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/knowledge_bases/${params.knowledgebaseId}/resources/?${parametersData}`,
      {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session?.access_token}`,
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
        },
        body: JSON.stringify({ resource_path: path }),
      }
    ).then((res) => {
      if (!res.ok) {
        return { success: false };
      }
      return res.json();
    });

    if (!result.success) {
      return NextResponse.json({ success: false });
    }
    const newPath = path ? path.split("/").slice(0, -1).join("/") : "/";
    const { data: knowlegebaseFiles } = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/knowledge_bases/${
        params.knowledgebaseId
      }/resources/children?resource_path=${encodeURIComponent(newPath)}`,
      {
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
        },
      }
    ).then((res) => res.json());

    return NextResponse.json({ success: true, files: knowlegebaseFiles });
  } else {
    return NextResponse.json({ success: false }, { status: 404 });
  }
}
