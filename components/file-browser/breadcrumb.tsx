"use client";

import { Button } from "@/components/ui/button";
import { ChevronRightIcon, HomeIcon } from "lucide-react";

interface BreadcrumbItem {
  id: string;
  name: string;
}

interface BreadcrumbProps {
  path: BreadcrumbItem[];
  onNavigate: (folderId: string) => void;
  isKnowledgeBase?: boolean;
}

export function Breadcrumb({
  path,
  onNavigate,
  isKnowledgeBase = false,
}: BreadcrumbProps) {
  return (
    <div className="flex items-center space-x-1 p-4 border-b bg-sidebar">
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onNavigate(isKnowledgeBase ? "/" : "root")}
        className="h-8 px-2"
      >
        <HomeIcon className="h-4 w-4" />
      </Button>

      {path.map((item, index) => (
        <div key={item.id} className="flex items-center space-x-1">
          <ChevronRightIcon className="h-4 w-4 text-muted-foreground" />
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate(item.id)}
            className="h-8 px-2 text-sm font-medium"
            disabled={index === path.length - 1}
          >
            {item.name}
          </Button>
        </div>
      ))}
    </div>
  );
}
