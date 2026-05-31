import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SessionStatus, AmbientSound } from '@/types/common';

interface FocusTimerState {
  selectedDurationMinutes: number;
  remainingSeconds: number;
  elapsedSeconds: number;
  plantGrowthProgress: number;
  status: SessionStatus;
  ambientSound: AmbientSound;
  gentleMessage: string;
  isInBackground: boolean;
  backgroundedAt: number | null;

  setDuration: (minutes: number) => void;
  setAmbientSound: (sound: AmbientSound) => void;
  startSession: () => void;
  pauseSession: () => void;
  resumeSession: () => void;
  cancelSession: () => void;
  completeSession: () => void;
  interruptSession: () => void;
  tick: () => void;
  resetSession: () => void;
  setBackgroundState: (isBackground: boolean) => void;
}

export const useFocusTimerStore = create<FocusTimerState>()(
  persist(
    (set, get) => ({
      selectedDurationMinutes: 25,
      remainingSeconds: 25 * 60,
      elapsedSeconds: 0,
      plantGrowthProgress: 0,
      status: 'notStarted',
      ambientSound: 'none',
      gentleMessage: 'Ready to cultivate focus? 🌿',
      isInBackground: false,
      backgroundedAt: null,

      setDuration: (minutes: number) => {
        set({ 
          selectedDurationMinutes: minutes,
          remainingSeconds: minutes * 60,
          elapsedSeconds: 0,
          plantGrowthProgress: 0,
          status: 'notStarted',
          gentleMessage: 'Ready to cultivate focus? 🌿'
        });
      },

      setAmbientSound: (sound: AmbientSound) => set({ ambientSound: sound }),

      startSession: () => {
        const { selectedDurationMinutes } = get();
        set({
          status: 'inProgress',
          remainingSeconds: selectedDurationMinutes * 60,
          elapsedSeconds: 0,
          plantGrowthProgress: 0,
          gentleMessage: 'Breathe in. Focus gently. 🍃'
        });
      },

      pauseSession: () => set({ status: 'paused', gentleMessage: 'Take a gentle breath. We will wait. 🌸' }),

      resumeSession: () => set({ status: 'inProgress', gentleMessage: 'Welcome back. Let us grow together. 🌿' }),

      cancelSession: () => {
        const { selectedDurationMinutes } = get();
        set({
          status: 'cancelled',
          remainingSeconds: selectedDurationMinutes * 60,
          elapsedSeconds: 0,
          plantGrowthProgress: 0,
          gentleMessage: 'Session cancelled. Rest well. 🍃'
        });
      },

      completeSession: () => set({
        status: 'completed',
        plantGrowthProgress: 100,
        gentleMessage: 'Beautiful work! Your garden thanks you 🌿',
        remainingSeconds: 0
      }),

      interruptSession: () => set({
        status: 'interrupted',
        gentleMessage: 'It\'s okay, today was tough. Let\'s try again tomorrow 🌱'
      }),

      tick: () => {
        const { status, remainingSeconds, selectedDurationMinutes, elapsedSeconds } = get();
        
        if (status !== 'inProgress') return;

        if (remainingSeconds <= 1) {
          get().completeSession();
          return;
        }

        const newRemaining = remainingSeconds - 1;
        const newElapsed = elapsedSeconds + 1;
        const totalDuration = selectedDurationMinutes * 60;
        const progress = Math.min(100, (newElapsed / totalDuration) * 100);

        set({
          remainingSeconds: newRemaining,
          elapsedSeconds: newElapsed,
          plantGrowthProgress: progress
        });
      },

      resetSession: () => {
        const { selectedDurationMinutes } = get();
        set({
          status: 'notStarted',
          remainingSeconds: selectedDurationMinutes * 60,
          elapsedSeconds: 0,
          plantGrowthProgress: 0,
          gentleMessage: 'Ready to cultivate focus? 🌿'
        });
      },

      setBackgroundState: (isBackground: boolean) => {
        const now = Date.now();
        const { status, backgroundedAt, remainingSeconds, elapsedSeconds, selectedDurationMinutes } = get();
        
        if (isBackground) {
          set({ isInBackground: true, backgroundedAt: now });
        } else {
          // Returning to foreground
          if (status === 'inProgress' && backgroundedAt) {
            const elapsedSinceBackground = Math.floor((now - backgroundedAt) / 1000);
            
            if (elapsedSinceBackground >= remainingSeconds) {
               // Completed while in background
               set({ 
                 isInBackground: false, 
                 backgroundedAt: null,
                 remainingSeconds: 0,
                 elapsedSeconds: selectedDurationMinutes * 60,
                 plantGrowthProgress: 100,
                 status: 'completed',
                 gentleMessage: 'Beautiful work! Your garden thanks you 🌿'
               });
            } else {
               const newElapsed = elapsedSeconds + elapsedSinceBackground;
               const newRemaining = remainingSeconds - elapsedSinceBackground;
               const totalDuration = selectedDurationMinutes * 60;
               const progress = Math.min(100, (newElapsed / totalDuration) * 100);
               
               set({
                 isInBackground: false,
                 backgroundedAt: null,
                 remainingSeconds: newRemaining,
                 elapsedSeconds: newElapsed,
                 plantGrowthProgress: progress
               });
            }
          } else {
            set({ isInBackground: false, backgroundedAt: null });
          }
        }
      }
    }),
    {
      name: 'focusbuddy_active_session'
    }
  )
);
