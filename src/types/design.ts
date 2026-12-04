export type DesignJobStatus =
  | 'queued'
  | 'running'
  | 'processing'
  | 'completed'
  | 'ready'
  | 'done'
  | 'failed'
  | 'cancelled';

export interface DesignJob {
  id: string;
  /** Persisted Design row id once the worker finishes (used for save). */
  designId?: string | null;
  roomId: string;
  projectId?: string;
  styleId?: string;
  styleName?: string;
  prompt?: string;
  photoUri?: string;
  status: DesignJobStatus;
  progress?: number;
  creditCost: number;
  resultUri?: string | null;
  resultUrl?: string | null;
  errorMessage?: string | null;
  createdAt: string;
  updatedAt: string;
  isSimulated?: boolean;
}

export interface SavedDesign {
  id: string;
  jobId?: string;
  roomId: string;
  projectId?: string;
  title?: string;
  styleName?: string;
  originalUri?: string;
  generatedUri?: string;
  resultUrl?: string | null;
  prompt?: string;
  createdAt: string;
  isSimulated?: boolean;
}

export type AiBudgetLevel = 'economy' | 'standard' | 'premium';

export interface GenerateDesignInput {
  projectId: string;
  roomId: string;
  styleId: string;
  styleName: string;
  prompt: string;
  photoUri: string;
  creditCost?: number;
  budgetLevel?: AiBudgetLevel;
  keepFurniture?: boolean;
  colors?: string[];
}
