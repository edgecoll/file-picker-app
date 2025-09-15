import { FilePicker } from "@/components/file-browser/file-picker";
import Login from "@/components/login";
import { createClient } from "@/lib/supabase-client";
import type { User } from "@/hooks/use-auth-state";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  console.log("USER", user);
  return user ? (
    <main className="h-screen">
      <FilePicker user={user.user_metadata as User} />
    </main>
  ) : (
    <Login />
  );
}
