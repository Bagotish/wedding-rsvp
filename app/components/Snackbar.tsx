'use client';

import { AnimatePresence, motion } from 'framer-motion';

interface SnackbarProps {
  message: string;
  type: 'success' | 'error';
  isVisible: boolean;
}

export function Snackbar({ message, type, isVisible }: SnackbarProps) {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.9 }}
          className="fixed top-10 left-0 right-0 z-[100] flex justify-center px-6 pointer-events-none"
        >
          <div
            className={`px-8 py-4 rounded-2xl shadow-2xl flex items-center justify-center gap-3 backdrop-blur-md ${
              type === 'success' ? 'bg-[#4A443F] text-white' : 'bg-red-900/90 text-white'
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full animate-pulse ${
                type === 'success' ? 'bg-green-400' : 'bg-red-400'
              }`}
            />
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-center">
              {message}
            </span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
