import React, { useState } from 'react';
import { useProfileStore } from '../store/profileStore';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { TreePine, Edit2, Check, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

export function ProfilePage() {
  const { user, updateProfile } = useProfileStore();
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user.displayName);

  const handleSaveName = () => {
    if (editName.trim()) {
      updateProfile({ displayName: editName.trim() });
    } else {
      setEditName(user.displayName);
    }
    setIsEditing(false);
  };

  const initials = user.displayName ? user.displayName.substring(0, 2).toUpperCase() : "FF";

  return (
    <div className="p-6 pb-24 flex flex-col gap-6">
      
      {/* Profile Header */}
      <div className="flex flex-col items-center pt-8 pb-4">
        <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#A8B5A2] to-[#C5D1BE] p-1 mb-4 shadow-lg shadow-[#A8B5A2]/20">
          <Avatar className="w-full h-full border-2 border-[#FFFFFB]">
            <AvatarFallback className="bg-[#FFFFFB] text-[#6B5D52] text-2xl font-serif">{initials}</AvatarFallback>
          </Avatar>
        </div>

        {isEditing ? (
          <div className="flex items-center gap-2">
            <input 
              type="text" 
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="bg-[#E8EDE5] border-none rounded-lg px-3 py-1.5 text-center text-[#6B5D52] font-serif text-xl focus:ring-2 focus:ring-[#A8B5A2] outline-none max-w-[200px]"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
            />
            <button onClick={handleSaveName} className="p-2 text-[#94A78D] bg-[#E8EDE5] rounded-full hover:bg-[#C5D1BE] transition-colors">
              <Check size={16} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <h2 className="font-serif italic text-2xl text-[#6B5D52]">{user.displayName}</h2>
            <button onClick={() => setIsEditing(true)} className="p-1.5 text-[#8C7A6B] hover:text-[#6B5D52] transition-colors">
              <Edit2 size={14} />
            </button>
          </div>
        )}
      </div>

      {/* Stats Summary Row */}
      <div className="flex justify-between items-center bg-[#E8EDE5] rounded-2xl p-4 gentle-shadow">
        <div className="flex flex-col items-center flex-1">
          <span className="text-xl font-medium text-[#6B5D52]">{Math.floor(user.totalZenMinutes / 60)}h</span>
          <span className="text-[10px] uppercase tracking-wider text-[#8C7A6B] mt-1 font-medium">Zen Time</span>
        </div>
        <div className="w-[1px] h-8 bg-[#C5D1BE]"></div>
        <div className="flex flex-col items-center flex-1">
          <span className="text-xl font-medium text-[#6B5D52]">{user.currentStreak}</span>
          <span className="text-[10px] uppercase tracking-wider text-[#8C7A6B] mt-1 font-medium">Streak</span>
        </div>
        <div className="w-[1px] h-8 bg-[#C5D1BE]"></div>
        <div className="flex flex-col items-center flex-1">
          <span className="text-xl font-medium text-[#6B5D52]">{user.plantsUnlocked}</span>
          <span className="text-[10px] uppercase tracking-wider text-[#8C7A6B] mt-1 font-medium">Plants</span>
        </div>
      </div>

      {/* Impact Card */}
      <motion.div whileHover={{ scale: 1.01 }} className="soft-card p-5 bg-gradient-to-br from-[#FFFFFB] to-[#F8F4ED]">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-[#E8EDE5] flex items-center justify-center flex-shrink-0 text-[#94A78D]">
            <TreePine size={24} />
          </div>
          <div>
            <h3 className="text-[#6B5D52] font-medium mb-1">Real World Impact</h3>
            <p className="text-sm text-[#8C7A6B] leading-relaxed">
              Every 500 collective Zen-hours helps plant one real tree. You're part of a forest.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Premium Card */}
      {!user.isPremium && (
        <motion.div whileHover={{ scale: 1.01 }} className="border border-[#E6D5B8] bg-[#FAF8F5] rounded-2xl p-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Sparkles size={64} className="text-[#D4A373]" />
          </div>
          <div className="relative z-10">
             <div className="inline-flex items-center gap-1 bg-[#E6D5B8]/30 text-[#D4A373] text-xs font-medium px-2 py-1 rounded-md mb-2">
               <Sparkles size={12} /> FocusBuddy Premium
             </div>
             <h3 className="text-[#6B5D52] font-serif text-lg mb-1">Unlock Mystical Plants</h3>
             <p className="text-sm text-[#8C7A6B] mb-4 max-w-[240px]">
               Support development and unlock rare seeds, ambient sounds, and infinite streak freezes.
             </p>
             <button className="bg-[#6B5D52] text-[#FFFFFB] px-4 py-2 rounded-xl text-sm font-medium shadow-sm hover:bg-[#8C7A6B] transition-colors">
               Explore Premium
             </button>
          </div>
        </motion.div>
      )}

      <div className="mt-4 text-center">
        <p className="text-xs text-[#8C7A6B]/60">FocusBuddy v1.0.0 — A peaceful digital garden.</p>
      </div>

    </div>
  );
}
