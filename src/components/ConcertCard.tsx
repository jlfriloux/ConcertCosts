"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  COST_CATEGORIES,
  formatCurrency,
  formatDate,
  formatMetric,
  getConcertMetrics,
  toNumber,
} from "@/lib/metrics";
import type { Concert } from "@/lib/types";
import { StaggerItem } from "@/components/Motion";
import { createClient } from "@/lib/supabase/client";

type ConcertCardProps = {
  concert: Concert;
  onDeleted?: (id: string) => void;
};

export function ConcertCard({ concert, onDeleted }: ConcertCardProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);
  const { totalCost, costPerHour, funPointsPer100 } = getConcertMetrics(concert);
  const categories = COST_CATEGORIES.filter((c) => toNumber(concert[c.key]) > 0);

  function openDeleteDialog() {
    dialogRef.current?.showModal();
  }

  function closeDeleteDialog() {
    dialogRef.current?.close();
  }

  async function handleDelete() {
    setDeleting(true);
    const supabase = createClient();
    const { error } = await supabase.from("concerts").delete().eq("id", concert.id);
    setDeleting(false);

    if (error) {
      toast.error(error.message || "Could not delete this concert.");
      return;
    }

    closeDeleteDialog();
    toast.success("Concert deleted");
    onDeleted?.(concert.id);
    router.refresh();
  }

  return (
    <StaggerItem>
      <article className="card surface-card-interactive">
        <div className="card-body gap-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <h3 className="card-title text-xl">{concert.concert_name}</h3>
              <p className="font-medium text-primary">{concert.artist}</p>
              <p className="text-sm opacity-70">
                {concert.venue} · {concert.city}, {concert.state}
              </p>
              <p className="text-sm opacity-60">{formatDate(concert.concert_date)}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="badge badge-lg badge-primary badge-outline">
                Fun {concert.fun_rating}/10
              </div>
              <div className="badge badge-lg badge-ghost border border-base-300">
                {formatCurrency(totalCost)}
              </div>
              <Link
                href={`/edit-concert/${concert.id}`}
                className="btn btn-ghost btn-sm gap-1.5 tap-target"
              >
                <Pencil className="h-4 w-4" aria-hidden />
                Edit
              </Link>
              <button
                type="button"
                className="btn btn-ghost btn-sm gap-1.5 text-error tap-target"
                onClick={openDeleteDialog}
              >
                <Trash2 className="h-4 w-4" aria-hidden />
                Delete
              </button>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-box bg-base-200/80 p-3">
              <p className="text-xs uppercase tracking-wide opacity-60">Cost per hour</p>
              <p className="text-lg font-semibold">
                {costPerHour === null ? "—" : formatCurrency(costPerHour)}
              </p>
            </div>
            <div className="rounded-box bg-base-200/80 p-3">
              <p className="text-xs uppercase tracking-wide opacity-60">Fun Points per $100</p>
              <p className="text-lg font-semibold">{formatMetric(funPointsPer100, 2)}</p>
            </div>
            <div className="rounded-box bg-base-200/80 p-3">
              <p className="text-xs uppercase tracking-wide opacity-60">Distance</p>
              <p className="text-lg font-semibold">{toNumber(concert.distance_from_home)} mi</p>
            </div>
          </div>

          {categories.length > 0 && (
            <div>
              <p className="mb-2 text-sm font-medium opacity-80">Main cost categories</p>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => (
                  <span key={c.key} className="badge badge-ghost gap-1 border border-base-300/70">
                    {c.label}: {formatCurrency(toNumber(concert[c.key]))}
                  </span>
                ))}
              </div>
            </div>
          )}

          {concert.notes && (
            <div className="rounded-box border border-base-300/70 bg-base-200/40 p-3 text-sm">
              <p className="mb-1 text-xs font-semibold uppercase tracking-wide opacity-60">Notes</p>
              <p className="whitespace-pre-wrap opacity-90">{concert.notes}</p>
            </div>
          )}
        </div>
      </article>

      <dialog ref={dialogRef} className="modal">
        <div className="modal-box">
          <h3 className="text-lg font-bold">Delete this concert?</h3>
          <p className="py-3 helper-text">
            “{concert.concert_name}” will be removed. This can’t be undone.
          </p>
          <div className="modal-action">
            <button type="button" className="btn btn-ghost" onClick={closeDeleteDialog} disabled={deleting}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-error"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? <span className="loading loading-spinner loading-sm" /> : "Delete"}
            </button>
          </div>
        </div>
        <form method="dialog" className="modal-backdrop">
          <button type="submit" aria-label="Close dialog">
            close
          </button>
        </form>
      </dialog>
    </StaggerItem>
  );
}
