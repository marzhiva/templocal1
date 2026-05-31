import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserProfile } from '@/types/common';

interface ProfileState {
  user: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => void;
  addZenMinutes: (minutes: number) => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      user: { 
        displayName: "Focus Friend", 
        totalZenMinutes: 0, 
        currentStreak: 0, 
        longestStreak: 0, 
        plantsUnlocked: 2, 
        streakFreezesAvailable: 1, 
        isPremium: false 
      },
      updateProfile: (updates) => set((state) => ({ user: { ...state.user, ...updates } })),
      addZenMinutes: (minutes) => set((state) => ({ 
        user: { 
          ...state.user, 
          totalZenMinutes: state.user.totalZenMinutes + minutes 
        } 
      }))
    }),
    {
      name: 'focusbuddy_user'
    }
  )
);
