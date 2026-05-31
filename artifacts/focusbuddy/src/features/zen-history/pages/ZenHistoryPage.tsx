import React from 'react';
import { useProfileStore } from '@/features/profile/store/profileStore';
import { useHistoryStore } from '../store/historyStore';
import { Flame, Snowflake, Award, Clock } from 'lucide-react';
import { motion } from 'framer-motion';

export function ZenHistoryPage() {
  const { user } = useProfileStore();
  const { dailyRecords } = useHistoryStore();

  // Mock past 7 days for the calendar dots
  const today = new Date();
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const getRecordForDate = (date: string) => dailyRecords.find(r => r.date === date);

  const thisWeekMinutes = dailyRecords
    .filter(r => last7Days.includes(r.date))
    .reduce((acc, curr) => acc + curr.focusMinutes, 0);

  const thisWeekSessions = dailyRecords
    .filter(r => last7Days.includes(r.date))
    .reduce((acc, curr) => acc + curr.sessionsCompleted, 0);

  return (
    <div className="p-6 pb-24 flex flex-col gap-6">
      
      {/* Top Streak Area */}
      <div className="flex flex-col items-center justify-center pt-4 pb-8">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative flex items-center justify-center w-32 h-32 neumorphic-inset rounded-full mb-4"
        >
          <div className="flex flex-col items-center">
            <Flame className="text-[#D4A373] mb-1" size={28} />
            <span className="font-serif italic text-4xl text-[#6B5D52]">{user.currentStreak}</span>
          </div>
        </motion.div>
        <h2 className="text-[#8C7A6B] font-medium">Day Streak</h2>
      </div>

      {/* Freeze Banner */}
      {user.streakFreezesAvailable > 0 && (
        <div className="bg-[#E8EDE5] border border-[#C5D1BE] rounded-xl p-4 flex items-center gap-3 text-[#6B5D52]">
          <Snowflake className="text-[#94A78D]" size={20} />
          <span className="text-sm font-medium">1 Streak Freeze available this week</span>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="soft-card p-5 flex flex-col gap-2">
          <Clock className="text-[#A8B5A2]" size={20} />
          <span className="text-2xl font-serif text-[#6B5D52]">{thisWeekMinutes}</span>
          <span className="text-xs text-[#8C7A6B] uppercase tracking-wide font-medium">Min this week</span>
        </div>
        <div className="soft-card p-5 flex flex-col gap-2">
          <Award className="text-[#A8B5A2]" size={20} />
          <span className="text-2xl font-serif text-[#6B5D52]">{thisWeekSessions}</span>
          <span className="text-xs text-[#8C7A6B] uppercase tracking-wide font-medium">Sessions</span>
        </div>
      </div>

      {/* 7 Day Calendar */}
      <div className="soft-card p-5 mt-2">
        <h3 className="text-sm font-medium text-[#8C7A6B] mb-4">Last 7 Days</h3>
        <div className="flex justify-between">
          {last7Days.map((dateStr, i) => {
            const dateObj = new Date(dateStr);
            const dayName = dateObj.toLocaleDateString('en-US', { weekday: 'narrow' });
            const record = getRecordForDate(dateStr);
            const isFilled = record && record.focusMinutes > 0;

            return (
              <div key={dateStr} className="flex flex-col items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${isFilled ? 'bg-[#A8B5A2] text-[#FFFFFB] shadow-sm shadow-[#A8B5A2]/30' : 'bg-[#E8EDE5] text-[#8C7A6B]'}`}>
                  {isFilled && <Flame size={14} fill="currentColor" />}
                </div>
                <span className="text-[10px] text-[#8C7A6B] font-medium">{dayName}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Longest streak */}
      <div className="flex justify-between items-center px-2 py-4 border-b border-[#E8EDE5]">
        <span className="text-[#8C7A6B] text-sm font-medium">Longest Streak</span>
        <span className="text-[#6B5D52] font-medium">{user.longestStreak} days</span>
      </div>

      <div className="text-center mt-6">
        <p className="font-serif italic text-[#8C7A6B] text-sm">"Nature does not hurry, yet everything is accomplished."</p>
      </div>
    </div>
  );
}
