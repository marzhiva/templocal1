import React from 'react';
import { motion } from 'framer-motion';
import { useGardenStore } from '../store/gardenStore';
import { Lock } from 'lucide-react';

export function GardenPage() {
  const { plants } = useGardenStore();

  const getRarityColor = (rarity: string) => {
    switch (rarity) {
      case 'rare': return 'bg-[#E6D5B8] text-[#8C7A6B]'; // golden taupe
      case 'mystical': return 'bg-[#D3C7D4] text-[#6B5D52]'; // muted purple
      default: return 'bg-[#C5D1BE] text-[#6B5D52]'; // sage
    }
  };

  const getPlantEmoji = (type: string) => {
    switch(type) {
      case 'bonsai': return '🌳';
      case 'flower': return '🌸';
      case 'succulent': return '🌵';
      case 'tree': return '🌲';
      case 'fantasy': return '✨';
      case 'crystal': return '💎';
      default: return '🌿';
    }
  };

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <div className="p-6 pb-24 min-h-full">
      <div className="mb-8">
        <h1 className="font-serif italic text-2xl text-[#6B5D52] mb-2">Your Sanctuary</h1>
        <p className="text-[#8C7A6B] text-sm">Every minute focused helps your garden grow.</p>
      </div>

      <motion.div 
        variants={container}
        initial="hidden"
        animate="show"
        className="grid grid-cols-2 sm:grid-cols-3 gap-4"
      >
        {plants.map((plant) => (
          <motion.div 
            variants={item}
            key={plant.id} 
            className={`relative soft-card overflow-hidden flex flex-col p-4 h-48 ${!plant.isUnlocked ? 'bg-[#F8F4ED]' : ''}`}
          >
            {/* Locked Overlay */}
            {!plant.isUnlocked && (
              <div className="absolute inset-0 bg-[#E8EDE5]/80 backdrop-blur-[1px] flex flex-col items-center justify-center z-10 text-[#8C7A6B]">
                <Lock size={20} className="mb-2 opacity-50" />
                <span className="text-[10px] font-medium px-2 text-center leading-tight">
                  {plant.isPremium ? "Premium" : `Streak: ${plant.unlockStreakRequirement} days`}
                </span>
              </div>
            )}

            <div className="flex justify-between items-start mb-2">
              <span className="text-3xl filter drop-shadow-sm">{getPlantEmoji(plant.type)}</span>
              <span className={`text-[9px] uppercase tracking-wider px-2 py-1 rounded-full font-medium ${getRarityColor(plant.rarity)}`}>
                {plant.rarity}
              </span>
            </div>

            <div className="mt-auto">
              <h3 className={`text-sm ${plant.isUnlocked ? 'font-serif italic text-[#6B5D52]' : 'text-[#8C7A6B] font-medium'}`}>
                {plant.name}
              </h3>
              
              <div className="w-full h-1.5 bg-[#E8EDE5] rounded-full mt-3 overflow-hidden">
                <div 
                  className="h-full bg-[#A8B5A2] rounded-full transition-all duration-1000"
                  style={{ width: `${Math.min(100, (plant.currentGrowthPoints / plant.requiredGrowthPoints) * 100)}%` }}
                />
              </div>
              <p className="text-[10px] text-[#8C7A6B] mt-1.5 font-medium">
                {plant.currentGrowthPoints} / {plant.requiredGrowthPoints} pts
              </p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
