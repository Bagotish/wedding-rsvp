'use client';

import type { RefObject } from 'react';
import { motion } from 'framer-motion';
import { MotionWeddingImage, WeddingImage } from '../WeddingImage';

interface CalendarLocationSectionProps {
  sectionRef: RefObject<HTMLDivElement | null>;
  onOpenCalendar: () => void;
  onOpenLocation: () => void;
}

export function CalendarLocationSection({
  sectionRef,
  onOpenCalendar,
  onOpenLocation,
}: CalendarLocationSectionProps) {
  return (
    <motion.section
      ref={sectionRef}
      className="relative h-screen w-full flex flex-col items-center justify-center snap-start overflow-x-hidden"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ amount: 0.5 }}
      transition={{ duration: 0.8 }}
    >
      <div className="relative w-full max-w-[450px] aspect-[9/16] flex flex-col items-center justify-center">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1 }}
          className="relative z-10 w-full mt-[-80px]"
        >
          <WeddingImage
            src="/image/63.png"
            alt="Main Invite"
            className="w-full h-auto object-contain scale-80"
            onClick={onOpenCalendar}
          />
        </motion.div>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1 }}
          className="relative z-10 w-full mt-[-70px]"
        >
          <WeddingImage
            src="/image/56.png"
            alt="Main Invite"
            className="w-full h-auto object-contain scale-60"
            onClick={onOpenLocation}
          />
        </motion.div>

        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/42.png"
          className="absolute bottom-[52%] left-[61%] z-20 w-[90px] h-auto"
          onClick={onOpenCalendar}
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/3.png"
          className="absolute bottom-[70%] left-[10%] z-20 w-[100px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/6.png"
          className="absolute bottom-[80%] left-[70%] z-20 w-[100px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/3.png"
          className="absolute bottom-[30%] left-[80%] z-20 w-[70px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/38.png"
          className="absolute bottom-[70%] left-[75%] z-20 w-[100px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/7.png"
          className="absolute bottom-[15%] left-[5%] z-20 w-[90px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/12.png"
          className="absolute bottom-[10%] left-[70%] z-20 w-[130px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/12.png"
          className="absolute bottom-[90%] left-[1%] z-20 w-[50px] h-auto"
        />
      </div>
    </motion.section>
  );
}
