export type ProjectPhase =
  | 'Demolition'
  | 'Grey structure'
  | 'Finishing'
  | 'Furnishing';

export interface Task {
  id: string;
  projectId: string;
  phase: ProjectPhase;
  title: string;
  done: boolean;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface MoodBoard {
  id: string;
  projectId?: string;
  title: string;
  itemUris: string[];
  colors: string[];
  createdAt: string;
  updatedAt: string;
}

export interface CreditTransaction {
  id: string;
  delta: number;
  reason: string;
  refId?: string;
  createdAt: string;
}

export interface Vendor {
  id: string;
  name: string;
  cityId: string;
  area: string;
  phone: string;
  whatsapp: string;
}

export interface Product {
  id: string;
  vendorId?: string;
  name: string;
  category: string;
  pricePkr: number;
  imageUri?: string;
}
