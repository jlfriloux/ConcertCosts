import Link from "next/link";
import { notFound } from "next/navigation";
import { ConcertForm } from "@/components/ConcertForm";
import { FadeIn } from "@/components/Motion";
import { createClient } from "@/lib/supabase/server";
import type { Concert } from "@/lib/types";

type EditConcertPageProps = {
  params: Promise<{ id: string }>;
};

export default async function EditConcertPage({ params }: EditConcertPageProps) {
  const { id } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.from("concerts").select("*").eq("id", id).maybeSingle();

  if (error) {
    return (
      <div className="section-stack">
        <div role="alert" className="alert alert-error">
          <span>Could not load this concert: {error.message}</span>
        </div>
        <Link href="/my-concerts" className="btn btn-ghost w-fit">
          Back to My Concerts
        </Link>
      </div>
    );
  }

  if (!data) {
    notFound();
  }

  const concert = data as Concert;

  return (
    <div className="section-stack">
      <FadeIn>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="page-title">Edit Concert</h2>
            <p className="helper-text">Update the details, costs, or fun rating for this show.</p>
          </div>
          <Link href="/my-concerts" className="btn btn-ghost btn-sm w-fit">
            Cancel
          </Link>
        </div>
      </FadeIn>
      <FadeIn delay={0.08}>
        <ConcertForm initialConcert={concert} />
      </FadeIn>
    </div>
  );
}
