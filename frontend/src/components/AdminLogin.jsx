import { useState } from 'react';
import { LockKeyhole, LogIn } from 'lucide-react';

import { loginAdmin } from '../utils/api';

export default function AdminLogin({ onLogin }) {
  const [adminId, setAdminId] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setIsSubmitting(true);

    try {
      await loginAdmin({ adminId, password });
      onLogin();
    } catch (err) {
      setError(err.message || 'Login failed. Please check your admin details.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-screen min-h-screen bg-obsidian text-white relative overflow-hidden flex items-center justify-center px-6">
      <div className="noise-overlay" />
      <div
        className="absolute inset-x-0 top-0 h-72 pointer-events-none"
        style={{ background: 'linear-gradient(180deg, rgba(212,175,55,0.12), transparent)' }}
      />

      <main className="relative z-10 w-full max-w-md">
        <div className="mb-10 text-center">
          <div className="mx-auto mb-6 flex h-14 w-14 items-center justify-center border border-gold-500/30 bg-gold-500/10 text-gold-500">
            <LockKeyhole size={24} strokeWidth={1.6} />
          </div>
          <p className="font-mono text-gold-500 text-xs tracking-[0.3em] uppercase mb-4">Admin Access</p>
          <h1 className="font-display text-5xl text-white/90 font-light italic leading-tight">
            KaratPlus
            <br />
            <span className="gold-shimmer">Secure Login</span>
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="border border-white/10 bg-charcoal/80 backdrop-blur-xl p-7">
          <label className="block mb-5">
            <span className="block font-mono text-white/35 text-xs tracking-[0.18em] uppercase mb-2">Admin ID</span>
            <input
              value={adminId}
              onChange={(event) => setAdminId(event.target.value)}
              className="w-full bg-obsidian border border-white/10 px-4 py-3 text-white/80 font-body outline-none focus:border-gold-500/60"
              autoComplete="username"
              required
            />
          </label>

          <label className="block mb-6">
            <span className="block font-mono text-white/35 text-xs tracking-[0.18em] uppercase mb-2">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full bg-obsidian border border-white/10 px-4 py-3 text-white/80 font-body outline-none focus:border-gold-500/60"
              autoComplete="current-password"
              required
            />
          </label>

          {error && (
            <div className="border border-red-500/20 bg-red-500/5 px-4 py-3 mb-5">
              <p className="font-body text-red-200/80 text-sm">{error}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-3 py-3 bg-gold-500 text-obsidian text-xs tracking-[0.2em] uppercase font-body font-medium hover:bg-gold-300 transition-all duration-300 disabled:opacity-50"
          >
            <LogIn size={16} strokeWidth={1.8} />
            {isSubmitting ? 'Checking...' : 'Enter Website'}
          </button>
        </form>
      </main>
    </div>
  );
}
