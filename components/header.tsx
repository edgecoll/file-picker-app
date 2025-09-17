"use client";

import { Badge } from "@/components/ui/badge";
import { LogOutIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DriveFile } from "@/lib/types";
import { useAuthState, User } from "@/hooks/use-auth-state";

const Header = ({
  selectedFiles = [],
  user,
}: {
  selectedFiles?: DriveFile[];
  user: User;
}) => {
  const { logout } = useAuthState();

  return (
    <div className="flex items-center justify-between p-4 border-b bg-card">
      <div className="flex items-center space-x-3">
        <h1 className="text-xl font-semibold text-foreground">File Picker</h1>
        {selectedFiles.length > 0 && (
          <Badge className="hidden sm:block" variant="secondary">
            {selectedFiles.length} selected
          </Badge>
        )}
      </div>
      <div className="flex items-center space-x-3">
        {user && (
          <div className="flex items-center space-x-2 text-sm">
            <img
              src={user.picture || "/placeholder.svg"}
              alt={user.name}
              className="w-6 h-6 rounded-full"
            />
            <span className="text-muted-foreground">{user.name}</span>
          </div>
        )}
        <Button
          className="cursor-pointer"
          variant="outline"
          size="sm"
          onClick={logout}
        >
          <LogOutIcon className="w-4 h-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
};

export default Header;
