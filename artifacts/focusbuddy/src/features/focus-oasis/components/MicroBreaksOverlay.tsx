import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence, PanInfo } from 'framer-motion';
import { Dumbbell, Droplets, Eye, Check, X } from 'lucide-react';

interface BreakCard {
  type: 'physical' | 'hydration' | 'eye';
  icon: React.ReactNode;
  title: string;
  suggestion: string;
  color: string;
  bgColor: string;
  duration: string;
}

const PHYSICAL_SUGGESTIONS = [
  '5 slow neck rolls each side',
  '10 shoulder shrugs — breathe in, drop on exhale',
  'Stand up, reach arms overhead, hold 10 seconds',
  '5 gentle squats — mindful and slow',
  'Shake out your hands and wrists for 20 seconds',
];

const HYDRATION_SUGGESTIONS = [
  'Drink a full glass of water — slowly',
  'Make yourself a calming herbal tea',
  'Two big glasses of water — you\'ve earned it',
  'Refill your water bottle right now',
  'Cool water on your face and drink a glass',
];

const EYE_REST_SUGGESTIONS = [
  '20-20-20: look 20 ft away for 20 seconds',
  'Close your eyes and breathe for 30 seconds',
  'Gently cover your eyes with warm palms',
  'Look out a window at the horizon for a minute',
  'Slowly shift gaze far → near × 5 times',
];

function getRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildCards(): BreakCard[] {
  return [
    {
      type: 'physical',
      icon: <Dumbbell size={28} />,
      title: 'Move Your Body',
      suggestion: getRandom(PHYSICAL_SUGGESTIONS),
      color: '#A8B5A2',
      bgColor: '#E8EDE5',
      duration: '60 sec',
    },
    {
      type: 'hydration',
      icon: <Droplets size={28} />,
      title: 'Hydrate',
      suggestion: getRandom(HYDRATION_SUGGESTIONS),
      color: '#8AACCB',
      bgColor: '#E5EEF4',
      duration: '30 sec',
    },
    {
      type: 'eye',
      icon: <Eye size={28} />,
      title: 'Rest Your Eyes',
      suggestion: getRandom(EYE_REST_SUGGESTIONS),
      color: '#C4A882',
      bgColor: '#F4EDE5',
      duration: '20 sec',
    },
  ];
}

interface MicroBreaksOverlayProps {
  onDismiss: () => void;
}

export function MicroBreaksOverlay({ onDismiss }: MicroBreaksOverlayProps) {
  const [cards] = useState<BreakCard[]>(buildCards);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [doneCount, setDoneCount] = useState(0);
  const [exitX, setExitX] = useState(0);
  const [exitY, setExitY] = useState(0);
  const [isExiting, setIsExiting] = useState(false);

  const remaining = cards.length - currentIndex;

  const advance = useCallback((xDir: number) => {
    if (isExiting) return;
    setIsExiting(true);
    setExitX(xDir * 400);
    setExitY(-80);
    if (xDir > 0) setDoneCount(c => c + 1);
    setTimeout(() => {
      setIsExiting(false);
      setExitX(0);
      setExitY(0);
      if (currentIndex + 1 >= cards.length) {
        onDismiss();
      } else {
        setCurrentIndex(i => i + 1);
      }
    }, 350);
  }, [isExiting, currentIndex, cards.length, onDismiss]);

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const threshold = 100;
    if (info.offset.x > threshold) advance(1);
    else if (info.offset.x < -threshold) advance(-1);
  };

  const card = cards[currentIndex];
  if (!card) return null;

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#F8F4ED]/95 backdrop-blur-sm px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-8 text-center"
      >
        <p className="font-serif italic text-2xl text-[#6B5D52]">Session Complete 🌿</p>
        <p className="text-[#8C7A6B] text-sm mt-2">Swipe through your micro-breaks</p>
      </motion.div>

      <div className="relative w-full max-w-[320px] h-[340px] flex items-center justify-center">
        {cards.slice(currentIndex).reverse().map((c, revIdx) => {
          const stackIdx = cards.length - currentIndex - 1 - revIdx;
          const isTop = stackIdx === 0;
          return (
            <motion.div
              key={c.type}
              style={{
                position: 'absolute',
                width: '100%',
                zIndex: isTop ? 10 : stackIdx,
                scale: 1 - stackIdx * 0.04,
                y: stackIdx * 8,
                rotateZ: stackIdx * 1.5,
              }}
              {...(isTop && !isExiting ? {
                drag: 'x',
                dragConstraints: { left: -200, right: 200 },
                onDragEnd: handleDragEnd,
                whileDrag: { rotate: 5 },
              } : {})}
              animate={isTop && isExiting ? { x: exitX, y: exitY, opacity: 0, rotate: exitX > 0 ? 20 : -20 } : {}}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              <div
                className="rounded-[28px] p-8 flex flex-col items-center gap-5 shadow-xl"
                style={{ background: c.bgColor, border: `2px solid ${c.color}30` }}
              >
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center"
                  style={{ background: c.color + '25', color: c.color }}
                >
                  {c.icon}
                </div>
                <div className="text-center">
                  <p className="font-medium text-[#6B5D52] text-lg mb-2">{c.title}</p>
                  <p className="text-[#8C7A6B] text-sm leading-relaxed font-serif italic">"{c.suggestion}"</p>
                </div>
                <div
                  className="px-4 py-1.5 rounded-full text-xs font-medium"
                  style={{ background: c.color + '20', color: c.color }}
                >
                  {c.duration}
                </div>
                {isTop && (
                  <div className="flex gap-3 mt-1">
                    <p className="text-xs text-[#8C7A6B]/60">← skip</p>
                    <p className="text-xs text-[#8C7A6B]/60">done →</p>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="mt-8 flex flex-col items-center gap-4">
        <div className="flex gap-2">
          {cards.map((_, i) => (
            <div
              key={i}
              className="w-2 h-2 rounded-full transition-colors"
              style={{ background: i < currentIndex ? '#A8B5A2' : i === currentIndex ? '#6B5D52' : '#D6E0D1' }}
            />
          ))}
        </div>
        <div className="flex gap-4">
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => advance(-1)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm text-[#8C7A6B] border border-[#D6E0D1]"
          >
            <X size={14} /> Skip
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => advance(1)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium"
            style={{ background: '#A8B5A2', color: '#fff' }}
          >
            <Check size={14} /> Done
          </motion.button>
        </div>
        <button onClick={onDismiss} className="text-xs text-[#8C7A6B]/50 mt-1 hover:text-[#8C7A6B]">
          Skip all breaks
        </button>
      </div>
    </motion.div>
  );
}
