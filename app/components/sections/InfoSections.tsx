'use client';

import type { RefObject } from 'react';
import { motion } from 'framer-motion';
import { MotionWeddingImage, WeddingImage } from '../WeddingImage';

interface HeroSectionProps {
  sectionRef: RefObject<HTMLDivElement | null>;
}

export function HeroSection({ sectionRef }: HeroSectionProps) {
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
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-10">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1 }}
            className="relative z-10 w-full"
          >
            <WeddingImage
              src="/image/8.png"
              alt="Main Invite"
              className="w-full h-auto object-contain scale-90"
            />
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1 }}
          className="relative z-10 w-full mt-[-30px]"
        >
          <WeddingImage
            src="/image/9.png"
            alt="Main Invite"
            className="w-full h-auto object-contain scale-75"
          />
        </motion.div>

        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1 }}
          className="relative z-10 w-full mt-[-30px]"
        >
          <WeddingImage
            src="/image/10.png"
            alt="Main Invite"
            className="w-full h-auto object-contain scale-55"
          />
        </motion.div>

        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/3.png"
          className="absolute bottom-[15%] left-[10%] z-20 w-[100px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/6.png"
          className="absolute bottom-[75%] left-[5%] z-20 w-20 h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/3.png"
          className="absolute bottom-[80%] left-[80%] z-20 w-20 h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/11.png"
          className="absolute bottom-[15%] left-[70%] z-20 w-[80px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/12.png"
          className="absolute bottom-[8%] left-[40%] z-20 w-[80px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/12.png"
          className="absolute bottom-[40%] left-[82%] z-20 w-[60px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/12.png"
          className="absolute bottom-[80%] left-[45%] z-20 w-[70px] h-auto"
        />
      </div>
    </motion.section>
  );
}

export function DoorSection() {
  return (
    <motion.section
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
          className="relative z-10 w-full mt-[-50px] ml-5"
        >
          <WeddingImage
            src="/image/54.png"
            alt="Main Invite"
            className="w-full h-auto object-contain scale-130"
          />
        </motion.div>

        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/3.png"
          className="absolute bottom-[70%] left-[80%] z-20 w-20 h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/6.png"
          className="absolute bottom-[75%] left-[5%] z-20 w-20 h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/4.png"
          className="absolute bottom-[15%] left-[60%] z-20 w-[90px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/7.png"
          className="absolute bottom-[15%] left-[15%] z-20 w-[90px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/16.png"
          className="absolute bottom-[85%] left-[40%] z-20 w-30 h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/3.png"
          className="absolute bottom-[30%] left-[10%] z-20 w-4 h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/6.png"
          className="absolute bottom-[20%] left-[70%] z-20 w-1 h-auto"
        />
      </div>
    </motion.section>
  );
}

interface ImageSelectProps {
  onSelectImage: (src: string) => void;
}

export function SofaSection({ onSelectImage }: ImageSelectProps) {
  return (
    <motion.section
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
          className="relative z-10 w-full mt-[10px]"
        >
          <WeddingImage
            src="/image/35.png"
            alt="Main Invite"
            className="w-full h-auto object-contain scale-110"
          />
          <MotionWeddingImage
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 3 }}
            src="/image/16.png"
            className="absolute bottom-[110%] left-[45%] z-20 w-[100px] h-auto"
          />
          <MotionWeddingImage
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 3 }}
            src="/image/3.png"
            className="absolute bottom-[95%] left-[5%] z-20 w-[100px] h-auto"
          />
          <MotionWeddingImage
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 3 }}
            src="/image/6.png"
            className="absolute bottom-[105%] left-[80%] z-20 w-[100px] h-auto"
          />
          <MotionWeddingImage
            src="/image/48.png"
            className="absolute bottom-[57%] left-[57%] z-20 w-[145px] h-auto"
          />
          <MotionWeddingImage
            src="/image/49.png"
            className="absolute bottom-[63%] left-[23%] z-20 w-[130px] h-auto"
          />
          <MotionWeddingImage
            onClick={() => onSelectImage('/image/85.png')}
            src="/image/85.png"
            className="absolute bottom-[75%] left-[63%] z-20 w-[90px] h-auto drop-shadow-lg"
            style={{ originX: 0.5, originY: 0 }}
            animate={{ rotate: [-3, 3] }}
            transition={{
              duration: 2.2,
              repeat: Infinity,
              repeatType: 'mirror',
              ease: 'easeInOut',
            }}
          />
          <MotionWeddingImage
            onClick={() => onSelectImage('/image/87.png')}
            src="/image/87.png"
            className="absolute bottom-[80%] left-[27%] z-20 w-[90px] h-auto cursor-pointer touch-manipulation drop-shadow-lg"
            style={{ originX: 0.5, originY: 0 }}
            animate={{ rotate: [-3, 3] }}
            transition={{
              delay: 1,
              duration: 2.2,
              repeat: Infinity,
              repeatType: 'mirror',
              ease: 'easeInOut',
            }}
          />
          <MotionWeddingImage
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 3 }}
            src="/image/64.png"
            className="absolute bottom-[90%] left-[2%] z-20 w-[20px] h-auto"
          />
          <MotionWeddingImage
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 3 }}
            src="/image/64.png"
            className="absolute bottom-[105%] left-[85%] z-20 w-[20px] h-auto"
          />
          <MotionWeddingImage
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 3 }}
            src="/image/65.png"
            className="absolute bottom-[105%] left-[10%] z-20 w-[40px] h-auto"
          />
          <MotionWeddingImage
            animate={{ scale: [1, 1.2, 1] }}
            transition={{ repeat: Infinity, duration: 3 }}
            src="/image/65.png"
            className="absolute bottom-[105%] left-[75%] z-20 w-[40px] h-auto"
          />
        </motion.div>
      </div>
    </motion.section>
  );
}

export function ParentsSection({ onSelectImage }: ImageSelectProps) {
  return (
    <motion.section
      className="relative h-screen w-full flex flex-col items-center justify-center snap-start overflow-x-hidden"
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ amount: 0.5 }}
      transition={{ duration: 0.8 }}
    >
      <div className="relative w-full max-w-[450px] aspect-[9/16] flex flex-col items-center justify-center">
        <MotionWeddingImage
          onClick={() => onSelectImage('/image/95.png')}
          src="/image/95.png"
          className="absolute top-[16%] left-[55%] z-20 w-[95px] h-auto drop-shadow-lg"
          style={{ originX: 0.5, originY: 0 }}
          animate={{ rotate: [-3, 3] }}
          transition={{
            delay: 1.1,
            duration: 2.2,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
        />
        <MotionWeddingImage
          onClick={() => onSelectImage('/image/94.png')}
          src="/image/94.png"
          className="absolute top-[16%] left-[25%] z-20 w-[95px] h-auto drop-shadow-lg"
          style={{ originX: 0.5, originY: 0 }}
          animate={{ rotate: [-3, 3] }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
            delay: 1,
          }}
        />
        <MotionWeddingImage
          onClick={() => onSelectImage('/image/97.png')}
          src="/image/97.png"
          className="absolute top-[55%] left-[55%] z-20 w-[95px] h-auto drop-shadow-lg"
          style={{ originX: 0.5, originY: 0 }}
          animate={{ rotate: [-3, 3] }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
            delay: 0.5,
          }}
        />
        <MotionWeddingImage
          onClick={() => onSelectImage('/image/96.png')}
          src="/image/96.png"
          className="absolute top-[55%] left-[25%] z-20 w-[95px] h-auto drop-shadow-lg"
          style={{ originX: 0.5, originY: 0 }}
          animate={{ rotate: [-3, 3] }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
            delay: 0.6,
          }}
        />
        <MotionWeddingImage
          src="/image/78.png"
          className="absolute top-[10%] left-[28%] z-20 w-[180px] h-auto"
        />
        <MotionWeddingImage
          src="/image/79.png"
          className="absolute top-[50%] left-[38%] z-20 w-[120px] h-auto"
        />
        <MotionWeddingImage
          src="/image/76.png"
          className="absolute top-[38%] left-[26%] z-20 w-[80px] h-auto"
        />
        <MotionWeddingImage
          src="/image/77.png"
          className="absolute top-[38%] left-[58%] z-20 w-[90px] h-auto"
        />
        <MotionWeddingImage
          src="/image/74.png"
          className="absolute top-[78%] left-[23%] z-20 w-[100px] h-auto"
        />
        <MotionWeddingImage
          src="/image/75.png"
          className="absolute top-[78%] left-[58%] z-20 w-[90px] h-auto"
        />
        <MotionWeddingImage
          src="/image/86.png"
          className="absolute top-[46%] left-[45%] z-20 w-[70px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/64.png"
          className="absolute bottom-[50%] left-[10%] z-20 w-[20px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/64.png"
          className="absolute bottom-[70%] left-[90%] z-20 w-[20px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/65.png"
          className="absolute bottom-[60%] left-[80%] z-20 w-[50px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/65.png"
          className="absolute bottom-[50%] left-[1%] z-20 w-[40px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/2.png"
          className="absolute top-[10%] left-[-15%] rotate-[-15deg] w-50 h-auto z-[-10]"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/4.png"
          className="absolute top-[10%] right-[-5%] w-40 h-auto z-[-10]"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/5.png"
          className="absolute bottom-[10%] right-[-10%] z-[-10] rotate-[10deg] w-40 h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/7.png"
          className="absolute top-[70%] left-[-5%] w-40 h-auto rotate-[-15deg] z-[-10]"
        />
      </div>
    </motion.section>
  );
}

interface RegardsSectionProps {
  sectionRef: RefObject<HTMLDivElement | null>;
  onSelectImage: (src: string) => void;
}

export function RegardsSection({ sectionRef, onSelectImage }: RegardsSectionProps) {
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
        <MotionWeddingImage
          src="/image/19.png"
          className="absolute bottom-[73%] left-[1%] w-[230px] h-auto z-20 -scale-x-100"
        />
        <MotionWeddingImage
          onClick={() => onSelectImage('/image/92.png')}
          src="/image/92.png"
          className="absolute bottom-[40%] left-[73%] z-20 w-[90px] h-auto drop-shadow"
          style={{ originX: 0.5, originY: 0 }}
          animate={{ rotate: [-3, 3] }}
          transition={{
            delay: 1,
            duration: 2.2,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
        />
        <MotionWeddingImage
          onClick={() => onSelectImage('/image/91.png')}
          src="/image/91.png"
          className="absolute bottom-[45%] left-[45%] z-20 w-[90px] h-auto drop-shadow"
          style={{ originX: 0.5, originY: 0 }}
          animate={{ rotate: [-3, 3] }}
          transition={{
            delay: 0.5,
            duration: 2.2,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
        />
        <MotionWeddingImage
          onClick={() => onSelectImage('/image/88.png')}
          src="/image/88.png"
          className="absolute bottom-[69%] left-[7%] z-20 w-[130px] h-auto drop-shadow"
          style={{ originX: 0.5, originY: 0 }}
          animate={{ rotate: [-3, 3] }}
          transition={{
            delay: 1,
            duration: 2.2,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
        />
        <MotionWeddingImage
          onClick={() => onSelectImage('/image/89.png')}
          src="/image/89.png"
          className="absolute bottom-[50%] left-[7%] z-20 w-[130px] h-auto drop-shadow"
          style={{ originX: 0.5, originY: 0 }}
          animate={{ rotate: [-3, 3] }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
        />
        <MotionWeddingImage
          onClick={() => onSelectImage('/image/90.png')}
          src="/image/90.png"
          className="absolute bottom-[65%] left-[45%] z-20 w-[180px] h-auto drop-shadow"
          style={{ originX: 0.5, originY: 0 }}
          animate={{ rotate: [-3, 3] }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
        />
        <MotionWeddingImage
          src="/image/29.png"
          className="absolute bottom-[27%] left-[40%] z-20 w-[200px] h-auto"
        />
        <MotionWeddingImage
          src="/image/45.png"
          className="absolute bottom-[17%] left-[45%] z-20 w-[180px] h-auto"
        />
        <MotionWeddingImage
          onClick={() => onSelectImage('/image/82.png')}
          src="/image/82.png"
          className="absolute bottom-[15%] left-[3%] z-20 w-[130px] h-auto drop-shadow"
          style={{ originX: 0.5, originY: 0 }}
          animate={{ rotate: [-3, 3] }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            repeatType: 'mirror',
            ease: 'easeInOut',
          }}
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/3.png"
          className="absolute bottom-[28%] left-[85%] z-20 w-[80px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/6.png"
          className="absolute bottom-[15%] left-[32%] z-20 w-[80px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/3.png"
          className="absolute bottom-[85%] left-[40%] z-20 w-[70px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/12.png"
          className="absolute bottom-[41%] left-[1%] z-20 w-[60px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/12.png"
          className="absolute bottom-[57%] left-[80%] z-20 w-[60px] h-auto"
        />
        <MotionWeddingImage
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 3 }}
          src="/image/11.png"
          className="absolute bottom-[88%] left-[80%] z-20 w-[70px] h-auto"
        />
        <div className="absolute -bottom-[1%] left-0 right-0 flex flex-col items-center">
          <div className="flex flex-col items-center pt-12 pb-8">
            <div className="flex items-center gap-4">
              <div className="h-[1px] w-8 bg-[#A39584]/20" />
              <span className="text-[7px] text-[#A39584]/50 uppercase tracking-[0.5em]">
                8.8.2026 © AIMI NAJWA & ZULHILMI
              </span>
              <div className="h-[1px] w-8 bg-[#A39584]/20" />
            </div>
            <span className="text-[5px] text-[#A39584]/30 uppercase tracking-[0.3em] mt-2">
              Handcrafted with love by Aimi Najwa & Zulhilmi
            </span>
          </div>
        </div>
      </div>
    </motion.section>
  );
}
