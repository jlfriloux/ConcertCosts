import { EmptyState } from "@/components/EmptyState";
import { FadeIn } from "@/components/Motion";
import { MyConcertsList } from "@/components/MyConcertsList";
import { createClient } from "@/lib/supabase/server";
import type { Concert } from "@/lib/types";

export default async function MyConcertsPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  const concerts = (data ?? []) as Concert[];

  return (
    <div className="section-stack">
      <FadeIn>
        <div>
          <h2 className="page-title">My Concerts</h2>
          <p className="helper-text">
            Every show you have logged — search, filter, edit, or delete.
          </p>
        </div>
      </FadeIn>

      {error && (
        <div role="alert" className="alert alert-error">
          <span>Could not load concerts: {error.message}</span>
        </div>
      )}

      {!error && concerts.length === 0 && (
        <EmptyState
          title="No shows logged yet"
          message="No concerts logged yet. Add your first concert to start seeing your dashboard."
        />
      )}

      {!error && concerts.length > 0 && <MyConcertsList concerts={concerts} />}
    </div>
  );
}
