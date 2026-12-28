import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plane } from 'lucide-react';

/**
 * Cinematic opening sequence:
 * 1. Full dark night background (#080D1A)
 * 2. Prominent "FLIGHT TRACKER" fades in at exact screen center with subtle cyan glow
 * 3. Smoothly moves upward toward the top header position
 * 4. Fades out smoothly as the main interface appears underneath
 */
export default function IntroSequence({ onComplete }) {
  const [phase, setPhase] = useState('enter'); // 'enter' -> 'rise' -> 'done'

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setPhase('done');
      onComplete();
      return;
    }

    const riseTimer = setTimeout(() => setPhase('rise'), 900);
    const doneTimer = setTimeout(() => {
      setPhase('done');
      onComplete();
    }, 1750);

    return () => {
      clearTimeout(riseTimer);
      clearTimeout(doneTimer);
    };
  }, [onComplete]);

  if (phase === 'done') return null;

  return (
    <AnimatePresence>
      <motion.div
        key="intro-overlay"
        initial={{ opacity: 1 }}
        animate={{ opacity: phase === 'rise' ? 0 : 1 }}
        transition={{ duration: 0.65, delay: phase === 'rise' ? 0.25 : 0, ease: [0.22, 1, 0.36, 1] }}
        onClick={() => {
          setPhase('done');
          onComplete();
        }}
        className="fixed inset-0 z-50 flex cursor-pointer items-center justify-center overflow-hidden bg-[#080D1A] px-4"
        aria-label="Flight Tracker Intro"
      >
        {/* Subtle atmospheric night-sky glow */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{
            opacity: phase === 'rise' ? 0.15 : 0.6,
            scale: phase === 'rise' ? 1.1 : 1,
          }}
          transition={{ duration: 0.9, ease: 'easeOut' }}
          className="pointer-events-none absolute h-[420px] w-[420px] rounded-full bg-[#38BDF8]/12 blur-[110px]"
        />

        {/* Center Title that rises upward toward the top */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92, y: 12 }}
          animate={
            phase === 'rise'
              ? { opacity: 0.1, scale: 0.34, y: '-42vh' }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex flex-col items-center text-center select-none"
        >
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: phase === 'rise' ? 0 : 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#38BDF8]/30 bg-[#111D32]/90 text-[#38BDF8] shadow-[0_0_30px_rgba(56,189,248,0.28)] sm:h-16 sm:w-16"
          >
            <Plane className="h-7 w-7 sm:h-8 sm:w-8" />
          </motion.div>

          <h1
            className="font-display text-4xl font-bold tracking-[0.22em] text-[#F5F7FF] sm:text-6xl md:text-7xl lg:text-8xl"
            style={{
              textShadow: '0 0 38px rgba(56, 189, 248, 0.38), 0 0 12px rgba(56, 189, 248, 0.2)',
            }}
          >
            FLIGHT TRACKER
          </h1>

          <motion.div
            initial={{ scaleX: 0, opacity: 0 }}
            animate={{
              scaleX: phase === 'rise' ? 0 : 1,
              opacity: phase === 'rise' ? 0 : 1,
            }}
            transition={{ duration: 0.55, delay: 0.22, ease: 'easeOut' }}
            className="mt-4 h-[2px] w-40 bg-gradient-to-r from-transparent via-[#38BDF8] to-transparent sm:w-64"
          />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
