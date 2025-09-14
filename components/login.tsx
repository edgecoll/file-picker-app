"use client";

import { UserIcon } from "lucide-react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { useAuthState } from "@/hooks/use-auth-state";
import { useRouter } from "next/navigation";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const { login } = useAuthState();
  const router = useRouter();
  const { toast } = useToast();

  const handleLogin = async () => {
    const { success, error } = await login({
      email: "stackaitest@gmail.com",
      password: "!z4ZnxkyLYs#vR",
    });
    if (success) {
      window.location.reload();
    }

    toast({
      title: "Error logging in",
      description: error ? error : "You have entered invalid credentials",
      variant: "destructive",
    });
  };
  return (
    <Card className="p-8 text-center">
      <div className="flex flex-col items-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
          <UserIcon className="w-8 h-8 text-primary" />
        </div>
        <div>
          <h3 className="text-lg font-semibold text-foreground mb-2">
            Sign in
          </h3>
          <p className="text-muted-foreground mb-4">
            Connect your account to browse and select files.
          </p>
          <Button className="cursor-pointer" onClick={handleLogin}>
            Sign in
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default Login;
