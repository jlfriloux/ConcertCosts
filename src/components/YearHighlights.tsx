"use client";

import { useMemo, useState, type ComponentType } from "react";
import {
  DollarSign,
  Music2,
  Sparkles,
  Star,
  Trophy,
  Wallet,
} from "lucide-react";
import {
  filterConcertsByYear,
  formatCurrency,
  formatMetric,
  getAvailableYears,
  getConcertMetrics,
  toNumber,
} from "@/lib/metrics";
import type { Concert } from "@/lib/types";
import { FadeIn } from "@/components/Motion";

type YearHighlightsProps = {
  concerts: Concert[];
};

export function YearHighlights({ concerts }: YearHighlightsProps) {
  const years = useMemo(() => getAvailableYears(concerts), [concerts]);
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(
    years.includes(currentYear) ? currentYear : years[0] ?? currentYear
  );

  const yearConcerts = useMemo(
    () => filterConcertsByYear(concerts, year),
    [concerts, year]
  );

  const highlights = useMemo(() => {
    if (yearConcerts.length === 0) return null;

    const enriched = yearConcerts.map((concert) => ({
      concert,
      ...getConcertMetrics(concert),
    }));

    const withValue = enriched.filter((e) => e.funPointsPer100 !== null);
    const bestValue =
      withValue.length > 0
        ? withValue.reduce((best, e) =>
            (e.funPointsPer100 ?? 0) > (best.funPointsPer100 ?? 0) ? e : best
          )
        : null;

    const mostExpensive = enriched.reduce((best, e) =>
      e.totalCost > best.totalCost ? e : best
    );

    const highestFun = enriched.reduce((best, e) => {
      const fun = toNumber(e.concert.fun_rating);
      const bestFun = toNumber(best.concert.fun_rating);
      if (fun > bestFun) return e;
      if (fun < bestFun) return best;
      return (e.funPointsPer100 ?? 0) > (best.funPointsPer100 ?? 0) ? e : best;
    });

    const spendByArtist = new Map<string, number>();
    for (const e of enriched) {
      spendByArtist.set(
        e.concert.artist,
        (spendByArtist.get(e.concert.artist) ?? 0) + e.totalCost
      );
    }
    let topArtist = "—";
    let topArtistSpend = 0;
    for (const [artist, spend] of spendByArtist) {
      if (spend > topArtistSpend) {
        topArtist = artist;
        topArtistSpend = spend;
      }
    }

    const totalSpent = enriched.reduce((sum, e) => sum + e.totalCost, 0);
    const avgCost = totalSpent / enriched.length;
    const avgFun =
      enriched.reduce((sum, e) => sum + toNumber(e.concert.fun_rating), 0) /
      enriched.length;
    const valueScores = withValue.map((e) => e.funPointsPer100 ?? 0);
    const avgFunPoints =
      valueScores.length > 0
        ? valueScores.reduce((sum, v) => sum + v, 0) / valueScores.length
        : null;

    return {
      bestValue,
      mostExpensive,
      highestFun,
      topArtist,
      topArtistSpend,
      avgCost,
      avgFun,
      avgFunPoints,
      count: enriched.length,
    };
  }, [yearConcerts]);

  return (
    <FadeIn>
      <section className="card surface-card">
        <div className="card-body gap-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="section-title">Year highlights</h3>
              <p className="helper-text">
                Best value, biggest spend, and averages for one year at a time.
              </p>
            </div>
            <label className="flex items-center gap-2">
              <span className="text-sm opacity-70 whitespace-nowrap">Year</span>
              <select
                className="select select-bordered select-sm min-w-[6.5rem]"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
                aria-label="Highlight year"
              >
                {years.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {!highlights ? (
            <p className="rounded-box bg-base-200/70 px-4 py-6 text-center helper-text">
              No concerts in {year} yet.
            </p>
          ) : (
            <>
              <p className="text-sm opacity-70">
                {highlights.count} concert{highlights.count === 1 ? "" : "s"} in {year}
              </p>
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <HighlightCard
                  icon={Trophy}
                  label="Best value"
                  value={highlights.bestValue?.concert.concert_name ?? "—"}
                  hint={
                    highlights.bestValue?.funPointsPer100 != null
                      ? `${formatMetric(highlights.bestValue.funPointsPer100, 2)} Fun Points per $100`
                      : undefined
                  }
                />
                <HighlightCard
                  icon={Wallet}
                  label="Most expensive"
                  value={highlights.mostExpensive.concert.concert_name}
                  hint={formatCurrency(highlights.mostExpensive.totalCost)}
                />
                <HighlightCard
                  icon={Sparkles}
                  label="Highest fun"
                  value={highlights.highestFun.concert.concert_name}
                  hint={`${highlights.highestFun.concert.fun_rating} / 10`}
                />
                <HighlightCard
                  icon={Music2}
                  label="Top artist by spend"
                  value={highlights.topArtist}
                  hint={formatCurrency(highlights.topArtistSpend)}
                />
                <HighlightCard
                  icon={DollarSign}
                  label="Avg cost this year"
                  value={formatCurrency(highlights.avgCost)}
                />
                <HighlightCard
                  icon={Star}
                  label="Year averages"
                  value={`${formatMetric(highlights.avgFun, 1)} / 10 fun`}
                  hint={
                    highlights.avgFunPoints == null
                      ? undefined
                      : `${formatMetric(highlights.avgFunPoints, 2)} Fun Points per $100 avg`
                  }
                />
              </div>
            </>
          )}
        </div>
      </section>
    </FadeIn>
  );
}

function HighlightCard({
  icon: Icon,
  label,
  value,
  hint,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-box border border-base-300/60 bg-base-200/50 p-4">
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs uppercase tracking-wide opacity-60">{label}</p>
        <span className="rounded-lg bg-primary/10 p-1.5 text-primary">
          <Icon className="h-4 w-4" aria-hidden />
        </span>
      </div>
      <p className="text-lg font-semibold leading-tight break-words">{value}</p>
      {hint && <p className="mt-1 text-sm opacity-70">{hint}</p>}
    </div>
  );
}
