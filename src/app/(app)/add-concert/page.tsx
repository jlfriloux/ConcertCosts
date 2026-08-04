import { ConcertForm } from "@/components/ConcertForm";
import { FadeIn } from "@/components/Motion";

export default function AddConcertPage() {
  return (
    <div className="section-stack">
      <FadeIn>
        <div>
          <h2 className="page-title">Add Concert</h2>
          <p className="helper-text">
            Fill in the show details, what you spent, and how much fun you had.
          </p>
        </div>
      </FadeIn>
      <FadeIn delay={0.08}>
        <ConcertForm />
      </FadeIn>
    </div>
  );
}
