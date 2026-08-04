import { EmptyState } from "@/components/EmptyState";
import { DashboardCharts } from "@/components/DashboardCharts";
import { DashboardStats } from "@/components/DashboardStats";
import { FadeIn } from "@/components/Motion";
import { YearHighlights } from "@/components/YearHighlights";
import { createClient } from "@/lib/supabase/server";
import type { Concert } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: true });

  const concerts = (data ?? []) as Concert[];

  return (
    <div className="section-stack">
      <FadeIn>
        <div>
          <h2 className="page-title">Dashboard</h2>
          <p className="helper-text">
            A quick look at your spending, fun ratings, and which shows were the best value.
          </p>
        </div>
      </FadeIn>

      {error && (
        <div role="alert" className="alert alert-error">
          <span>Could not load dashboard: {error.message}</span>
        </div>
      )}

      {!error && concerts.length === 0 && (
        <EmptyState
          title="Your dashboard is waiting"
          message="No concerts logged yet. Add your first concert to start seeing your dashboard."
        />
      )}

      {!error && concerts.length > 0 && (
        <>
          <DashboardStats concerts={concerts} />
          <YearHighlights concerts={concerts} />
          <DashboardCharts concerts={concerts} />
        </>
      )}
    </div>
  );
}
