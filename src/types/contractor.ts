export type ContractorCategory =
  | 'General contractor'
  | 'Painter'
  | 'Electrician'
  | 'Plumber'
  | 'Tile fixer'
  | 'Carpenter'
  | 'Interior designer';

export interface Contractor {
  id: string;
  name: string;
  category: ContractorCategory;
  cityId: string;
  cityLabel: string;
  about: string;
  rating: number;
  yearsExperience: number;
  verified: boolean;
  phone: string;
  whatsapp: string;
  portfolioUris: string[];
  services: string[];
}

export interface QuoteRequest {
  id: string;
  estimateId: string;
  projectId: string;
  contractorIds: string[];
  message: string;
  status: 'sent' | 'received' | 'accepted' | 'declined';
  createdAt: string;
}

export interface Quote {
  id: string;
  requestId: string;
  contractorId: string;
  amount: number;
  currency: 'PKR';
  timelineDays: number;
  notes: string;
  createdAt: string;
}
