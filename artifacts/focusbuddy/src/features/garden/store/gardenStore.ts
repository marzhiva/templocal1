import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Plant } from '@/types/common';

interface GardenState {
  plants: Plant[];
  activePlantId: string | null;
  applyGrowthPoints: (points: number) => void;
  evaluateUnlocks: (streak: number, isPremium: boolean) => void;
  setActivePlant: (plantId: string) => void;
}

const defaultPlants: Plant[] = [
  { id: "bonsai-starter", name: "Starter Bonsai", description: "Your first companion", rarity: "common", type: "bonsai", requiredGrowthPoints: 100, currentGrowthPoints: 0, isUnlocked: true, isPremium: false },
  { id: "peace-lily", name: "Peace Lily", description: "Gentle and calming", rarity: "common", type: "flower", requiredGrowthPoints: 200, currentGrowthPoints: 0, isUnlocked: true, isPremium: false },
  { id: "glowing-sakura", name: "Glowing Sakura", description: "Unlocks at 5-day streak", rarity: "rare", type: "tree", requiredGrowthPoints: 500, currentGrowthPoints: 0, isUnlocked: false, unlockStreakRequirement: 5, isPremium: false },
  { id: "crystal-bonsai", name: "Crystal Bonsai", description: "Mystical & premium", rarity: "mystical", type: "crystal", requiredGrowthPoints: 1000, currentGrowthPoints: 0, isUnlocked: false, unlockStreakRequirement: 10, isPremium: true }
];

export const useGardenStore = create<GardenState>()(
  persist(
    (set, get) => ({
      plants: defaultPlants,
      activePlantId: "bonsai-starter",

      applyGrowthPoints: (points: number) => {
        const { activePlantId, plants } = get();
        if (!activePlantId) return;

        set({
          plants: plants.map((plant) => {
            if (plant.id === activePlantId) {
              return {
                ...plant,
                currentGrowthPoints: Math.min(plant.requiredGrowthPoints, plant.currentGrowthPoints + points)
              };
            }
            return plant;
          })
        });
      },

      evaluateUnlocks: (streak: number, isPremium: boolean) => {
        set({
          plants: get().plants.map((plant) => {
            if (!plant.isUnlocked && plant.unlockStreakRequirement && streak >= plant.unlockStreakRequirement) {
              if (!plant.isPremium || (plant.isPremium && isPremium)) {
                return { ...plant, isUnlocked: true };
              }
            }
            return plant;
          })
        });
      },
      
      setActivePlant: (plantId: string) => set({ activePlantId: plantId })
    }),
    {
      name: 'focusbuddy_plants'
    }
  )
);
