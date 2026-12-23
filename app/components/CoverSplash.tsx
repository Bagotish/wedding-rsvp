'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { MotionWeddingImage, WeddingImage } from './WeddingImage';
import { LanguageToggle, useLanguage } from './LanguageProvider';

interface CoverSplashProps {
  isCoverOpen: boolean;
  onEnter: () => Promise<void> | void;
}

export function CoverSplash({ isCoverOpen, onEnter }: CoverSplashProps) {
  const { t } = useLanguage();
  return (
    <AnimatePresence>
      {isCoverOpen && (
        <motion.div
          exit={{ opacity: 0, y: -100 }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] bg-[#FCFAF7] flex flex-col items-center justify-center p-4 overflow-hidden"
        >
          <div className="fixed right-3 top-[max(0.75rem,env(safe-area-inset-top))] z-[110] sm:right-6 sm:top-6 lg:right-8 lg:top-8">
            <LanguageToggle />
          </div>
          <div className="relative flex max-h-[calc(100dvh-1.5rem)] w-full max-w-[450px] aspect-[9/16] flex-col items-center justify-center sm:max-h-[calc(100dvh-3rem)]">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 1 }}
              className="relative z-10 w-full"
            >
              <WeddingImage
                src="/image/1.png"
                alt="Main Invite"
                priority
                className="w-full h-auto object-contain scale-80"
              />
            </motion.div>

            <MotionWeddingImage
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 3 }}
              src="/image/2.png"
              className="absolute top-[10%] left-[-15%] z-20 rotate-[-15deg] w-50 h-auto"
            />

            <MotionWeddingImage
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 3 }}
              src="/image/3.png"
              className="absolute bottom-[50%] left-[-5%] z-20 w-40 h-auto"
            />

            <MotionWeddingImage
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 3 }}
              src="/image/3.png"
              className="absolute top-[30%] right-[-5%] z-0 w-40 h-auto"
            />

            <MotionWeddingImage
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 3 }}
              src="/image/4.png"
              className="absolute top-[10%] right-[-5%] w-40 h-auto z-0"
            />

            <MotionWeddingImage
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 3 }}
              src="/image/5.png"
              className="absolute bottom-[10%] right-[-10%] z-20 rotate-[10deg] w-40 h-auto"
            />

            <MotionWeddingImage
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 3 }}
              src="/image/6.png"
              className="absolute top-[0%] left-[40%] z-0 w-40 h-auto"
            />

            <MotionWeddingImage
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 3 }}
              src="/image/6.png"
              className="absolute top-[70%] left-[30%] z-20 rotate-[-15deg] w-40 h-auto"
            />

            <MotionWeddingImage
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 3 }}
              src="/image/7.png"
              className="absolute top-[70%] left-[-5%] z-20 rotate-[-15deg] w-40 h-auto"
            />

            <div className="absolute bottom-[5%] z-30">
              <button
                className="px-12 py-4 rounded-full bg-[#989F81] text-white font-bold text-[10px] uppercase tracking-[0.3em] shadow-xl hover:bg-[#868d6f] active:scale-95 transition-all"
                onClick={onEnter}
                >
                  {t('enter')}
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
