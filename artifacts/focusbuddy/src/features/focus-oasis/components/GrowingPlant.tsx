import React from 'react';
import { motion } from 'framer-motion';

interface GrowingPlantProps {
  progress: number;
  isRunning: boolean;
}

export function GrowingPlant({ progress, isRunning }: GrowingPlantProps) {
  const p = Math.max(0, Math.min(100, progress));

  const swayVariants = {
    sway: {
      rotate: [-1.5, 1.5, -1.5],
      transition: { repeat: Infinity, duration: 5, ease: 'easeInOut' as const },
    },
    still: { rotate: 0 },
  };

  if (p < 5) {
    return (
      <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
        <ellipse cx="60" cy="108" rx="28" ry="5" fill="#D6E0D1" opacity="0.5" />
        <motion.g
          style={{ originX: '60px', originY: '108px' }}
          animate={isRunning ? 'sway' : 'still'}
          variants={swayVariants}
        >
          <rect x="58" y="84" width="4" height="24" rx="2" fill="#8C7A6B" />
          <motion.path
            d="M60 84 Q52 72 56 64 Q60 72 60 84"
            fill="#A8B5A2"
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            style={{ originY: '84px' }}
            transition={{ duration: 0.6 }}
          />
        </motion.g>
      </svg>
    );
  }

  if (p < 30) {
    const leafScale = (p - 5) / 25;
    return (
      <svg width="120" height="140" viewBox="0 0 120 140" fill="none">
        <ellipse cx="60" cy="132" rx="32" ry="5" fill="#D6E0D1" opacity="0.5" />
        <motion.g
          style={{ originX: '60px', originY: '132px' }}
          animate={isRunning ? 'sway' : 'still'}
          variants={swayVariants}
        >
          <rect x="58" y="96" width="4" height="36" rx="2" fill="#8C7A6B" />
          <motion.path
            d="M60 96 Q40 80 44 62 Q56 76 60 96"
            fill="#A8B5A2"
            initial={{ scale: 0 }}
            animate={{ scale: leafScale }}
            style={{ originX: '52px', originY: '80px' }}
          />
          <motion.path
            d="M60 88 Q80 72 76 54 Q64 68 60 88"
            fill="#C5D1BE"
            initial={{ scale: 0 }}
            animate={{ scale: leafScale * 0.85 }}
            style={{ originX: '68px', originY: '72px' }}
          />
          <motion.path
            d="M60 104 Q48 92 50 80 Q58 90 60 104"
            fill="#94A78D"
            initial={{ scale: 0 }}
            animate={{ scale: leafScale * 0.7 }}
            style={{ originX: '55px', originY: '92px' }}
          />
        </motion.g>
      </svg>
    );
  }

  if (p < 65) {
    const branchScale = Math.min(1, (p - 30) / 35);
    return (
      <svg width="160" height="160" viewBox="0 0 160 160" fill="none">
        <ellipse cx="80" cy="152" rx="40" ry="6" fill="#D6E0D1" opacity="0.5" />
        <motion.g
          style={{ originX: '80px', originY: '152px' }}
          animate={isRunning ? 'sway' : 'still'}
          variants={swayVariants}
        >
          <rect x="76" y="96" width="8" height="56" rx="3" fill="#8C7A6B" />
          <rect x="74" y="112" width="12" height="6" rx="3" fill="#6B5D52" />
          <motion.path
            d="M76 110 Q52 96 48 78 Q64 88 76 110"
            fill="none" stroke="#8C7A6B" strokeWidth="4" strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: branchScale }}
            transition={{ duration: 0.6 }}
          />
          <motion.path
            d="M84 104 Q108 90 112 72 Q96 82 84 104"
            fill="none" stroke="#8C7A6B" strokeWidth="4" strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: branchScale * 0.9 }}
            transition={{ duration: 0.6, delay: 0.1 }}
          />
          <motion.ellipse cx="45" cy="72" rx="22" ry="18" fill="#A8B5A2"
            initial={{ scale: 0 }} animate={{ scale: branchScale }}
            style={{ originX: '45px', originY: '72px' }} />
          <motion.ellipse cx="113" cy="68" rx="19" ry="16" fill="#C5D1BE"
            initial={{ scale: 0 }} animate={{ scale: branchScale * 0.9 }}
            style={{ originX: '113px', originY: '68px' }} />
          <motion.ellipse cx="80" cy="88" rx="24" ry="20" fill="#94A78D"
            initial={{ scale: 0 }} animate={{ scale: branchScale }}
            style={{ originX: '80px', originY: '88px' }} />
        </motion.g>
      </svg>
    );
  }

  const bloomScale = Math.min(1, (p - 65) / 35);
  return (
    <svg width="200" height="180" viewBox="0 0 200 180" fill="none">
      <ellipse cx="100" cy="172" rx="52" ry="7" fill="#D6E0D1" opacity="0.5" />
      <motion.g
        style={{ originX: '100px', originY: '172px' }}
        animate={isRunning ? 'sway' : 'still'}
        variants={{ sway: { rotate: [-1, 1, -1], transition: { repeat: Infinity, duration: 6, ease: 'easeInOut' as const } }, still: { rotate: 0 } }}
      >
        <rect x="93" y="108" width="14" height="64" rx="5" fill="#6B5D52" />
        <path d="M96 130 Q70 116 62 96 Q82 108 96 130" fill="none" stroke="#8C7A6B" strokeWidth="5" strokeLinecap="round" />
        <path d="M104 122 Q130 108 138 88 Q118 100 104 122" fill="none" stroke="#8C7A6B" strokeWidth="5" strokeLinecap="round" />
        <path d="M98 140 Q78 132 72 116 Q90 124 98 140" fill="none" stroke="#8C7A6B" strokeWidth="4" strokeLinecap="round" />
        <path d="M102 136 Q122 128 128 112 Q110 120 102 136" fill="none" stroke="#8C7A6B" strokeWidth="4" strokeLinecap="round" />
        <motion.ellipse cx="58" cy="90" rx="28" ry="22" fill="#94A78D"
          initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ originX: '58px', originY: '90px' }} />
        <motion.ellipse cx="140" cy="82" rx="26" ry="21" fill="#C5D1BE"
          initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ originX: '140px', originY: '82px' }} />
        <motion.ellipse cx="100" cy="72" rx="32" ry="26" fill="#A8B5A2"
          initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ originX: '100px', originY: '72px' }} />
        <motion.ellipse cx="78" cy="60" rx="22" ry="18" fill="#C5D1BE"
          initial={{ scale: 0 }} animate={{ scale: bloomScale }}
          style={{ originX: '78px', originY: '60px' }}
          transition={{ delay: 0.1 }} />
        <motion.ellipse cx="124" cy="56" rx="20" ry="17" fill="#A8B5A2"
          initial={{ scale: 0 }} animate={{ scale: bloomScale }}
          style={{ originX: '124px', originY: '56px' }}
          transition={{ delay: 0.2 }} />
        <motion.ellipse cx="100" cy="50" rx="18" ry="15" fill="#E8EDE5"
          initial={{ scale: 0 }} animate={{ scale: bloomScale }}
          style={{ originX: '100px', originY: '50px' }}
          transition={{ delay: 0.3 }} />
        {p >= 95 && Array.from({ length: 6 }).map((_, i) => (
          <motion.circle
            key={i}
            cx={70 + i * 14}
            cy={52 - (i % 2) * 8}
            r="3"
            fill="#D4A373"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 1.2, 1], opacity: 1 }}
            transition={{ delay: 0.4 + i * 0.08 }}
          />
        ))}
      </motion.g>
    </svg>
  );
}
