"use client";

import { FormEvent, useMemo, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { formatCurrency, getTotalCost } from "@/lib/metrics";
import type { Concert } from "@/lib/types";

const emptyForm = {
  concert_name: "",
  artist: "",
  venue: "",
  city: "",
  state: "",
  concert_date: "",
  distance_from_home: "0",
  hours_at_event: "3",
  ticket_cost: "0",
  ticket_fees: "0",
  parking_cost: "0",
  food_drink_cost: "0",
  merchandise_cost: "0",
  lodging_cost: "0",
  travel_cost: "0",
  other_cost: "0",
  fun_rating: "7",
  notes: "",
};

function concertToForm(concert: Concert): typeof emptyForm {
  return {
    concert_name: concert.concert_name,
    artist: concert.artist,
    venue: concert.venue,
    city: concert.city,
    state: concert.state,
    concert_date: concert.concert_date,
    distance_from_home: String(concert.distance_from_home ?? 0),
    hours_at_event: String(concert.hours_at_event ?? 0),
    ticket_cost: String(concert.ticket_cost ?? 0),
    ticket_fees: String(concert.ticket_fees ?? 0),
    parking_cost: String(concert.parking_cost ?? 0),
    food_drink_cost: String(concert.food_drink_cost ?? 0),
    merchandise_cost: String(concert.merchandise_cost ?? 0),
    lodging_cost: String(concert.lodging_cost ?? 0),
    travel_cost: String(concert.travel_cost ?? 0),
    other_cost: String(concert.other_cost ?? 0),
    fun_rating: String(concert.fun_rating ?? 7),
    notes: concert.notes ?? "",
  };
}

function Field({
  id,
  label,
  helper,
  children,
}: {
  id: string;
  label: string;
  helper?: string;
  children: ReactNode;
}) {
  return (
    <div className="form-control w-full">
      <label htmlFor={id} className="label py-1">
        <span className="label-text font-medium">{label}</span>
      </label>
      {children}
      {helper && (
        <label className="label py-1">
          <span className="label-text-alt opacity-60">{helper}</span>
        </label>
      )}
    </div>
  );
}

function TotalBadge({ totalCost }: { totalCost: number }) {
  return (
    <div className="rounded-box border border-primary/20 bg-primary/10 px-4 py-2 text-right shadow-sm">
      <p className="text-xs uppercase tracking-wide opacity-70">Total cost</p>
      <p
        key={totalCost}
        className="text-2xl font-bold text-primary transition-all duration-200"
      >
        {formatCurrency(totalCost)}
      </p>
    </div>
  );
}

type ConcertFormProps = {
  initialConcert?: Concert;
};

export function ConcertForm({ initialConcert }: ConcertFormProps) {
  const router = useRouter();
  const isEdit = Boolean(initialConcert);
  const [form, setForm] = useState(() =>
    initialConcert ? concertToForm(initialConcert) : emptyForm
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const totalCost = useMemo(
    () =>
      getTotalCost({
        ticket_cost: Number(form.ticket_cost) || 0,
        ticket_fees: Number(form.ticket_fees) || 0,
        parking_cost: Number(form.parking_cost) || 0,
        food_drink_cost: Number(form.food_drink_cost) || 0,
        merchandise_cost: Number(form.merchandise_cost) || 0,
        lodging_cost: Number(form.lodging_cost) || 0,
        travel_cost: Number(form.travel_cost) || 0,
        other_cost: Number(form.other_cost) || 0,
      }),
    [form]
  );

  function update(field: keyof typeof emptyForm, value: string) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      const msg = "You need to be logged in to save a concert.";
      setError(msg);
      toast.error(msg);
      setLoading(false);
      return;
    }

    const payload = {
      user_id: user.id,
      concert_name: form.concert_name.trim(),
      artist: form.artist.trim(),
      venue: form.venue.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      concert_date: form.concert_date,
      distance_from_home: Number(form.distance_from_home) || 0,
      hours_at_event: Number(form.hours_at_event) || 0,
      ticket_cost: Number(form.ticket_cost) || 0,
      ticket_fees: Number(form.ticket_fees) || 0,
      parking_cost: Number(form.parking_cost) || 0,
      food_drink_cost: Number(form.food_drink_cost) || 0,
      merchandise_cost: Number(form.merchandise_cost) || 0,
      lodging_cost: Number(form.lodging_cost) || 0,
      travel_cost: Number(form.travel_cost) || 0,
      other_cost: Number(form.other_cost) || 0,
      fun_rating: Number(form.fun_rating) || 1,
      notes: form.notes.trim() || null,
    };

    if (isEdit && initialConcert) {
      const { error: updateError } = await supabase
        .from("concerts")
        .update(payload)
        .eq("id", initialConcert.id);

      setLoading(false);

      if (updateError) {
        const msg = updateError.message || "Could not update this concert.";
        setError(msg);
        toast.error(msg);
        return;
      }

      toast.success("Concert updated");
      router.push("/my-concerts");
      router.refresh();
      return;
    }

    const { error: insertError } = await supabase.from("concerts").insert(payload);

    setLoading(false);

    if (insertError) {
      const msg = insertError.message || "Could not save this concert.";
      setError(msg);
      toast.error(msg);
      return;
    }

    toast.success("Concert saved! Check My Concerts or Dashboard.");
    setForm(emptyForm);
  }

  return (
    <form onSubmit={handleSubmit} className="section-stack">
      <div className="sticky top-[4.5rem] z-20 -mx-1 px-1 sm:hidden">
        <div className="rounded-box border border-base-300/70 bg-base-100/95 p-3 shadow-md backdrop-blur">
          <TotalBadge totalCost={totalCost} />
        </div>
      </div>

      {error && (
        <div role="alert" className="alert alert-error">
          <span>{error}</span>
        </div>
      )}

      <section className="card surface-card">
        <div className="card-body gap-4">
          <h2 className="section-title">Concert details</h2>
          <p className="helper-text -mt-2">Where you went and the basics about the show.</p>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="concert_name" label="Concert name">
              <input
                id="concert_name"
                required
                className="input input-bordered field-input"
                value={form.concert_name}
                onChange={(e) => update("concert_name", e.target.value)}
                placeholder="Summer Stadium Tour"
              />
            </Field>
            <Field id="artist" label="Artist or band">
              <input
                id="artist"
                required
                className="input input-bordered field-input"
                value={form.artist}
                onChange={(e) => update("artist", e.target.value)}
                placeholder="The Weeknd"
              />
            </Field>
            <Field id="venue" label="Venue">
              <input
                id="venue"
                required
                className="input input-bordered field-input"
                value={form.venue}
                onChange={(e) => update("venue", e.target.value)}
                placeholder="Smoothie King Center"
              />
            </Field>
            <Field id="concert_date" label="Concert date">
              <input
                id="concert_date"
                type="date"
                required
                className="input input-bordered field-input"
                value={form.concert_date}
                onChange={(e) => update("concert_date", e.target.value)}
              />
            </Field>
            <Field id="city" label="City">
              <input
                id="city"
                required
                className="input input-bordered field-input"
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
                placeholder="New Orleans"
              />
            </Field>
            <Field id="state" label="State">
              <input
                id="state"
                required
                className="input input-bordered field-input"
                value={form.state}
                onChange={(e) => update("state", e.target.value)}
                placeholder="LA"
              />
            </Field>
            <Field
              id="distance_from_home"
              label="Distance from home (miles)"
              helper="Rough estimate is fine."
            >
              <input
                id="distance_from_home"
                type="number"
                min="0"
                step="0.1"
                required
                className="input input-bordered field-input"
                value={form.distance_from_home}
                onChange={(e) => update("distance_from_home", e.target.value)}
              />
            </Field>
            <Field
              id="hours_at_event"
              label="Hours at the event"
              helper="Used for cost per hour."
            >
              <input
                id="hours_at_event"
                type="number"
                min="0"
                step="0.1"
                required
                className="input input-bordered field-input"
                value={form.hours_at_event}
                onChange={(e) => update("hours_at_event", e.target.value)}
              />
            </Field>
          </div>

          <Field id="notes" label="Notes" helper="Optional memories, openers, seat notes, etc.">
            <textarea
              id="notes"
              className="textarea textarea-bordered field-textarea"
              value={form.notes}
              onChange={(e) => update("notes", e.target.value)}
              placeholder="Great seats, long merch line, encore was wild…"
            />
          </Field>
        </div>
      </section>

      <section className="card surface-card">
        <div className="card-body gap-4">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="section-title">Costs</h2>
              <p className="helper-text">Enter 0 if a category does not apply.</p>
            </div>
            <div className="hidden sm:block">
              <TotalBadge totalCost={totalCost} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {(
              [
                ["ticket_cost", "Ticket cost"],
                ["ticket_fees", "Ticket fees"],
                ["parking_cost", "Parking cost"],
                ["food_drink_cost", "Food and drink"],
                ["merchandise_cost", "Merchandise"],
                ["lodging_cost", "Hotel or lodging"],
                ["travel_cost", "Travel or gas"],
                ["other_cost", "Other cost"],
              ] as const
            ).map(([key, label]) => (
              <Field key={key} id={key} label={label}>
                <label className="input input-bordered flex h-11 items-center gap-2 focus-within:ring-2 focus-within:ring-primary/40">
                  <span className="opacity-50">$</span>
                  <input
                    id={key}
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    className="grow bg-transparent outline-none"
                    value={form[key]}
                    onChange={(e) => update(key, e.target.value)}
                  />
                </label>
              </Field>
            ))}
          </div>
        </div>
      </section>

      <section className="card surface-card">
        <div className="card-body gap-4">
          <h2 className="section-title">Fun rating</h2>
          <p className="helper-text -mt-2">How much did you enjoy the night?</p>

          <div className="flex flex-col gap-3">
            <input
              id="fun_rating"
              type="range"
              min="1"
              max="10"
              step="1"
              className="range range-primary"
              value={form.fun_rating}
              onChange={(e) => update("fun_rating", e.target.value)}
            />
            <div className="flex justify-between text-xs opacity-70">
              <span>1 · Terrible Time</span>
              <span className="text-base font-bold text-primary">{form.fun_rating} / 10</span>
              <span>10 · Best Time Ever</span>
            </div>
          </div>
        </div>
      </section>

      <button type="submit" className="btn btn-primary btn-lg tap-target" disabled={loading}>
        {loading ? (
          <span className="loading loading-spinner" />
        ) : isEdit ? (
          "Save changes"
        ) : (
          "Save concert"
        )}
      </button>
    </form>
  );
}
