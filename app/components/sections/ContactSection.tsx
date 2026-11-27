'use client';

import type { RefObject } from 'react';
import { motion } from 'framer-motion';
import { MotionWeddingImage, WeddingImage } from '../WeddingImage';

interface ContactSectionProps {
  sectionRef: RefObject<HTMLDivElement | null>;
  onOpenWhatsapp: () => void;
  onOpenCall: () => void;
}

export function ContactSection({
  sectionRef,
  onOpenWhatsapp,
  onOpenCall,
}: ContactSectionProps) {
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
          className="flex justify-center z-10 w-full mt-[-50px] ml-10"
        >
          <WeddingImage
            src="/image/62.png"
            alt="Main Invite"
            className="w-full h-auto object-contain scale-90"
          />
        </motion.div>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1 }}
          className="relative z-10 w-full mt-[-30px]"
        >
          <WeddingImage
            src="/image/21.png"
            className="w-full h-auto object-contain scale-90"
            alt="Main Invite"
          />
        </motion.div>

        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/3.png"
          className="absolute bottom-[65%] left-[70%] z-20 w-[90px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/3.png"
          className="absolute bottom-[80%] left-[80%] z-20 w-[80px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/3.png"
          className="absolute bottom-[35%] left-[10%] z-20 w-[100px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/65.png"
          className="absolute bottom-[70%] left-[10%] z-20 w-[50px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/20.png"
          className="absolute bottom-[40%] left-[80%] z-20 w-[50px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/20.png"
          className="absolute bottom-[80%] left-[10%] z-20 w-[50px] h-auto"
        />
        <MotionWeddingImage
          src="/image/60.png"
          className="absolute bottom-[38%] left-[38%] z-20 w-[40px] h-auto"
          whileTap={{ scale: 0.9 }}
          onClick={onOpenWhatsapp}
        />
        <MotionWeddingImage
          src="/image/61.png"
          className="absolute bottom-[38%] left-[55%] z-20 w-[35px] h-auto"
          whileTap={{ scale: 0.9 }}
          onClick={onOpenCall}
        />
      </div>
    </motion.section>
  );
}
