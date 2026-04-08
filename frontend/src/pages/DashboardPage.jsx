import { useEffect, useMemo, useState } from 'react';
import { Download, FileDown, Loader2, LogOut, Sparkles } from 'lucide-react';

import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import TestCaseSection from '../components/TestCaseSection';
import BugPredictions from '../components/BugPredictions';
import HistoryPanel from '../components/HistoryPanel';
import { downloadCsv, downloadPdf } from '../utils/exporters';

function DashboardPage() {
  const { user, logout } = useAuth();
  const [requirement, setRequirement] = useState('');
  const [includeUnitTests, setIncludeUnitTests] = useState(true);
  const [history, setHistory] = useState([]);
  const [selected, setSelected] = useState(null);

  const [loadingHistory, setLoadingHistory] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [regeneratingId, setRegeneratingId] = useState('');
  const [error, setError] = useState('');

  const selectedRecord = useMemo(() => selected || history[0] || null, [selected, history]);

  const loadHistory = async () => {
    setLoadingHistory(true);
    try {
      const { data } = await api.get('/generations');
      setHistory(data);
      if (data.length && !selected) {
        setSelected(data[0]);
      }
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Unable to load history.');
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  const generate = async (event) => {
    event.preventDefault();
    setError('');

    if (requirement.trim().length < 20) {
      setError('Please provide at least 20 characters in requirement description.');
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/generations/generate', {
        requirement: requirement.trim(),
        includeUnitTests,
      });

      setHistory((prev) => [data, ...prev]);
      setSelected(data);
      setRequirement('');
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Generation failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const regenerate = async (id) => {
    setError('');
    setRegeneratingId(id);
    try {
      const { data } = await api.post(`/generations/regenerate/${id}`);
      setHistory((prev) => [data, ...prev]);
      setSelected(data);
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Regeneration failed.');
    } finally {
      setRegeneratingId('');
    }
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <header className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-[var(--border)] bg-white p-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--accent)]">TestGenie Workspace</p>
          <h1 className="mt-1 text-2xl font-extrabold">Welcome, {user?.name}</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm font-semibold"
            onClick={loadHistory}
            disabled={loadingHistory}
          >
            <Sparkles size={16} className={loadingHistory ? 'animate-pulse' : ''} />
            Refresh
          </button>
          <button
            className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
            onClick={logout}
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <section className="mb-6 grid gap-4 lg:grid-cols-[2fr_1fr]">
        <form onSubmit={generate} className="glass-panel rounded-2xl border border-[var(--border)] p-4 sm:p-6">
          <label className="mb-2 block text-sm font-semibold">Requirement / Feature Description</label>
          <textarea
            rows={6}
            value={requirement}
            onChange={(e) => setRequirement(e.target.value)}
            className="w-full rounded-xl border border-[var(--border)] bg-white p-3 text-sm outline-none focus:border-[var(--accent)]"
            placeholder="Example: Build user onboarding with email OTP, retry limits, and session timeout..."
          />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={includeUnitTests}
                onChange={(e) => setIncludeUnitTests(e.target.checked)}
                className="h-4 w-4 rounded border-[var(--border)]"
              />
              Include AI unit test scenarios
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-bold text-white hover:brightness-110 disabled:opacity-70"
            >
              {submitting ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
              {submitting ? 'Generating...' : 'Generate Test Cases'}
            </button>
          </div>

          <p className="mt-3 text-xs text-[var(--subtle)]">
            Validation: Minimum 20 characters. Avoid confidential production data in prompts.
          </p>
        </form>

        <HistoryPanel
          items={history}
          activeId={selectedRecord?._id}
          onSelect={setSelected}
          onRegenerate={regenerate}
          regeneratingId={regeneratingId}
        />
      </section>

      {error ? <p className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-[var(--danger)]">{error}</p> : null}

      {selectedRecord ? (
        <section className="space-y-4 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-white p-4">
            <div>
              <p className="text-xs uppercase tracking-wide text-[var(--subtle)]">Generated Suite</p>
              <h2 className="text-lg font-bold">{selectedRecord.requirement}</h2>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm font-semibold"
                onClick={() => downloadCsv(selectedRecord)}
              >
                <Download size={16} /> CSV
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-lg border border-[var(--border)] bg-white px-3 py-2 text-sm font-semibold"
                onClick={() => downloadPdf(selectedRecord)}
              >
                <FileDown size={16} /> PDF
              </button>
              <button
                className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
                onClick={() => regenerate(selectedRecord._id)}
                disabled={regeneratingId === selectedRecord._id}
              >
                {regeneratingId === selectedRecord._id ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                Regenerate
              </button>
            </div>
          </div>

          <TestCaseSection
            title="Functional Test Cases"
            items={selectedRecord.functionalTestCases}
            badge={`${selectedRecord.functionalTestCases?.length || 0} cases`}
          />
          <TestCaseSection
            title="Edge Cases"
            items={selectedRecord.edgeTestCases}
            badge={`${selectedRecord.edgeTestCases?.length || 0} cases`}
          />
          <TestCaseSection
            title="Negative Test Cases"
            items={selectedRecord.negativeTestCases}
            badge={`${selectedRecord.negativeTestCases?.length || 0} cases`}
          />
          <TestCaseSection
            title="Unit Test Scenarios"
            items={selectedRecord.unitTests}
            badge={`${selectedRecord.unitTests?.length || 0} cases`}
          />

          <BugPredictions items={selectedRecord.possibleBugs} />
        </section>
      ) : (
        <div className="rounded-2xl border border-dashed border-[var(--border)] bg-white p-6 text-center text-sm text-[var(--subtle)]">
          {loadingHistory ? 'Loading history...' : 'No generated test cases yet. Submit a requirement above to begin.'}
        </div>
      )}
    </main>
  );
}

export default DashboardPage;
