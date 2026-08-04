"use client";

import type { ComponentType } from "react";
import {
  DollarSign,
  Hourglass,
  Music2,
  Sparkles,
  Star,
  Trophy,
  Wallet,
  TrendingUp,
} from "lucide-react";
import {
  formatCurrency,
  formatMetric,
  getConcertMetrics,
  toNumber,
} from "@/lib/metrics";
import type { Concert } from "@/lib/types";
import { Stagger, StaggerItem } from "@/components/Motion";

type Stat = {
  label: string;
  value: string;
  hint?: string;
  icon: ComponentType<{ className?: string }>;
};

export function DashboardStats({ concerts }: { concerts: Concert[] }) {
  const enriched = concerts.map((c) => ({ concert: c, ...getConcertMetrics(c) }));
  const totalSpent = enriched.reduce((sum, e) => sum + e.totalCost, 0);
  const avgCost = concerts.length ? totalSpent / concerts.length : 0;
  const avgFun = concerts.length
    ? concerts.reduce((sum, c) => sum + toNumber(c.fun_rating), 0) / concerts.length
    : 0;

  const withHours = enriched.filter((e) => e.costPerHour !== null);
  const avgCostPerHour =
    withHours.length > 0
      ? withHours.reduce((sum, e) => sum + (e.costPerHour ?? 0), 0) / withHours.length
      : null;

  const withValue = enriched.filter((e) => e.funPointsPer100 !== null);
  const bestValue =
    withValue.length > 0
      ? withValue.reduce((best, e) =>
          (e.funPointsPer100 ?? 0) > (best.funPointsPer100 ?? 0) ? e : best
        )
      : null;

  const mostExpensive =
    enriched.length > 0
      ? enriched.reduce((best, e) => (e.totalCost > best.totalCost ? e : best))
      : null;

  const highestFun =
    concerts.length > 0
      ? concerts.reduce((best, c) =>
          toNumber(c.fun_rating) > toNumber(best.fun_rating) ? c : best
        )
      : null;

  const stats: Stat[] = [
    { label: "Total concerts", value: String(concerts.length), icon: Music2 },
    { label: "Total amount spent", value: formatCurrency(totalSpent), icon: Wallet },
    { label: "Average cost per concert", value: formatCurrency(avgCost), icon: DollarSign },
    {
      label: "Average fun rating",
      value: `${formatMetric(avgFun, 1)} / 10`,
      icon: Star,
    },
    {
      label: "Average cost per hour",
      value: avgCostPerHour === null ? "—" : formatCurrency(avgCostPerHour),
      icon: Hourglass,
    },
    {
      label: "Best value concert",
      value: bestValue?.concert.concert_name ?? "—",
      hint:
        bestValue?.funPointsPer100 != null
          ? `${formatMetric(bestValue.funPointsPer100, 2)} Fun Points per $100`
          : undefined,
      icon: Trophy,
    },
    {
      label: "Most expensive concert",
      value: mostExpensive?.concert.concert_name ?? "—",
      hint: mostExpensive ? formatCurrency(mostExpensive.totalCost) : undefined,
      icon: TrendingUp,
    },
    {
      label: "Highest fun rating",
      value: highestFun?.concert_name ?? "—",
      hint: highestFun ? `${highestFun.fun_rating} / 10` : undefined,
      icon: Sparkles,
    },
  ];

  return (
    <Stagger className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;
        return (
          <StaggerItem key={stat.label}>
            <div className="card surface-card h-full">
              <div className="stat gap-1 p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="stat-title text-xs uppercase tracking-wide">{stat.label}</div>
                  <span className="rounded-lg bg-primary/10 p-1.5 text-primary">
                    <Icon className="h-4 w-4" aria-hidden />
                  </span>
                </div>
                <div className="stat-value text-xl leading-tight break-words sm:text-2xl">
                  {stat.value}
                </div>
                {stat.hint && <div className="stat-desc">{stat.hint}</div>}
              </div>
            </div>
          </StaggerItem>
        );
      })}
    </Stagger>
  );
}
