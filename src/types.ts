export interface Quote {
  text: string;
  author: string;
  category: string;
  isAi?: boolean;
}

export interface Tip {
  title: string;
  content: string;
  isAi?: boolean;
}

export interface Affirmation {
  text: string;
  isAi?: boolean;
}

export interface Goal {
  id: string;
  text: string;
  completed: boolean;
  createdAt: string;
}

export type MotivationCategory = "Success" | "Study" | "Life" | "Fitness" | "Self-Confidence";

export type TipCategory = "Study" | "Work" | "Fitness" | "Personal Growth";

export interface DashboardStats {
  quotesGenerated: number;
  tipsViewed: number;
  goalsCompleted: number;
  streakDays: number;
  lastActiveDate: string; // YYYY-MM-DD
}
