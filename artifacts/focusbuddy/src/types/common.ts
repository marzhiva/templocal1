export type SyncStatus = "synced" | "pending" | "error";
export type SessionStatus = "notStarted" | "inProgress" | "paused" | "completed" | "interrupted" | "cancelled";
export type AmbientSound = "rain" | "forest" | "campfire" | "ocean" | "none";
export type PlantRarity = "common" | "uncommon" | "rare" | "epic" | "legendary" | "mystical";
export type PlantType = "bonsai" | "flower" | "succulent" | "tree" | "fantasy" | "crystal";

export interface Plant {
  id: string;
  name: string;
  description: string;
  rarity: PlantRarity;
  type: PlantType;
  requiredGrowthPoints: number;
  currentGrowthPoints: number;
  isUnlocked: boolean;
  unlockStreakRequirement?: number;
  isPremium: boolean;
}

export interface UserProfile {
  displayName: string;
  totalZenMinutes: number;
  currentStreak: number;
  longestStreak: number;
  plantsUnlocked: number;
  streakFreezesAvailable: number;
  isPremium: boolean;
}

export interface DailyRecord {
  date: string; // YYYY-MM-DD
  focusMinutes: number;
  sessionsCompleted: number;
}
