"use client";

import { useState } from "react";
import { UserIcon, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { Card } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { useAuthState } from "@/hooks/use-auth-state";
import { useToast } from "@/hooks/use-toast";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const { login } = useAuthState();
  const { toast } = useToast();

  const isFormValid = email.trim() !== "" && password.trim() !== "";

  const handleLogin = async () => {
    if (!isFormValid) return;

    setIsLoading(true);
    const { success, error } = await login({
      email: email.trim(),
      password: password,
    });

    setIsLoading(false);

    if (success) {
      toast({
        title: "Login successful",
        description: "Welcome back! Redirecting to your files...",
      });
      window.location.reload();
      return;
    }

    toast({
      title: "Error logging in",
      description: error ? error : "You have entered invalid credentials",
      variant: "destructive",
    });
  };

  return (
    <Card className="p-8 mt-8 w-full max-w-md mx-auto shadow-lg border-0 bg-card/50 backdrop-blur-sm">
      <div className="flex flex-col items-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center ring-2 ring-primary/20">
          <UserIcon className="w-8 h-8 text-primary" />
        </div>

        <div className="text-center space-y-2">
          <h3 className="text-2xl font-semibold text-foreground">
            Welcome back
          </h3>
          <p className="text-muted-foreground">
            Sign in to access your Google Drive files
          </p>
        </div>

        <div className="w-full space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium">
              Email address
            </Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                id="email"
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleLogin();
                }}
                className="pl-10 h-11 rounded-lg border-2 focus:border-primary transition-colors"
                disabled={isLoading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-sm font-medium">
              Password
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleLogin();
                }}
                className="pl-10 pr-10 h-11 rounded-lg border-2 focus:border-primary transition-colors"
                disabled={isLoading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                disabled={isLoading}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <Button
            className="w-full h-11 rounded-lg font-medium shadow-md hover:shadow-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            onClick={handleLogin}
            disabled={!isFormValid || isLoading}
          >
            {isLoading ? "Signing in..." : "Sign in"}
          </Button>
        </div>
      </div>
    </Card>
  );
};

export default Login;
