export default function MyConcertsLoading() {
  return (
    <div className="section-stack">
      <div className="space-y-2">
        <div className="skeleton h-8 w-44" />
        <div className="skeleton h-4 w-64 max-w-full" />
      </div>
      <div className="flex flex-col gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="card surface-card p-5">
            <div className="mb-4 flex justify-between gap-3">
              <div className="space-y-2">
                <div className="skeleton h-6 w-48" />
                <div className="skeleton h-4 w-32" />
                <div className="skeleton h-3 w-56" />
              </div>
              <div className="skeleton h-8 w-20" />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="skeleton h-16 w-full" />
              <div className="skeleton h-16 w-full" />
              <div className="skeleton h-16 w-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
