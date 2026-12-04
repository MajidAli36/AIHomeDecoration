import { getCreditCost } from '@/constants/credits';
import { designApi } from '@/services/api/designApi';
import { subscriptionApi } from '@/services/api/subscriptionApi';
import type { DesignJob, DesignJobStatus } from '@/types/design';

import type { GenerateDesignParams } from './types';

export type * from './types';

export interface AiDesignService {
  estimateCredits: (input?: Partial<GenerateDesignParams>) => number;
  getCreditBalance: () => Promise<number>;
  generateDesign: (
    params: GenerateDesignParams,
    options?: {
      onProgress?: (progress: number, status: DesignJob['status']) => void;
      signal?: { cancelled: boolean };
    },
  ) => Promise<DesignJob>;
}

function normalizeStatus(status: string): DesignJobStatus {
  if (status === 'processing') return 'running';
  if (status === 'done') return 'completed';
  return status as DesignJobStatus;
}

function isTerminal(status: DesignJobStatus) {
  return status === 'completed' || status === 'ready' || status === 'done' || status === 'failed';
}

async function pollJob(
  jobId: string,
  seed: Partial<DesignJob>,
  options?: {
    onProgress?: (progress: number, status: DesignJob['status']) => void;
    signal?: { cancelled: boolean };
  },
): Promise<DesignJob> {
  let attempts = 0;
  while (attempts < 60) {
    if (options?.signal?.cancelled) {
      throw new Error('Cancelled');
    }
    const raw = await designApi.getJob(jobId);
    const status = normalizeStatus(String(raw.status));
    const progress = isTerminal(status) ? 100 : Math.min(95, 10 + attempts * 3);
    options?.onProgress?.(progress, status);
    if (isTerminal(status)) {
      return {
        id: raw.id,
        designId: raw.designId ?? null,
        roomId: raw.roomId ?? seed.roomId ?? '',
        projectId: seed.projectId,
        styleId: seed.styleId,
        styleName: seed.styleName,
        prompt: seed.prompt,
        photoUri: seed.photoUri,
        status: status === 'done' || status === 'ready' ? 'completed' : status,
        progress,
        creditCost: raw.creditCost ?? seed.creditCost ?? getCreditCost('ai_generate'),
        resultUri: raw.resultUrl ?? raw.resultUri ?? null,
        resultUrl: raw.resultUrl ?? null,
        errorMessage: raw.errorMessage,
        createdAt: raw.createdAt,
        updatedAt: raw.updatedAt,
        isSimulated: false,
      };
    }
    await new Promise((r) => setTimeout(r, 1500));
    attempts += 1;
  }
  throw new Error('Design job timed out');
}

export const aiDesignService: AiDesignService = {
  estimateCredits: (input) => input?.creditCost ?? getCreditCost('ai_generate'),
  getCreditBalance: async () => {
    const current = await subscriptionApi.getCurrent();
    return current.creditBalance;
  },
  generateDesign: async (params, options) => {
    const creditCost = params.creditCost ?? getCreditCost('ai_generate');
    options?.onProgress?.(5, 'queued');
    const started = await designApi.generate(params.roomId, {
      projectId: params.projectId,
      styleId: params.styleId,
      styleName: params.styleName,
      photoUri: params.photoUri,
      prompt: params.prompt ?? '',
      creditCost,
      budgetLevel: params.budgetLevel,
      keepFurniture: params.keepFurniture,
      colors: params.colors,
    });
    options?.onProgress?.(15, normalizeStatus(String(started.status)));
    return pollJob(started.id, { ...params, creditCost, roomId: params.roomId }, options);
  },
};
