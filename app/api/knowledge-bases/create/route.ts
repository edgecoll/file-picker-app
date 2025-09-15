import { type NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-client";
import { knowledgebaseData } from "./constants";

export async function POST(request: NextRequest) {
  const { files } = await request.json();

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
        },
      }
    ).then((res) => res.json());

    if (connections.length === 0) {
      return NextResponse.json(
        { error: "No Google Drive connection found" },
        { status: 404 }
      );
    }

    // Prepare knowledge base data with connection details
    knowledgebaseData.connection_id = connections[0].connection_id;
    knowledgebaseData.connection_source_ids = files;

    const newKnowledgebase = await fetch(
      `${process.env.NEXT_PUBLIC_BACKEND_URL}/knowledge_bases`,
      {
        method: "POST",
        body: JSON.stringify(knowledgebaseData),
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
          "Content-Type": "application/json",
        },
      }
    ).then((res) => res.json());

    if (newKnowledgebase.knowledge_base_id) {
      // Trigger indexing
      await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/knowledge_bases/sync/trigger/${newKnowledgebase.knowledge_base_id}/${newKnowledgebase.org_id}`,
        {
          headers: {
            Authorization: `Bearer ${session?.access_token}`,
            apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
          },
        }
      );
    }
    const response = NextResponse.json({
      success: true,
      data: newKnowledgebase,
    });

    return response;
  }
}
