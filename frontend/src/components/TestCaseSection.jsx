function TestCaseSection({ title, items, badge }) {
  if (!items?.length) {
    return null;
  }

  return (
    <section className="glass-panel fade-up rounded-2xl border border-[var(--border)] p-4 sm:p-6">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-bold sm:text-xl">{title}</h3>
        <span className="rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-semibold text-[var(--accent)]">
          {badge}
        </span>
      </div>

      <div className="space-y-4">
        {items.map((testCase) => (
          <article key={testCase.id} className="rounded-xl border border-[var(--border)] bg-white p-4">
            <p className="text-xs font-bold tracking-wide text-[var(--accent)]">{testCase.id}</p>
            <h4 className="mt-2 text-base font-semibold">{testCase.description}</h4>

            <div className="mt-3">
              <p className="mb-1 text-sm font-semibold">Steps</p>
              <ol className="list-decimal space-y-1 pl-5 text-sm text-[var(--subtle)]">
                {testCase.steps.map((step, idx) => (
                  <li key={`${testCase.id}-${idx}`}>{step}</li>
                ))}
              </ol>
            </div>

            <div className="mt-3 rounded-lg bg-slate-50 p-3">
              <p className="mb-1 text-sm font-semibold">Expected Result</p>
              <p className="text-sm text-[var(--subtle)]">{testCase.expectedResult}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export default TestCaseSection;
