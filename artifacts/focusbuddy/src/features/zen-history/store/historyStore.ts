import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { DailyRecord } from '@/types/common';

interface HistoryState {
  dailyRecords: DailyRecord[];
  addSession: (date: string, minutes: number) => void;
}

export const useHistoryStore = create<HistoryState>()(
  persist(
    (set) => ({
      dailyRecords: [],
      addSession: (date: string, minutes: number) => set((state) => {
        const existingRecordIndex = state.dailyRecords.findIndex(r => r.date === date);
        if (existingRecordIndex >= 0) {
          const newRecords = [...state.dailyRecords];
          newRecords[existingRecordIndex] = {
            ...newRecords[existingRecordIndex],
            focusMinutes: newRecords[existingRecordIndex].focusMinutes + minutes,
            sessionsCompleted: newRecords[existingRecordIndex].sessionsCompleted + 1
          };
          return { dailyRecords: newRecords };
        } else {
          return {
            dailyRecords: [
              ...state.dailyRecords,
              { date, focusMinutes: minutes, sessionsCompleted: 1 }
            ]
          };
        }
      })
    }),
    {
      name: 'focusbuddy_history'
    }
  )
);
