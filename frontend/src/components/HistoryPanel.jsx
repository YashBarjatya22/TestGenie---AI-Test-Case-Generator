import { Clock4, RotateCw } from 'lucide-react';

function HistoryPanel({ items, activeId, onSelect, onRegenerate, regeneratingId }) {
  return (
    <aside className="glass-panel rounded-2xl border border-[var(--border)] p-4">
      <div className="mb-3 flex items-center gap-2">
        <Clock4 size={18} />
        <h3 className="text-base font-semibold">Generation History</h3>
      </div>

      <div className="space-y-2">
        {items.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--border)] p-3 text-sm text-[var(--subtle)]">
            No history yet. Generate your first suite.
          </p>
        ) : null}

        {items.map((item) => {
          const isActive = activeId === item._id;
          const isRegenerating = regeneratingId === item._id;

          return (
            <div
              key={item._id}
              className={`rounded-xl border p-3 transition ${
                isActive ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-[var(--border)] bg-white'
              }`}
            >
              <button className="w-full text-left" onClick={() => onSelect(item)}>
                <p className="line-clamp-2 text-sm font-semibold">{item.requirement}</p>
                <p className="mt-1 text-xs text-[var(--subtle)]">{new Date(item.createdAt).toLocaleString()}</p>
              </button>
              <button
                onClick={() => onRegenerate(item._id)}
                disabled={isRegenerating}
                className="mt-2 inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-white px-2 py-1 text-xs font-semibold hover:border-[var(--accent)] disabled:opacity-60"
              >
                <RotateCw size={12} className={isRegenerating ? 'animate-spin' : ''} />
                Regenerate
              </button>
            </div>
          );
        })}
      </div>
    </aside>
  );
}

export default HistoryPanel;
