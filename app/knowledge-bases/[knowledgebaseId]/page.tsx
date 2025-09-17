import Login from "@/components/login";
import { createClient } from "@/lib/supabase-client";
import type { User } from "@/hooks/use-auth-state";
import Header from "@/components/header";
import KnowledgebaseFileList from "@/components/knowledge-base/knowledgebase-file-list";
import { knowledgebaseData } from "@/app/api/knowledge-bases/create/constants";

export default async function KnowledgeBasePage({
  params,
}: {
  params: { knowledgebaseId: string };
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const knowledgebaseId = params.knowledgebaseId;
  //3b053b1f-07ab-4b1d-9668-9cdccb72b15a

  return user ? (
    <main className="h-screen">
      <Header user={user.user_metadata as User} />
      <KnowledgebaseFileList knowledgebaseId={knowledgebaseId} />
    </main>
  ) : (
    <Login />
  );
}
