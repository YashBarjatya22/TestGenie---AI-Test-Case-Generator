function BugPredictions({ items }) {
  if (!items?.length) {
    return null;
  }

  return (
    <section className="glass-panel fade-up rounded-2xl border border-[var(--border)] p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold sm:text-xl">Bug Prediction</h3>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">AI reasoning</span>
      </div>

      <div className="space-y-3">
        {items.map((bug, idx) => (
          <article key={`${bug.title}-${idx}`} className="rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h4 className="font-semibold text-amber-900">{bug.title}</h4>
              <span className="rounded-md bg-white px-2 py-1 text-xs font-bold text-amber-700">{bug.severity}</span>
            </div>
            <p className="text-sm text-amber-900/80">{bug.reasoning}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default BugPredictions;
