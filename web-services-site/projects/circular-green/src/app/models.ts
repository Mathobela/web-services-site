export interface Hours { days: string; time: string; }

export interface Business {
  name: string;
  tagline: string;
  intro: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  areas: string[];
  hours: Hours[];
  tiktok: string;
  tiktokHandle: string;
}

export interface TitleText { title: string; text: string; }
export interface Service { id: string; title: string; summary: string; details: string[]; }
export interface Material {
  id: string;
  name: string;
  category: string;
  examples: string[];
  notAccepted: string[];
  prep: string[];
}
export interface Product { name: string; category: string; description: string; }
export interface Faq { q: string; a: string; }

export interface CgContent {
  business: Business;
  highlights: TitleText[];
  services: Service[];
  materials: Material[];
  products: Product[];
  steps: TitleText[];
  values: TitleText[];
  faq: Faq[];
}

export interface CollectionRequest {
  type: 'collection';
  service: 'collection' | 'delivery';
  materials: string[];
  condition: 'loose' | 'baled' | 'not-sure';
  quantity: number | null;
  unit: 'kg' | 'tons';
  preferredDate: string;
  company: string;
  name: string;
  email: string;
  phone: string;
  area: string;
  message: string;
  website: string; // honeypot, must stay empty
}

export interface ContactRequest {
  type: 'contact';
  name: string;
  email: string;
  phone: string;
  message: string;
  website: string; // honeypot, must stay empty
}
