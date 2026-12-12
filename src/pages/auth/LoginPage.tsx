import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/StoreContext';
import { OasisLogo } from '../../components/ui/BotanicalPattern';
import { Modal, FormField } from '../../components/ui';

export function LoginPage({ mode = 'admin' }: { mode?: 'courtyard' | 'admin' }) {
  const { state, dispatch, showToast } = useStore();
  const navigate = useNavigate();

  const [email, setEmail] = useState(
    state.session.rememberMe ? state.session.manager.email : ''
  );
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [rememberMe, setRememberMe] = useState(state.session.rememberMe);
  const [errors, setErrors] = useState<{ email?: string; password?: string; form?: string }>({});
  const [nowTs, setNowTs] = useState(Date.now());

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotErr, setForgotErr] = useState('');

  useEffect(() => {
    if (state.session.isAuthenticated) {
      navigate('/manager/dashboard', { replace: true });
    }
  }, [state.session.isAuthenticated, navigate]);

  useEffect(() => {
    const timer = setInterval(() => setNowTs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const lockedUntil = state.session.lockedUntil;
  const remainingMs = lockedUntil ? Math.max(0, lockedUntil - nowTs) : 0;
  const isLocked = remainingMs > 0;

  useEffect(() => {
    if (lockedUntil && remainingMs === 0) {
      dispatch({ type: 'CLEAR_LOCKOUT' });
    }
  }, [lockedUntil, remainingMs, dispatch]);

  const formatCountdown = (ms: number) => {
    const totalSec = Math.ceil(ms / 1000);
    const min = Math.floor(totalSec / 60);
    const sec = totalSec % 60;
    return `${min}:${String(sec).padStart(2, '0')}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) return;

    const nextErr: { email?: string; password?: string; form?: string } = {};
    if (!email.trim()) nextErr.email = 'Email is required.';
    if (!password) nextErr.password = 'Password is required.';

    if (Object.keys(nextErr).length > 0) {
      setErrors(nextErr);
      return;
    }

    const validEmail = email.trim().toLowerCase() === state.session.manager.email.toLowerCase();
    const validPass = password === state.session.manager.password;

    if (!validEmail || !validPass) {
      dispatch({
        type: 'LOGIN_FAILURE',
        payload: { email: email.trim(), reason: 'Incorrect email or password' },
      });
      setErrors({ form: 'Incorrect email or password' });
      return;
    }

    setErrors({});
    dispatch({
      type: 'LOGIN_SUCCESS',
      payload: { rememberMe, pov: 'manager' },
    });
    showToast(`Welcome back, ${state.session.manager.name}.`);
    navigate('/manager/dashboard');
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim() || !forgotEmail.includes('@')) {
      setForgotErr('Please enter a valid email address.');
      return;
    }
    setForgotErr('');
    setForgotSent(true);
  };

  return (
    <div className="h-screen w-screen overflow-hidden grid grid-cols-1 lg:grid-cols-2 bg-[#F7F5F0]">
      {/* Left 50%: Full-Bleed Architectural Botanical Frame */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45 }}
        className="hidden lg:flex relative h-full w-full overflow-hidden bg-[#182A1F] border-r border-[#E2DDD2]"
      >
        <img
          src="https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=1200&q=85"
          alt="Oasis House Botanical Sanctuary"
          className="absolute inset-0 w-full h-full object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#182A1F]/90 via-[#182A1F]/30 to-transparent" />

        <div className="relative z-10 flex flex-col justify-between p-10 xl:p-14 w-full text-[#F7F5F0]">
          <OasisLogo dark />
          <div className="max-w-lg space-y-2.5">
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#BFD9DE]">
              {mode === 'admin' ? 'Executive Sanctuary' : 'Urban Botanical Retreat'}
            </span>
            <h2 className="font-serif text-4xl xl:text-5xl font-medium leading-[1.06]">
              Sunlit botanical elixirs, poured with quiet intention.
            </h2>
          </div>
        </div>
      </motion.div>

      {/* Right 50%: Crisp Architectural Manager Form */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="h-full w-full flex flex-col justify-between bg-[#F7F5F0] px-6 sm:px-14 xl:px-24 py-6 overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[#E2DDD2] pb-4">
          <div className="lg:hidden">
            <OasisLogo />
          </div>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#6C6A63]">
            Manager Portal · Restricted
          </span>
        </div>

        <div className="w-full max-w-md mx-auto">
          <h1 className="font-serif text-4xl font-medium text-[#1A1D1A]">Steward Console</h1>
          <p className="text-sm text-[#6C6A63] mt-1.5">
            Sign in with your Oasis House Manager credentials.
          </p>

          {isLocked && (
            <div className="mt-4 p-3.5 border border-[#B3382A] bg-[#B3382A]/5 flex items-center gap-3 text-[#B3382A] text-xs font-medium">
              <Lock className="w-4 h-4 shrink-0" strokeWidth={1.5} />
              <span>
                Too many failed attempts. Portal locked for{' '}
                <strong className="font-semibold">{formatCountdown(remainingMs)}</strong>.
              </span>
            </div>
          )}

          {errors.form && !isLocked && (
            <div className="mt-4 p-3 border border-[#B3382A] bg-[#B3382A]/5 text-[#B3382A] text-xs font-medium">
              {errors.form} ({state.session.failedAttempts}/{state.settings.maxLoginAttempts || 3} attempts)
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <FormField label="Manager Email" error={errors.email} required>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="manager@oasishouse.com"
                className="oasis-input"
                disabled={isLocked}
                autoComplete="email"
              />
            </FormField>

            <FormField label="Password" error={errors.password} required>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="oasis-input pr-11"
                  disabled={isLocked}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6C6A63] p-1"
                >
                  {showPw ? (
                    <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                  ) : (
                    <Eye className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </button>
              </div>
            </FormField>

            <div className="flex items-center justify-between text-xs pt-0.5">
              <label className="inline-flex items-center gap-2 cursor-pointer text-[#1A1D1A]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 accent-[#24472D]"
                />
                Remember me
              </label>
              <button
                type="button"
                onClick={() => {
                  setForgotEmail(email);
                  setForgotSent(false);
                  setForgotErr('');
                  setForgotOpen(true);
                }}
                className="text-[#24472D] font-medium hover:underline"
              >
                Forgot password?
              </button>
            </div>

            <button
              type="submit"
              disabled={isLocked}
              className="oasis-btn-primary w-full justify-center"
            >
              Log In
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </form>
        </div>

        <footer className="border-t border-[#E2DDD2] pt-3 text-center text-[11px] uppercase tracking-[0.16em] text-[#6C6A63]">
          © 2026 Oasis House Beverage
        </footer>
      </motion.div>

      <Modal
        open={forgotOpen}
        onClose={() => setForgotOpen(false)}
        title="Restore Sanctuary Access"
        subtitle="Enter your Manager email to receive a reset link."
        maxWidth="max-w-md"
      >
        {forgotSent ? (
          <div className="space-y-4">
            <div className="p-4 border border-[#3E7D4A]/40 bg-[#3E7D4A]/10 text-sm text-[#24472D]">
              Password recovery instructions have been dispatched to{' '}
              <strong>{forgotEmail}</strong>. Check your inbox within 5 minutes.
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="oasis-btn-primary"
              >
                Return to Login
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleForgotSubmit} className="space-y-4">
            <FormField label="Manager Email" error={forgotErr} required>
              <input
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                placeholder="manager@oasishouse.com"
                className="oasis-input"
              />
            </FormField>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setForgotOpen(false)}
                className="oasis-btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="oasis-btn-primary">
                Send Reset Link
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
