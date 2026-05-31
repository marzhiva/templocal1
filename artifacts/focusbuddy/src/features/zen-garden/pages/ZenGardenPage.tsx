import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useProfileStore } from '@/features/profile/store/profileStore';
import { useHistoryStore } from '@/features/zen-history/store/historyStore';
import { Flame, Snowflake, Award, Clock, X, Leaf } from 'lucide-react';

const MILESTONE_PLANTS: Record<number, { name: string; emoji: string; rarity: string }> = {
  5:  { name: 'Cherry Blossom',    emoji: '🌸', rarity: 'rare' },
  10: { name: 'Moon Orchid',       emoji: '🌺', rarity: 'rare' },
  15: { name: 'Crystal Fern',      emoji: '🌿', rarity: 'mystical' },
  20: { name: 'Starlight Lotus',   emoji: '✨', rarity: 'mystical' },
  25: { name: 'Ancient Bonsai',    emoji: '🌳', rarity: 'legendary' },
  30: { name: 'Celestial Bloom',   emoji: '💮', rarity: 'legendary' },
};

function getDaysBefore(n: number): string[] {
  const result: string[] = [];
  const today = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(today.getDate() - i);
    result.push(d.toISOString().split('T')[0]);
  }
  return result;
}

interface DayDetailProps {
  date: string;
  minutes: number;
  sessions: number;
  onClose: () => void;
}

function DayDetail({ date, minutes, sessions, onClose }: DayDetailProps) {
  const d = new Date(date);
  const label = d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-black/20" onClick={onClose} />
      <motion.div
        className="relative w-full max-w-sm bg-[#F8F4ED] rounded-3xl p-6 shadow-2xl"
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        exit={{ y: 100 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        <button onClick={onClose} className="absolute top-4 right-4 text-[#8C7A6B]/60 hover:text-[#6B5D52]">
          <X size={18} />
        </button>
        <p className="font-serif italic text-[#6B5D52] text-lg mb-4">{label}</p>
        {minutes > 0 ? (
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#E8EDE5] rounded-2xl p-4 flex flex-col gap-1">
              <Clock size={16} className="text-[#A8B5A2]" />
              <span className="text-2xl font-serif text-[#6B5D52]">{minutes}</span>
              <span className="text-xs text-[#8C7A6B]">focus minutes</span>
            </div>
            <div className="bg-[#E8EDE5] rounded-2xl p-4 flex flex-col gap-1">
              <Leaf size={16} className="text-[#A8B5A2]" />
              <span className="text-2xl font-serif text-[#6B5D52]">{sessions}</span>
              <span className="text-xs text-[#8C7A6B]">sessions</span>
            </div>
          </div>
        ) : (
          <div className="text-center py-4">
            <p className="text-[#8C7A6B] font-serif italic text-sm">"Rest is productive too. 🌱"</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export function ZenGardenPage() {
  const { user } = useProfileStore();
  const { dailyRecords } = useHistoryStore();
  const [selectedDay, setSelectedDay] = useState<string | null>(null);

  const days28 = getDaysBefore(28);
  const today = new Date().toISOString().split('T')[0];

  const getRecord = (date: string) => dailyRecords.find(r => r.date === date);

  const totalMinutes = dailyRecords.reduce((acc, r) => acc + r.focusMinutes, 0);
  const totalSessions = dailyRecords.reduce((acc, r) => acc + r.sessionsCompleted, 0);

  const nextMilestone = [5, 10, 15, 20, 25, 30].find(m => m > user.currentStreak) ?? 30;
  const milestonePlant = MILESTONE_PLANTS[nextMilestone];
  const progressToMilestone = Math.min(100, (user.currentStreak / nextMilestone) * 100);

  const selectedRecord = selectedDay ? getRecord(selectedDay) : null;

  const weekdays = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

  return (
    <>
      <AnimatePresence>
        {selectedDay && (
          <DayDetail
            date={selectedDay}
            minutes={selectedRecord?.focusMinutes ?? 0}
            sessions={selectedRecord?.sessionsCompleted ?? 0}
            onClose={() => setSelectedDay(null)}
          />
        )}
      </AnimatePresence>

      <div className="p-5 pb-24 flex flex-col gap-5">

        {/* Streak hero */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="flex flex-col items-center pt-2 pb-2"
        >
          <div className="relative flex items-center justify-center w-28 h-28 neumorphic-inset rounded-full mb-3">
            <div className="flex flex-col items-center">
              <Flame className="text-[#D4A373] mb-0.5" size={26} />
              <span className="font-serif italic text-4xl text-[#6B5D52]">{user.currentStreak}</span>
            </div>
          </div>
          <h2 className="text-[#8C7A6B] font-medium">Day Streak</h2>
          <p className="text-xs text-[#8C7A6B]/60 mt-1">Longest: {user.longestStreak} days</p>
        </motion.div>

        {/* Streak freeze banner */}
        {user.streakFreezesAvailable > 0 && (
          <div className="bg-[#E8EDE5] border border-[#C5D1BE] rounded-2xl p-4 flex items-center gap-3 text-[#6B5D52]">
            <Snowflake className="text-[#94A78D] shrink-0" size={18} />
            <div>
              <p className="text-sm font-medium">Streak Freeze available</p>
              <p className="text-xs text-[#8C7A6B]/70">{user.streakFreezesAvailable} use{user.streakFreezesAvailable > 1 ? 's' : ''} left this week</p>
            </div>
          </div>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-2 gap-3">
          <div className="soft-card p-4 flex flex-col gap-1.5">
            <Clock className="text-[#A8B5A2]" size={18} />
            <span className="text-2xl font-serif text-[#6B5D52]">{totalMinutes}</span>
            <span className="text-[10px] text-[#8C7A6B] uppercase tracking-wide font-medium">Total minutes</span>
          </div>
          <div className="soft-card p-4 flex flex-col gap-1.5">
            <Award className="text-[#A8B5A2]" size={18} />
            <span className="text-2xl font-serif text-[#6B5D52]">{totalSessions}</span>
            <span className="text-[10px] text-[#8C7A6B] uppercase tracking-wide font-medium">Sessions</span>
          </div>
        </div>

        {/* Next milestone */}
        <div className="soft-card p-4">
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-[#8C7A6B]/70 uppercase tracking-wider font-medium mb-0.5">Next Milestone</p>
              <p className="text-sm font-medium text-[#6B5D52]">{nextMilestone}-Day Streak</p>
            </div>
            <div className="text-right">
              <p className="text-2xl">{milestonePlant?.emoji}</p>
              <p className="text-[10px] text-[#8C7A6B]">{milestonePlant?.name}</p>
            </div>
          </div>
          <div className="w-full h-2.5 bg-[#E8EDE5] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#A8B5A2] to-[#94A78D] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressToMilestone}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
          <p className="text-[10px] text-[#8C7A6B]/60 mt-1.5 text-right">
            {user.currentStreak} / {nextMilestone} days
          </p>
        </div>

        {/* 28-day calendar */}
        <div className="soft-card p-4">
          <h3 className="text-sm font-medium text-[#8C7A6B] mb-3">28-Day Garden</h3>
          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekdays.map((d, i) => (
              <div key={i} className="text-center text-[9px] text-[#8C7A6B]/50 font-medium py-1">{d}</div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {days28.map((dateStr) => {
              const record = getRecord(dateStr);
              const hasFocus = record && record.focusMinutes > 0;
              const isToday = dateStr === today;
              const dayNum = new Date(dateStr).getDate();
              const mins = record?.focusMinutes ?? 0;
              const intensity = mins === 0 ? 0 : mins < 15 ? 1 : mins < 30 ? 2 : mins < 60 ? 3 : 4;
              const bgColors = ['bg-[#E8EDE5]', 'bg-[#C5D1BE]', 'bg-[#A8B5A2]', 'bg-[#94A78D]', 'bg-[#6B8F65]'];

              return (
                <motion.button
                  key={dateStr}
                  whileTap={{ scale: 0.88 }}
                  onClick={() => setSelectedDay(dateStr)}
                  className={`aspect-square rounded-lg flex items-center justify-center text-[10px] font-medium transition-colors relative ${bgColors[intensity]} ${
                    isToday ? 'ring-2 ring-[#6B5D52] ring-offset-1 ring-offset-[#F8F4ED]' : ''
                  } ${hasFocus ? 'text-[#fff]' : 'text-[#8C7A6B]/60'}`}
                >
                  {dayNum}
                  {hasFocus && (
                    <span className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-[#D4A373] rounded-full border border-[#F8F4ED]" />
                  )}
                </motion.button>
              );
            })}
          </div>
          <div className="flex items-center gap-2 mt-3 justify-end">
            <span className="text-[9px] text-[#8C7A6B]/50">Less</span>
            {['bg-[#E8EDE5]', 'bg-[#C5D1BE]', 'bg-[#A8B5A2]', 'bg-[#94A78D]', 'bg-[#6B8F65]'].map((c, i) => (
              <div key={i} className={`w-3 h-3 rounded-sm ${c}`} />
            ))}
            <span className="text-[9px] text-[#8C7A6B]/50">More</span>
          </div>
        </div>

        {/* Unlocked milestones */}
        {user.currentStreak >= 5 && (
          <div className="soft-card p-4">
            <h3 className="text-sm font-medium text-[#8C7A6B] mb-3 flex items-center gap-2">
              <Award size={14} className="text-[#A8B5A2]" /> Unlocked Plants
            </h3>
            <div className="flex gap-3 flex-wrap">
              {Object.entries(MILESTONE_PLANTS)
                .filter(([days]) => Number(days) <= user.currentStreak)
                .map(([days, plant]) => (
                  <div key={days} className="flex flex-col items-center gap-1">
                    <div className="w-12 h-12 rounded-2xl bg-[#E8EDE5] flex items-center justify-center text-2xl shadow-inner">
                      {plant.emoji}
                    </div>
                    <p className="text-[9px] text-[#8C7A6B] text-center max-w-[52px] leading-tight">{plant.name}</p>
                  </div>
                ))}
            </div>
          </div>
        )}

        <div className="text-center mt-2 pb-2">
          <p className="font-serif italic text-[#8C7A6B]/70 text-sm">"Nature does not hurry, yet everything is accomplished."</p>
        </div>

      </div>
    </>
  );
}
