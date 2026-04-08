import { useState } from 'react';
import { ShieldCheck, Sparkles } from 'lucide-react';

import { useAuth } from '../context/AuthContext';

const initialForm = {
  name: '',
  email: '',
  password: '',
};

function AuthPage() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const { login, signup, authLoading } = useAuth();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.email || !form.password || (mode === 'signup' && !form.name)) {
      setError('Please fill all required fields.');
      return;
    }

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }

    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await signup(form);
      }
    } catch (apiError) {
      setError(apiError.response?.data?.message || 'Authentication failed. Please try again.');
    }
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="fade-up rounded-3xl border border-[var(--border)] bg-[linear-gradient(170deg,var(--hero-a),white_45%,var(--hero-b))] p-8">
          <div className="inline-flex rounded-full bg-white p-3 shadow-sm">
            <Sparkles className="text-[var(--accent)]" />
          </div>
          <h1 className="mt-6 text-3xl font-extrabold leading-tight sm:text-5xl">
            TestGenie
            <span className="block text-[var(--accent)]">AI Test Case Generator</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-6 text-[var(--subtle)] sm:text-base">
            Generate functional, edge, and negative test cases with bug prediction insights and export-ready reports.
          </p>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white px-4 py-2 text-sm font-semibold">
            <ShieldCheck size={16} className="text-[var(--accent)]" />
            Interview-ready QA automation workflow
          </div>
        </div>

        <div className="glass-panel fade-up rounded-3xl border border-[var(--border)] p-8">
          <div className="mb-5 flex rounded-xl bg-slate-100 p-1">
            <button
              onClick={() => setMode('login')}
              className={`w-1/2 rounded-lg px-3 py-2 text-sm font-semibold ${
                mode === 'login' ? 'bg-white text-[var(--text)] shadow-sm' : 'text-[var(--subtle)]'
              }`}
            >
              Login
            </button>
            <button
              onClick={() => setMode('signup')}
              className={`w-1/2 rounded-lg px-3 py-2 text-sm font-semibold ${
                mode === 'signup' ? 'bg-white text-[var(--text)] shadow-sm' : 'text-[var(--subtle)]'
              }`}
            >
              Signup
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' ? (
              <div>
                <label className="mb-1 block text-sm font-semibold">Full Name</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-2 outline-none focus:border-[var(--accent)]"
                  placeholder="Alex QA"
                />
              </div>
            ) : null}

            <div>
              <label className="mb-1 block text-sm font-semibold">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-2 outline-none focus:border-[var(--accent)]"
                placeholder="you@company.com"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-semibold">Password</label>
              <input
                type="password"
                value={form.password}
                onChange={(e) => setForm((prev) => ({ ...prev, password: e.target.value }))}
                className="w-full rounded-xl border border-[var(--border)] bg-white px-4 py-2 outline-none focus:border-[var(--accent)]"
                placeholder="Minimum 8 characters"
              />
            </div>

            {error ? <p className="text-sm font-medium text-[var(--danger)]">{error}</p> : null}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full rounded-xl bg-[var(--accent)] px-4 py-3 text-sm font-bold text-white hover:brightness-110 disabled:opacity-70"
            >
              {authLoading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}

export default AuthPage;
