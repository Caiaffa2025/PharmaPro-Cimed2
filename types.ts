
export enum AppMode {
  STANDARD = 'PADRÃO',
  SALES = 'VENDAS +',
  TRAINING = 'TREINAMENTO'
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number; // units in stock
  description: string;
  benefits?: string[];
  popularity?: number;
  promotion?: string; // e.g., "Leve 3 Pague 2", "20% de desconto"
}

export interface ClerkProfile {
  name: string;
  experience: 'iniciante' | 'intermediário' | 'experiente';
  location: string;
  pharmacyType: 'popular' | 'premium' | 'de bairro';
}

export interface ClientProfile {
  symptoms: string;
  ageProfile: string;
  notes?: string;
}

export interface SuggestionItem {
  name: string;
  catalogMatch?: Product;
  reason?: string;
  whatToSay?: string;
  type?: 'upsell' | 'cross-sell' | 'standard';
}

export interface SuggestionResult {
  situation: string;
  mainSuggestion: SuggestionItem[];
  additionalSales: SuggestionItem[]; // This will now explicitly include cross-sell/up-sell
  upSellOpportunity?: SuggestionItem;
  crossSellOpportunity?: SuggestionItem;
  pitch: string;
  warnings: string;
  explanation?: string;
  errorsToAvoid?: string[];
}
