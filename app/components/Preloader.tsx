'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { WeddingImage } from './WeddingImage';

interface PreloaderProps {
  isPreloading: boolean;
}

export function Preloader({ isPreloading }: PreloaderProps) {
  return (
    <AnimatePresence>
      {isPreloading && (
        <motion.div
          key="preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.8 } }}
          className="fixed inset-0 z-[1000] flex items-center justify-center bg-[#FCFAF7]"
        >
          <motion.div
            className="flex flex-col items-center"
            animate={{
              scale: [1, 1.03, 1],
              opacity: [0.4, 0.9, 0.4],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            <WeddingImage
              src="/image/93.png"
              alt="Aimi & Zulhilmi"
              priority
              className="w-20 h-auto mb-10"
            />

            <div className="flex flex-col items-center">
              <div className="flex items-center gap-4">
                <span className="text-[7px] text-[#A39584] uppercase tracking-[0.5em] font-medium">
                  8.8.2026 © AIMI NAJWA & ZULHILMI
                </span>
              </div>
              <span className="text-[5px] text-[#A39584]/40 uppercase tracking-[0.3em] mt-3">
                Handcrafted with love by Aimi Najwa & Zulhilmi
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
