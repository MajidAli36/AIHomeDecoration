export type AiBudgetLevel = 'economy' | 'standard' | 'premium';

export interface GenerateDesignParams {
  photoUri: string;
  styleId: string;
  styleName: string;
  projectId: string;
  roomId: string;
  prompt?: string;
  budgetLevel?: AiBudgetLevel;
  keepFurniture?: boolean;
  colors?: string[];
  creditCost?: number;
}

export type { DesignJob, SavedDesign, GenerateDesignInput } from '@/types/design';
