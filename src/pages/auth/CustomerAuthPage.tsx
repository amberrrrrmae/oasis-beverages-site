import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/StoreContext';
import { OasisLogo } from '../../components/ui/BotanicalPattern';
import { FormField } from '../../components/ui';

export function CustomerAuthPage({ mode = 'login' }: { mode?: 'login' | 'signup' }) {
  const { state, dispatch, showToast } = useStore();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (state.session.customerAuth?.isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [state.session.customerAuth?.isAuthenticated, navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (mode === 'signup' && !name.trim()) errs.name = 'Full name is required.';
    if (!email.trim() || !email.includes('@')) errs.email = 'Valid email is required.';
    if (!password || password.length < 6) errs.password = 'Minimum 6 characters required.';

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    if (mode === 'signup') {
      const exists = state.customers.find(
        (c) => c.email.toLowerCase() === email.trim().toLowerCase()
      );
      if (exists) {
        setErrors({ email: 'An account with this email already exists.' });
        return;
      }
      dispatch({
        type: 'CUSTOMER_SIGNUP',
        payload: { name: name.trim(), email: email.trim(), phone: phone.trim() },
      });
      showToast(`Welcome to Oasis House, ${name.trim()}.`);
      navigate('/');
      return;
    }

    const matched = state.customers.find(
      (c) => c.email.toLowerCase() === email.trim().toLowerCase()
    );
    if (!matched) {
      setErrors({ form: 'No guest account found for this email. Please sign up first.' });
      return;
    }
    if (matched.status === 'Blocked') {
      setErrors({ form: 'This guest profile is currently suspended.' });
      return;
    }

    dispatch({ type: 'CUSTOMER_LOGIN', payload: { customerId: matched.id } });
    showToast(`Welcome back, ${matched.name}.`);
    navigate('/');
  };

  return (
    <div className="h-screen w-screen overflow-hidden grid grid-cols-1 lg:grid-cols-2 bg-[#F7F5F0]">
      {/* Left 50%: Full-Bleed Editorial Photo */}
      <motion.div
        key={`hero-${mode}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.45 }}
        className="hidden lg:flex relative h-full w-full overflow-hidden bg-[#182A1F] border-r border-[#E2DDD2]"
      >
        <img
          src={
            mode === 'login'
              ? 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=1200&q=85'
              : 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=1200&q=85'
          }
          alt="Oasis House botanical sanctuary"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#182A1F]/85 via-[#182A1F]/25 to-transparent" />

        <div className="relative z-10 flex flex-col justify-between p-10 xl:p-14 w-full text-[#F7F5F0]">
          <Link to="/">
            <OasisLogo dark />
          </Link>
          <div className="max-w-lg space-y-2.5">
            <span className="text-[11px] uppercase tracking-[0.24em] text-[#E2DDD2]">
              Courtyard Table
            </span>
            <h2 className="font-serif text-4xl xl:text-5xl font-medium leading-[1.06]">
              {mode === 'login'
                ? 'Return to your sunlit morning pour.'
                : 'Begin your botanical ritual with us.'}
            </h2>
          </div>
        </div>
      </motion.div>

      {/* Right 50%: Crisp Architectural Form Surface */}
      <motion.div
        key={`card-${mode}`}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: 'easeOut' }}
        className="h-full w-full flex flex-col justify-between bg-[#F7F5F0] px-6 sm:px-14 xl:px-24 py-6 overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[#E2DDD2] pb-4">
          <div className="lg:hidden">
            <Link to="/">
              <OasisLogo />
            </Link>
          </div>
          <span className="hidden lg:inline text-[11px] uppercase tracking-[0.2em] text-[#6C6A63]">
            {mode === 'login' ? '01 · Guest Sign In' : '02 · Guest Registration'}
          </span>
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] font-medium text-[#1A1D1A] hover:text-[#24472D]"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
            Back to Store
          </Link>
        </div>

        <div className="w-full max-w-md mx-auto">
          <h1 className="font-serif text-4xl font-medium text-[#1A1D1A]">
            {mode === 'login' ? 'Sign In' : 'Create Account'}
          </h1>
          <p className="text-sm text-[#6C6A63] mt-1.5">
            {mode === 'login'
              ? 'Access saved addresses, live order tracking, and courtyard points.'
              : 'Reserve chilled deliveries and earn loyalty points on every bottle.'}
          </p>

          {errors.form && (
            <div className="mt-4 p-3 border border-[#B3382A] bg-[#B3382A]/5 text-[#B3382A] text-xs font-medium">
              {errors.form}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {mode === 'signup' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <FormField label="Full Name" error={errors.name} required>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Maria Santos"
                    className="oasis-input"
                  />
                </FormField>
                <FormField label="Mobile Phone">
                  <input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+63 917 800 0000"
                    className="oasis-input"
                  />
                </FormField>
              </div>
            )}

            <FormField label="Email Address" error={errors.email} required>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.ph"
                className="oasis-input"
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
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6C6A63] p-1"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </FormField>

            <button type="submit" className="oasis-btn-primary w-full justify-center">
              {mode === 'login' ? 'Sign In' : 'Create Account'}
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-[#E2DDD2] text-xs text-[#6C6A63] flex items-center justify-between">
            <span>{mode === 'login' ? 'New to Oasis House?' : 'Already have an account?'}</span>
            <Link
              to={mode === 'login' ? '/signup' : '/login'}
              className="uppercase tracking-[0.14em] font-semibold text-[#1A1D1A] hover:text-[#24472D]"
            >
              {mode === 'login' ? 'Create Account →' : 'Sign In →'}
            </Link>
          </div>
        </div>

        <footer className="border-t border-[#E2DDD2] pt-3 text-center text-[11px] uppercase tracking-[0.16em] text-[#6C6A63]">
          © 2026 Oasis House Beverage
        </footer>
      </motion.div>
    </div>
  );
}
