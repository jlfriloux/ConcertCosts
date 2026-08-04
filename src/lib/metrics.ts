import type { Concert, ConcertCosts } from "@/lib/types";

export function toNumber(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : 0;
}

export function getTotalCost(costs: ConcertCosts): number {
  return (
    toNumber(costs.ticket_cost) +
    toNumber(costs.ticket_fees) +
    toNumber(costs.parking_cost) +
    toNumber(costs.food_drink_cost) +
    toNumber(costs.merchandise_cost) +
    toNumber(costs.lodging_cost) +
    toNumber(costs.travel_cost) +
    toNumber(costs.other_cost)
  );
}

export function getCostPerHour(totalCost: number, hoursAtEvent: number): number | null {
  const hours = toNumber(hoursAtEvent);
  if (hours <= 0) return null;
  return totalCost / hours;
}

/** Fun Points per $100 = (fun rating / total cost) * 100 */
export function getFunPointsPer100(funRating: number, totalCost: number): number | null {
  if (totalCost <= 0) return null;
  return (toNumber(funRating) / totalCost) * 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(value: number, digits = 1): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatMetric(value: number | null, digits = 1): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return formatNumber(value, digits);
}

export function formatDate(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export const COST_CATEGORIES = [
  { key: "ticket_cost" as const, label: "Tickets" },
  { key: "ticket_fees" as const, label: "Fees" },
  { key: "parking_cost" as const, label: "Parking" },
  { key: "food_drink_cost" as const, label: "Food & Drink" },
  { key: "merchandise_cost" as const, label: "Merch" },
  { key: "lodging_cost" as const, label: "Lodging" },
  { key: "travel_cost" as const, label: "Travel / Gas" },
  { key: "other_cost" as const, label: "Other" },
];

export function getConcertMetrics(concert: Concert) {
  const totalCost = getTotalCost(concert);
  const costPerHour = getCostPerHour(totalCost, concert.hours_at_event);
  const funPointsPer100 = getFunPointsPer100(concert.fun_rating, totalCost);
  return { totalCost, costPerHour, funPointsPer100 };
}

export function getConcertYear(concertDate: string): number | null {
  const year = Number(concertDate.slice(0, 4));
  return Number.isFinite(year) ? year : null;
}

export function getAvailableYears(concerts: Concert[]): number[] {
  const years = new Set<number>();
  const current = new Date().getFullYear();
  years.add(current);
  for (const concert of concerts) {
    const year = getConcertYear(concert.concert_date);
    if (year !== null) years.add(year);
  }
  return Array.from(years).sort((a, b) => b - a);
}

export function filterConcertsByYear(concerts: Concert[], year: number): Concert[] {
  return concerts.filter((c) => getConcertYear(c.concert_date) === year);
}
