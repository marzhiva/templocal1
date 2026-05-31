import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFocusTimerStore } from '../store/focusTimerStore';
import { useProfileStore } from '@/features/profile/store/profileStore';
import { useHistoryStore } from '@/features/zen-history/store/historyStore';
import { Play, Pause, X, RotateCcw, CloudRain, Trees, Flame, Waves } from 'lucide-react';
import { AmbientSound } from '@/types/common';
import { GrowingPlant } from '../components/GrowingPlant';
import { MicroBreaksOverlay } from '../components/MicroBreaksOverlay';
import { useAmbientAudio } from '../hooks/useAmbientAudio';

const DURATIONS = [10, 15, 25, 45, 60, 90];

const SOUND_OPTIONS: { val: AmbientSound; icon: React.ReactNode; label: string }[] = [
  { val: 'rain',      icon: <CloudRain size={18} />, label: 'Rain' },
  { val: 'forest',    icon: <Trees size={18} />,     label: 'Forest' },
  { val: 'campfire',  icon: <Flame size={18} />,     label: 'Campfire' },
  { val: 'ocean',     icon: <Waves size={18} />,     label: 'Ocean' },
  { val: 'none',      icon: <X size={18} />,         label: 'None' },
];

export function FocusOasisPage() {
  const timerStore = useFocusTimerStore();
  const profileStore = useProfileStore();
  const historyStore = useHistoryStore();

  const {
    selectedDurationMinutes,
    remainingSeconds,
    status,
    plantGrowthProgress,
    gentleMessage,
    ambientSound,
    setDuration,
    setAmbientSound,
    startSession,
    pauseSession,
    resumeSession,
    interruptSession,
    resetSession,
    tick,
  } = timerStore;

  const isRunning   = status === 'inProgress';
  const isPaused    = status === 'paused';
  const isCompleted = status === 'completed';
  const isIdle      = !isRunning && !isPaused && !isCompleted;

  const [showBreaks, setShowBreaks] = useState(false);

  useAmbientAudio(ambientSound, isRunning);

  useEffect(() => {
    if (!isRunning) return;
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [isRunning, tick]);

  const completedHandled = useRef(false);
  useEffect(() => {
    if (status === 'completed' && !completedHandled.current) {
      completedHandled.current = true;
      profileStore.addZenMinutes(selectedDurationMinutes);
      historyStore.addSession(new Date().toISOString().split('T')[0], selectedDurationMinutes);
      setShowBreaks(true);
    } else if (status !== 'completed') {
      completedHandled.current = false;
    }
  }, [status, selectedDurationMinutes, profileStore, historyStore]);

  const handleMainAction = () => {
    if (isIdle)      return startSession();
    if (isRunning)   return pauseSession();
    if (isPaused)    return resumeSession();
    if (isCompleted) { setShowBreaks(false); resetSession(); }
  };

  const fmt = (s: number) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  const total = selectedDurationMinutes * 60;
  const circumference = 2 * Math.PI * 110;
  const dashOffset = circumference - (remainingSeconds / total) * circumference;

  const breatheAnim = isRunning
    ? { scale: [1, 1.018, 1], boxShadow: ['8px 8px 16px #c8d0c5,-8px -8px 16px #fff', '12px 12px 28px #c8d0c5,-12px -12px 28px #fff', '8px 8px 16px #c8d0c5,-8px -8px 16px #fff'] }
    : {};

  return (
    <>
      <AnimatePresence>
        {showBreaks && (
          <MicroBreaksOverlay onDismiss={() => { setShowBreaks(false); resetSession(); }} />
        )}
      </AnimatePresence>

      {/* Breathing background orb */}
      <motion.div
        className="pointer-events-none fixed inset-0 z-0"
        style={{ background: 'radial-gradient(ellipse 70% 55% at 50% 30%, #C5D1BE22 0%, transparent 70%)' }}
        animate={isRunning ? { opacity: [0.5, 1, 0.5] } : { opacity: 0.5 }}
        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
      />

      <div className="relative z-10 flex flex-col items-center justify-center min-h-[calc(100vh-136px)] py-6 px-4 gap-6">

        {/* Gentle message */}
        <AnimatePresence mode="wait">
          <motion.p
            key={gentleMessage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="text-center font-serif italic text-lg text-[#8C7A6B] max-w-[280px] leading-snug"
          >
            {gentleMessage}
          </motion.p>
        </AnimatePresence>

        {/* Timer ring */}
        <div className="relative flex items-center justify-center w-[240px] h-[240px]">
          <motion.div
            className="absolute inset-0 rounded-full neumorphic"
            animate={breatheAnim}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          />
          <svg width="240" height="240" viewBox="0 0 240 240" className="absolute inset-0 -rotate-90">
            <circle cx="120" cy="120" r="110" fill="transparent" stroke="#E8EDE5" strokeWidth="8" />
            <motion.circle
              cx="120" cy="120" r="110"
              fill="transparent"
              stroke="#A8B5A2"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 1, ease: 'linear' }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
            {isIdle
              ? <span className="text-4xl font-medium text-[#6B5D52]">{selectedDurationMinutes} min</span>
              : <span className="text-5xl font-mono text-[#6B5D52] tracking-tighter">{fmt(remainingSeconds)}</span>}
          </div>
        </div>

        {/* Duration chips */}
        <AnimatePresence>
          {isIdle && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex flex-wrap justify-center gap-3 max-w-[320px] overflow-hidden"
            >
              {DURATIONS.map(min => (
                <button
                  key={min}
                  onClick={() => setDuration(min)}
                  className={`px-4 py-2 text-sm font-medium transition-all rounded-2xl ${
                    selectedDurationMinutes === min
                      ? 'bg-[#A8B5A2] text-white shadow-md shadow-[#94A78D]/30'
                      : 'neumorphic text-[#8C7A6B]'
                  }`}
                >
                  {min}m
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Animated plant */}
        <div className="h-[180px] w-full flex items-end justify-center relative">
          <GrowingPlant progress={plantGrowthProgress} isRunning={isRunning} />
        </div>

        {/* Sound selector */}
        <AnimatePresence>
          {isIdle && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center gap-2"
            >
              <p className="text-xs text-[#8C7A6B]/70 uppercase tracking-wider font-medium">Ambient Sound</p>
              <div className="flex gap-3">
                {SOUND_OPTIONS.map(s => (
                  <button
                    key={s.val}
                    onClick={() => setAmbientSound(s.val)}
                    title={s.label}
                    className={`p-3 rounded-full transition-all ${
                      ambientSound === s.val
                        ? 'bg-[#A8B5A2] text-white shadow-md shadow-[#94A78D]/30'
                        : 'bg-transparent text-[#8C7A6B] hover:bg-[#E8EDE5]'
                    }`}
                  >
                    {s.icon}
                  </button>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Sound indicator during session */}
        {(isRunning || isPaused) && ambientSound !== 'none' && (
          <div className="flex items-center gap-2 text-xs text-[#8C7A6B]/60">
            <motion.div
              className="flex gap-0.5 items-end h-3"
              animate={isRunning ? {} : {}}
            >
              {[0, 1, 2].map(i => (
                <motion.div
                  key={i}
                  className="w-0.5 bg-[#A8B5A2] rounded-full"
                  animate={isRunning ? { height: ['6px', '12px', '6px'] } : { height: '4px' }}
                  transition={{ repeat: Infinity, duration: 0.8, delay: i * 0.2, ease: 'easeInOut' }}
                />
              ))}
            </motion.div>
            <span className="capitalize">{ambientSound} playing</span>
          </div>
        )}

        {/* Main action */}
        <div className="flex flex-col items-center gap-3 mt-1">
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleMainAction}
            className="focus-button px-10 py-4 text-base font-medium tracking-wide flex items-center gap-3 w-48 justify-center"
          >
            {isIdle      && <><Play size={20} fill="currentColor" /> Start Focus</>}
            {isRunning   && <><Pause size={20} fill="currentColor" /> Pause</>}
            {isPaused    && <><Play size={20} fill="currentColor" /> Resume</>}
            {isCompleted && <><RotateCcw size={20} /> New Session</>}
          </motion.button>

          {(isRunning || isPaused) && (
            <button
              onClick={interruptSession}
              className="text-sm text-[#8C7A6B]/60 hover:text-[#6B5D52] px-4 py-2 transition-colors"
            >
              End early
            </button>
          )}
        </div>

      </div>
    </>
  );
}
