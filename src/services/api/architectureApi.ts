import { MockArchitectureDesignService } from '@/services/ai/MockArchitectureDesignService';
import { architectureRepository } from '@/services/architecture/architectureRepository';
import { estimateDevelopment } from '@/services/architecture/developmentEstimate';
import type { ArchitectureAiRequest } from '@/services/ai/MockArchitectureDesignService';

/**
 * Frontend adapter for future ASP.NET / backend architecture APIs.
 * Currently mocks only — no network calls.
 */

export const architectureApi = {
  listDevelopments: () => architectureRepository.listDevelopments(),
  getDevelopment: (id: string) => architectureRepository.getDevelopment(id),
  listHouses: () => architectureRepository.listHouses(),
  getHouse: (id: string) => architectureRepository.getHouse(id),
  saveHouse: (house: Parameters<typeof architectureRepository.saveHouse>[0]) =>
    architectureRepository.saveHouse(house),
  createFromDraft: (draft: Parameters<typeof architectureRepository.createFromDraft>[0]) =>
    architectureRepository.createFromDraft(draft),
  estimateDevelopment: async (developmentId: string) => {
    const development = await architectureRepository.getDevelopment(developmentId);
    if (!development) return null;
    return estimateDevelopment(development);
  },
  suggestConcept: (request: ArchitectureAiRequest) => MockArchitectureDesignService.suggest(request),
  listAiWorkflows: () => MockArchitectureDesignService.listWorkflows(),
};
