import { FilePicker } from "@/components/file-browser/file-picker";
import Login from "@/components/login";
import { createClient } from "@/lib/supabase-client";
import type { User } from "@/hooks/use-auth-state";
import { headers } from "next/headers";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const uagent = (await headers()).get("user-agent") || "";
  const isMobile = /Mobi|Android|iPhone|iPad|iPod/i.test(uagent);

  return user ? (
    <main className="h-screen">
      <FilePicker user={user.user_metadata as User} isMobile={isMobile} />
    </main>
  ) : (
    <Login />
  );
}
