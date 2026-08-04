"use client";

import Link from "next/link";
import { Music2 } from "lucide-react";

type EmptyStateProps = {
  title?: string;
  message?: string;
  showAddLink?: boolean;
};

export function EmptyState({
  title = "No concerts yet",
  message = "No concerts logged yet. Add your first concert to start seeing your dashboard.",
  showAddLink = true,
}: EmptyStateProps) {
  return (
    <div className="card surface-card">
      <div className="card-body items-center gap-4 py-14 text-center">
        <div className="animate-soft-pulse rounded-full bg-primary/10 p-4 text-primary">
          <Music2 className="h-9 w-9" aria-hidden />
        </div>
        <div className="max-w-md space-y-2">
          <h3 className="text-xl font-semibold tracking-tight">{title}</h3>
          <p className="helper-text text-base">{message}</p>
        </div>
        {showAddLink && (
          <Link href="/add-concert" className="btn btn-primary tap-target px-6">
            Add your first concert
          </Link>
        )}
      </div>
    </div>
  );
}
