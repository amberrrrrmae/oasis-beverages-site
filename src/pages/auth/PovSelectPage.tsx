import React from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3, ShoppingBag, ArrowRight, LogOut } from 'lucide-react';
import { motion } from 'framer-motion';
import { useStore } from '../../store/StoreContext';
import { BotanicalPattern, OasisLogo } from '../../components/ui/BotanicalPattern';
import { getInitials } from '../../utils/format';

export function PovSelectPage() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();

  const choose = (pov: 'manager' | 'customer') => {
    dispatch({ type: 'SET_POV', payload: pov });
    navigate(pov === 'manager' ? '/manager/dashboard' : '/store');
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#FAF6EE] relative flex flex-col justify-between">
      <BotanicalPattern className="w-[480px] h-[480px] absolute -top-20 right-0 opacity-[0.06]" />
      <BotanicalPattern className="w-[420px] h-[420px] absolute -bottom-24 -left-16 opacity-[0.06]" />

      <header className="relative z-10 shrink-0 px-6 lg:px-12 pt-4 flex items-center justify-between">
        <OasisLogo />
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white border border-[#E6DDCB] text-xs">
            <span className="w-7 h-7 rounded-full bg-[#2F5D3A] text-[#FAF6EE] flex items-center justify-center font-semibold">
              {getInitials(state.session.manager.name)}
            </span>
            <span className="font-medium text-[#2B2B26]">{state.session.manager.name}</span>
          </div>
          <button
            type="button"
            onClick={() => {
              dispatch({ type: 'LOGOUT' });
              navigate('/');
            }}
            className="oasis-btn-secondary !min-h-[40px] !px-4 text-xs"
          >
            <LogOut className="w-3.5 h-3.5" strokeWidth={1.5} />
            Log Out
          </button>
        </div>
      </header>

      <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-6 flex flex-col items-center justify-center min-h-0">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-4 sm:mb-7"
        >
          <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-semibold uppercase tracking-widest bg-[#E8DCC4]/70 text-[#2F5D3A]">
            Single Session · Dual Perspective
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#2B2B26] mt-1.5">
            Choose your point of view
          </h1>
          <p className="text-xs sm:text-sm text-[#6F6B60] mt-1">
            Step behind the botanical bar as steward, or wander the courtyard as a guest.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 w-full max-w-3xl">
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 }}
            whileHover={{ y: -4 }}
            onClick={() => choose('manager')}
            className="group text-left oasis-arch bg-white border border-[#E6DDCB] shadow-oasis hover:shadow-oasis-lg overflow-hidden transition-all duration-300 flex flex-col"
          >
            <div className="h-28 sm:h-44 w-full overflow-hidden relative bg-[#1F3D2B]">
              <img
                src="https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80"
                alt="Manager POV"
                className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1F3D2B]/80 to-transparent" />
              <div className="absolute bottom-4 left-6 w-11 h-11 rounded-full bg-[#FAF6EE] text-[#2F5D3A] flex items-center justify-center shadow-sm">
                <BarChart3 className="w-5 h-5" strokeWidth={1.5} />
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#2B2B26]">Manager POV</h2>
                <p className="text-sm text-[#6F6B60] mt-1.5 leading-relaxed">
                  Command inventory, 23 beverage categories, purchase orders, fulfilment, OLAP cubes, and 3-year BI intelligence.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#2F5D3A] group-hover:translate-x-1 transition-transform">
                Enter Management Suite
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </div>
            </div>
          </motion.button>

          <motion.button
            type="button"
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.16 }}
            whileHover={{ y: -4 }}
            onClick={() => choose('customer')}
            className="group text-left oasis-arch bg-white border border-[#E6DDCB] shadow-oasis hover:shadow-oasis-lg overflow-hidden transition-all duration-300 flex flex-col"
          >
            <div className="h-28 sm:h-44 w-full overflow-hidden relative bg-[#E8DCC4]">
              <img
                src="https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=800&q=80"
                alt="Customer POV"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2F5D3A]/75 to-transparent" />
              <div className="absolute bottom-4 left-6 w-11 h-11 rounded-full bg-[#FAF6EE] text-[#C8553D] flex items-center justify-center shadow-sm">
                <ShoppingBag className="w-5 h-5" strokeWidth={1.5} />
              </div>
            </div>
            <div className="p-6 flex-1 flex flex-col justify-between">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-[#2B2B26]">Customer POV</h2>
                <p className="text-sm text-[#6F6B60] mt-1.5 leading-relaxed">
                  Browse the sunlit storefront as Maria Santos, test promos, place orders, and watch live stock &amp; status sync.
                </p>
              </div>
              <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#C8553D] group-hover:translate-x-1 transition-transform">
                Enter Courtyard Storefront
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </div>
            </div>
          </motion.button>
        </div>
      </main>

      <footer className="relative z-10 py-3.5 px-6 text-center text-xs text-[#6F6B60]">
        © 2026 Oasis House Beverage · Multi-Organization Product Management System
      </footer>
    </div>
  );
}
