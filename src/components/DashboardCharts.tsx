"use client";

import type { ReactNode } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  COST_CATEGORIES,
  formatCurrency,
  getConcertMetrics,
  toNumber,
} from "@/lib/metrics";
import type { Concert } from "@/lib/types";
import { FadeIn } from "@/components/Motion";

const COLORS = [
  "oklch(70% 0.14 230)",
  "oklch(72% 0.14 160)",
  "oklch(78% 0.14 85)",
  "oklch(70% 0.16 350)",
  "oklch(68% 0.14 300)",
  "oklch(72% 0.14 50)",
  "oklch(70% 0.12 190)",
  "oklch(65% 0.04 250)",
];

function shortName(name: string) {
  return name.length > 14 ? `${name.slice(0, 12)}…` : name;
}

export function DashboardCharts({ concerts }: { concerts: Concert[] }) {
  const categoryTotals = COST_CATEGORIES.map((c, i) => ({
    name: c.label,
    value: concerts.reduce((sum, concert) => sum + toNumber(concert[c.key]), 0),
    fill: COLORS[i % COLORS.length],
  })).filter((c) => c.value > 0);

  const byConcert = concerts.map((concert) => {
    const { totalCost, funPointsPer100 } = getConcertMetrics(concert);
    return {
      name: shortName(concert.concert_name),
      fullName: concert.concert_name,
      totalCost: Number(totalCost.toFixed(2)),
      fun: toNumber(concert.fun_rating),
      funPoints: funPointsPer100 === null ? 0 : Number(funPointsPer100.toFixed(2)),
    };
  });

  return (
    <FadeIn delay={0.1} className="grid gap-6 lg:grid-cols-2">
      <ChartCard title="Spending by cost category">
        {categoryTotals.length === 0 ? (
          <EmptyChart />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={categoryTotals}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius={90}
                label={({ name, percent }) =>
                  `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                }
              >
                {categoryTotals.map((entry) => (
                  <Cell key={entry.name} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(Number(value ?? 0))} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard title="Total cost by concert">
        {byConcert.length === 0 ? (
          <EmptyChart />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byConcert} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value ?? 0))}
                labelFormatter={(_, payload) =>
                  String(payload?.[0]?.payload?.fullName ?? "")
                }
              />
              <Bar
                dataKey="totalCost"
                name="Total cost"
                fill="oklch(70% 0.14 230)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard title="Fun rating by concert">
        {byConcert.length === 0 ? (
          <EmptyChart />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byConcert} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 10]} tick={{ fontSize: 11 }} />
              <Tooltip
                labelFormatter={(_, payload) =>
                  String(payload?.[0]?.payload?.fullName ?? "")
                }
              />
              <Bar
                dataKey="fun"
                name="Fun rating"
                fill="oklch(72% 0.14 160)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>

      <ChartCard title="Fun Points per $100 by concert">
        {byConcert.length === 0 ? (
          <EmptyChart />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={byConcert} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <Tooltip
                labelFormatter={(_, payload) =>
                  String(payload?.[0]?.payload?.fullName ?? "")
                }
              />
              <Bar
                dataKey="funPoints"
                name="Fun Points per $100"
                fill="oklch(78% 0.14 85)"
                radius={[6, 6, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        )}
      </ChartCard>
    </FadeIn>
  );
}

function ChartCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="card surface-card">
      <div className="card-body">
        <h3 className="section-title text-base">{title}</h3>
        {children}
      </div>
    </section>
  );
}

function EmptyChart() {
  return <p className="py-16 text-center text-sm opacity-60">No data yet.</p>;
}
