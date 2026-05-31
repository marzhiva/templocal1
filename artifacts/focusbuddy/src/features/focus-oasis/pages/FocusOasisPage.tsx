import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useFocusTimerStore } from '../store/focusTimerStore';
import { useProfileStore } from '@/features/profile/store/profileStore';
import { useHistoryStore } from '@/features/zen-history/store/historyStore';
import { Play, Pause, X, RotateCcw, CloudRain, Trees, Flame, Waves } from 'lucide-react';
import { AmbientSound } from '@/types/common';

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
    tick
  } = timerStore;

  // Timer interval
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (status === 'inProgress') {
      interval = setInterval(() => {
        tick();
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [status, tick]);

  // Handle completion -> profile/history update
  const completedHandled = useRef(false);
  useEffect(() => {
    if (status === 'completed' && !completedHandled.current) {
      completedHandled.current = true;
      profileStore.addZenMinutes(selectedDurationMinutes);
      historyStore.addSession(new Date().toISOString().split('T')[0], selectedDurationMinutes);
    } else if (status !== 'completed') {
      completedHandled.current = false;
    }
  }, [status, selectedDurationMinutes, profileStore, historyStore]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const isRunning = status === 'inProgress';
  const isPaused = status === 'paused';
  const isCompleted = status === 'completed';
  const isNotStarted = status === 'notStarted' || status === 'cancelled' || status === 'interrupted';

  const circumference = 2 * Math.PI * 110;
  const strokeDashoffset = circumference - ((remainingSeconds / (selectedDurationMinutes * 60)) * circumference);

  const durationChips = [10, 15, 25, 45, 60, 90];
  const soundOptions: { val: AmbientSound, icon: React.ReactNode, label: string }[] = [
    { val: 'rain', icon: <CloudRain size={18} />, label: 'Rain' },
    { val: 'forest', icon: <Trees size={18} />, label: 'Forest' },
    { val: 'campfire', icon: <Flame size={18} />, label: 'Campfire' },
    { val: 'ocean', icon: <Waves size={18} />, label: 'Ocean' },
    { val: 'none', icon: <X size={18} />, label: 'None' },
  ];

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-136px)] py-8 px-4 gap-8">
      
      {/* Status Message */}
      <AnimatePresence mode="wait">
        <motion.p
          key={gentleMessage}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="text-center font-serif italic text-lg text-[#8C7A6B] max-w-[280px]"
        >
          {gentleMessage}
        </motion.p>
      </AnimatePresence>

      {/* Timer Circle */}
      <div className="relative flex items-center justify-center w-[240px] h-[240px]">
        <motion.div 
          className="absolute inset-0 rounded-full neumorphic"
          animate={isRunning ? { scale: [1, 1.02, 1], boxShadow: ["8px 8px 16px #c8d0c5, -8px -8px 16px #ffffff", "12px 12px 24px #c8d0c5, -12px -12px 24px #ffffff", "8px 8px 16px #c8d0c5, -8px -8px 16px #ffffff"] } : {}}
          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
        />
        
        <svg width="240" height="240" viewBox="0 0 240 240" className="absolute inset-0 -rotate-90">
          {/* Track */}
          <circle cx="120" cy="120" r="110" fill="transparent" stroke="#E8EDE5" strokeWidth="8" />
          {/* Progress */}
          <motion.circle 
            cx="120" cy="120" r="110" 
            fill="transparent" 
            stroke="#A8B5A2" 
            strokeWidth="8" 
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: "linear" }}
          />
        </svg>

        <div className="absolute inset-0 flex flex-col items-center justify-center z-10">
          {isNotStarted ? (
            <span className="text-4xl font-medium text-[#6B5D52]">{selectedDurationMinutes} min</span>
          ) : (
            <span className="text-5xl font-mono text-[#6B5D52] tracking-tighter">{formatTime(remainingSeconds)}</span>
          )}
        </div>
      </div>

      {/* Duration Selector */}
      <AnimatePresence>
        {isNotStarted && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex flex-wrap justify-center gap-3 max-w-[320px] overflow-hidden"
          >
            {durationChips.map(min => (
              <button
                key={min}
                onClick={() => setDuration(min)}
                className={`px-4 py-2 text-sm font-medium transition-all ${selectedDurationMinutes === min ? 'bg-[#A8B5A2] text-[#FFFFFB] shadow-md shadow-[#94A78D]/30 rounded-2xl' : 'neumorphic text-[#8C7A6B]'} `}
              >
                {min}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Plant Animation Area */}
      <div className="h-[160px] w-full flex items-end justify-center relative">
        <motion.div
          animate={isRunning ? { rotate: [-2, 2, -2] } : {}}
          transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
          className="origin-bottom flex flex-col items-center justify-end"
        >
          {plantGrowthProgress < 20 && (
            <div className="w-12 h-12 bg-[#94A78D] rounded-t-full rounded-bl-full rotate-45 transform-origin-center shadow-inner opacity-70"></div>
          )}
          {plantGrowthProgress >= 20 && plantGrowthProgress < 60 && (
             <div className="flex flex-col items-center">
               <div className="w-16 h-16 bg-[#A8B5A2] rounded-full shadow-inner z-10 mb-[-10px]"></div>
               <div className="w-4 h-16 bg-[#8C7A6B] rounded-sm"></div>
             </div>
          )}
          {plantGrowthProgress >= 60 && (
             <div className="flex flex-col items-center">
               <div className="relative">
                 <div className="w-24 h-24 bg-[#A8B5A2] rounded-full shadow-inner z-10 mb-[-16px]"></div>
                 <div className="absolute top-2 -left-4 w-16 h-16 bg-[#C5D1BE] rounded-full z-0"></div>
                 <div className="absolute top-4 -right-4 w-14 h-14 bg-[#94A78D] rounded-full z-0"></div>
               </div>
               <div className="w-6 h-20 bg-[#6B5D52] rounded-t-sm rounded-b-md"></div>
             </div>
          )}
          {/* Ground */}
          <div className="w-32 h-4 bg-[#E8EDE5] rounded-[50%] mt-[-4px] absolute bottom-0 z-[-1]"></div>
        </motion.div>
      </div>

      {/* Ambient Sound Selector */}
      {isNotStarted && (
        <div className="flex gap-4">
          {soundOptions.map(sound => (
            <button
              key={sound.val}
              onClick={() => setAmbientSound(sound.val)}
              className={`p-3 rounded-full transition-all ${ambientSound === sound.val ? 'bg-[#E8EDE5] text-[#94A78D] shadow-inner' : 'bg-transparent text-[#8C7A6B]'}`}
              aria-label={`Ambient sound: ${sound.label}`}
            >
              {sound.icon}
            </button>
          ))}
        </div>
      )}

      {/* Main Action Button */}
      <div className="flex flex-col items-center gap-4 mt-2">
        <motion.button
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            if (isNotStarted) startSession();
            else if (isRunning) pauseSession();
            else if (isPaused) resumeSession();
            else if (isCompleted) resetSession();
          }}
          className="focus-button px-10 py-4 text-lg font-medium tracking-wide flex items-center gap-3 w-48 justify-center"
        >
          {isNotStarted && <><Play size={20} fill="currentColor"/> Start Focus</>}
          {isRunning && <><Pause size={20} fill="currentColor"/> Pause</>}
          {isPaused && <><Play size={20} fill="currentColor"/> Resume</>}
          {isCompleted && <><RotateCcw size={20}/> Done</>}
        </motion.button>

        {/* Soft Cancel Button */}
        {(isRunning || isPaused) && (
          <button 
            onClick={interruptSession}
            className="text-sm text-[#8C7A6B] hover:text-[#6B5D52] px-4 py-2 transition-colors"
          >
            End early
          </button>
        )}
      </div>

    </div>
  );
}
