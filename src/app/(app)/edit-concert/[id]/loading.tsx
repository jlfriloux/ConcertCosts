export default function EditConcertLoading() {
  return (
    <div className="section-stack">
      <div className="space-y-2">
        <div className="skeleton h-8 w-40" />
        <div className="skeleton h-4 w-72 max-w-full" />
      </div>
      <div className="card surface-card p-5">
        <div className="skeleton mb-4 h-5 w-36" />
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton h-3 w-24" />
              <div className="skeleton h-11 w-full" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
