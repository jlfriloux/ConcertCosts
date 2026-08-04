"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import { ConcertCard } from "@/components/ConcertCard";
import { EmptyState } from "@/components/EmptyState";
import { Stagger } from "@/components/Motion";
import { getAvailableYears, getConcertYear, toNumber } from "@/lib/metrics";
import type { Concert } from "@/lib/types";

type MyConcertsListProps = {
  concerts: Concert[];
};

export function MyConcertsList({ concerts: initialConcerts }: MyConcertsListProps) {
  const [concerts, setConcerts] = useState(initialConcerts);
  const [search, setSearch] = useState("");
  const [year, setYear] = useState<string>("all");
  const [minFun, setMinFun] = useState<string>("any");

  useEffect(() => {
    setConcerts(initialConcerts);
  }, [initialConcerts]);

  const years = useMemo(() => getAvailableYears(concerts), [concerts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const yearNum = year === "all" ? null : Number(year);
    const minFunNum = minFun === "any" ? null : Number(minFun);

    return concerts.filter((concert) => {
      if (yearNum !== null && getConcertYear(concert.concert_date) !== yearNum) {
        return false;
      }
      if (minFunNum !== null && toNumber(concert.fun_rating) < minFunNum) {
        return false;
      }
      if (!q) return true;

      const haystack = [
        concert.concert_name,
        concert.artist,
        concert.venue,
        concert.city,
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [concerts, search, year, minFun]);

  const hasFilters = search.trim() !== "" || year !== "all" || minFun !== "any";

  function clearFilters() {
    setSearch("");
    setYear("all");
    setMinFun("any");
  }

  function handleDeleted(id: string) {
    setConcerts((prev) => prev.filter((c) => c.id !== id));
  }

  if (concerts.length === 0) {
    return (
      <EmptyState
        title="No shows logged yet"
        message="No concerts logged yet. Add your first concert to start seeing your dashboard."
      />
    );
  }

  return (
    <div className="section-stack">
      <div className="card surface-card">
        <div className="card-body gap-4 py-4">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="form-control w-full lg:col-span-2">
              <span className="label-text mb-1 text-sm font-medium">Search</span>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
                <input
                  type="search"
                  className="input input-bordered field-input w-full pl-10"
                  placeholder="Name, artist, venue, or city"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </label>

            <label className="form-control w-full">
              <span className="label-text mb-1 text-sm font-medium">Year</span>
              <select
                className="select select-bordered h-11 w-full"
                value={year}
                onChange={(e) => setYear(e.target.value)}
              >
                <option value="all">All years</option>
                {years.map((y) => (
                  <option key={y} value={String(y)}>
                    {y}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-control w-full">
              <span className="label-text mb-1 text-sm font-medium">Min fun rating</span>
              <select
                className="select select-bordered h-11 w-full"
                value={minFun}
                onChange={(e) => setMinFun(e.target.value)}
              >
                <option value="any">Any</option>
                <option value="7">7+</option>
                <option value="8">8+</option>
                <option value="9">9+</option>
                <option value="10">10</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="helper-text">
              Showing {filtered.length} of {concerts.length} concerts
            </p>
            {hasFilters && (
              <button type="button" className="btn btn-ghost btn-sm gap-1.5" onClick={clearFilters}>
                <X className="h-4 w-4" aria-hidden />
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="card surface-card">
          <div className="card-body items-center gap-3 py-12 text-center">
            <h3 className="text-lg font-semibold">No concerts match your filters</h3>
            <p className="helper-text max-w-md">
              Try a different search, year, or fun rating — or clear the filters to see everything.
            </p>
            <button type="button" className="btn btn-primary" onClick={clearFilters}>
              Clear filters
            </button>
          </div>
        </div>
      ) : (
        <Stagger className="flex flex-col gap-4">
          {filtered.map((concert) => (
            <ConcertCard key={concert.id} concert={concert} onDeleted={handleDeleted} />
          ))}
        </Stagger>
      )}
    </div>
  );
}
