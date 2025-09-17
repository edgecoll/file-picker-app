"use client";

import { Skeleton } from "@/components/ui/skeleton";

interface LoadingSkeletonProps {
  viewMode: "grid" | "list";
  count?: number;
}

export function LoadingSkeleton({ viewMode }: LoadingSkeletonProps) {
  return (
    <div
      data-testid="loading-skeleton"
      aria-live="polite"
      className={
        viewMode === "grid"
          ? "grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4"
          : "space-y-1"
      }
    >
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className={
            viewMode === "grid"
              ? "space-y-3"
              : "flex items-center space-x-3 p-3"
          }
        >
          <Skeleton
            className={
              viewMode === "grid"
                ? "h-12 w-12 rounded-lg mx-auto"
                : "h-5 w-5 rounded"
            }
          />
          <div
            className={viewMode === "grid" ? "space-y-2" : "flex-1 space-y-1"}
          >
            <Skeleton
              className={viewMode === "grid" ? "h-4 w-24 mx-auto" : "h-4 w-64"}
            />
            <Skeleton
              className={viewMode === "grid" ? "h-3 w-16 mx-auto" : "h-3 w-20"}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
