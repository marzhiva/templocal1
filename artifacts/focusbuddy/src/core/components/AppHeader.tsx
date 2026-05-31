import React from 'react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useProfileStore } from '@/features/profile/store/profileStore';
import { Leaf } from 'lucide-react';

export function AppHeader() {
  const { user } = useProfileStore();
  const initials = user.displayName ? user.displayName.substring(0, 2).toUpperCase() : "FF";

  return (
    <header className="h-16 w-full flex items-center justify-between px-6 bg-[#F8F4ED] gentle-shadow z-10 sticky top-0">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-[#E8EDE5] flex items-center justify-center text-[#A8B5A2]">
           <Leaf size={18} />
        </div>
        <span className="font-serif italic font-medium text-[#6B5D52] text-xl">FocusBuddy</span>
      </div>
      <Avatar className="w-8 h-8 border border-[#C5D1BE]">
        <AvatarFallback className="bg-[#E8EDE5] text-[#6B5D52] text-xs">{initials}</AvatarFallback>
      </Avatar>
    </header>
  );
}
