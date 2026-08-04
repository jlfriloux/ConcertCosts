"use client";

import { AuthForm } from "@/components/AuthForm";
import { ThemeSelector } from "@/components/ThemeSelector";
import { FadeIn } from "@/components/Motion";

export default function LoginPage() {
  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        className="absolute inset-0 bg-gradient-to-br from-base-300 via-base-100 to-primary/30"
        aria-hidden
      />
      <div
        className="animate-blob absolute -left-24 top-10 h-72 w-72 rounded-full bg-secondary/20 blur-3xl"
        aria-hidden
      />
      <div
        className="animate-blob-delayed absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-accent/25 blur-3xl"
        aria-hidden
      />
      <div
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, currentColor 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
        aria-hidden
      />

      <div className="relative z-10 page-container flex min-h-screen flex-col py-6">
        <div className="flex justify-end">
          <ThemeSelector className="rounded-box border border-base-300/50 bg-base-100/80 px-3 py-2 shadow" />
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-8 py-10 lg:flex-row lg:items-center lg:justify-between lg:gap-12">
          <FadeIn className="max-w-xl text-center lg:text-left">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-primary">
              Your shows. Your spend. Your fun.
            </p>
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Concert Cost Tracker
            </h1>
            <p className="mt-4 text-base opacity-80 sm:text-lg">
              Remember every night out — tickets, merch, travel, and how much you loved it — then
              see which concerts were worth every dollar.
            </p>
          </FadeIn>

          <FadeIn delay={0.12} className="w-full max-w-md">
            <AuthForm />
          </FadeIn>
        </div>
      </div>
    </div>
  );
}
