import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useStore } from '../../store/StoreContext';

export function ToastContainer() {
  const { toasts, dismissToast } = useStore();

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      <AnimatePresence>
        {toasts.map((t) => {
          const icon =
            t.variant === 'success' ? (
              <CheckCircle2 className="w-5 h-5 text-[#3E7D4A]" strokeWidth={1.5} />
            ) : t.variant === 'error' ? (
              <AlertCircle className="w-5 h-5 text-[#B3382A]" strokeWidth={1.5} />
            ) : t.variant === 'warning' ? (
              <AlertTriangle className="w-5 h-5 text-[#D9902F]" strokeWidth={1.5} />
            ) : (
              <Info className="w-5 h-5 text-[#2F5D3A]" strokeWidth={1.5} />
            );

          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className="pointer-events-auto flex items-center gap-3 px-4 py-3.5 rounded-[16px] bg-white/95 backdrop-blur-md border border-[#E6DDCB] shadow-oasis-lg"
            >
              {icon}
              <p className="text-sm font-medium text-[#2B2B26] flex-1">{t.text}</p>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="text-[#6F6B60] hover:text-[#2B2B26] p-1"
                aria-label="Dismiss notification"
              >
                <X className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
