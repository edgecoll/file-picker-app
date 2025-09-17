import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-client";

export async function POST(
  request: NextRequest,
  { params }: { params: { knowledgebaseId: string } }
) {
  const formData = await request.formData();

  const supabase = await createClient();
  const {
    data: { session },
    error,
  } = await supabase.auth.getSession();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 });
  } else {
    const form = new FormData();
    form.append(
      "file",
      formData.get("file") as Blob,
      formData.get("file_name") as string
    );
    form.append("resource_path", formData.get("resource_path") as string);
    form.append("resource_type", formData.get("resource_type") as string);

    const result = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/knowledge_bases/${params.knowledgebaseId}/resources`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
        },
        body: form,
      }
    ).then((res) => res.json());

    return NextResponse.json({ success: true });
  }
}
