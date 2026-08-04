"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Music2 } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";

function friendlyAuthError(message: string) {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login")) return "That email or password looks wrong. Try again.";
  if (lower.includes("already registered")) return "That email already has an account. Try logging in.";
  if (lower.includes("password")) return "Please use a password with at least 6 characters.";
  return message || "Something went wrong. Please try again.";
}

export function AuthForm() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    const supabase = createClient();

    try {
      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
        });
        if (signUpError) throw signUpError;

        if (data.session) {
          toast.success("Welcome! Your account is ready.");
          router.push("/dashboard");
          router.refresh();
          return;
        }

        const note =
          "Account created! If email confirmation is on, check your inbox. Otherwise, switch to Log in.";
        setMessage(note);
        toast.success("Account created");
        setMode("login");
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) throw signInError;
        toast.success("You’re signed in");
        router.push("/dashboard");
        router.refresh();
      }
    } catch (err) {
      const text = friendlyAuthError(err instanceof Error ? err.message : "Something went wrong.");
      setError(text);
      toast.error(text);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="card surface-card w-full shadow-2xl">
      <div className="card-body gap-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-primary/15 p-2.5 text-primary">
            <Music2 className="h-6 w-6" aria-hidden />
          </div>
          <div>
            <h2 className="card-title text-xl">
              {mode === "signup" ? "Create your account" : "Welcome back"}
            </h2>
            <p className="helper-text">
              {mode === "signup"
                ? "Start tracking concerts, costs, and fun in one place."
                : "Log in to see your concerts and dashboard."}
            </p>
          </div>
        </div>

        <div role="tablist" className="tabs tabs-box w-full">
          <button
            type="button"
            role="tab"
            className={`tab flex-1 min-h-10 ${mode === "signup" ? "tab-active" : ""}`}
            onClick={() => {
              setMode("signup");
              setError(null);
              setMessage(null);
            }}
          >
            Sign up
          </button>
          <button
            type="button"
            role="tab"
            className={`tab flex-1 min-h-10 ${mode === "login" ? "tab-active" : ""}`}
            onClick={() => {
              setMode("login");
              setError(null);
              setMessage(null);
            }}
          >
            Log in
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid grid-cols-[6.5rem_1fr] items-center gap-3">
            <label htmlFor="email" className="text-sm font-medium text-right">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              className="input input-bordered field-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>

          <div className="grid grid-cols-[6.5rem_1fr] items-center gap-3">
            <label htmlFor="password" className="text-sm font-medium text-right">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              className="input input-bordered field-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </div>

          {error && (
            <div role="alert" className="alert alert-error text-sm">
              <span>{error}</span>
            </div>
          )}
          {message && (
            <div role="alert" className="alert alert-success text-sm">
              <span>{message}</span>
            </div>
          )}

          <button type="submit" className="btn btn-primary tap-target" disabled={loading}>
            {loading ? (
              <span className="loading loading-spinner loading-sm" />
            ) : mode === "signup" ? (
              "Create account"
            ) : (
              "Log in"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
