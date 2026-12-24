export interface Business { name: string; email: string; tagline: string; intro: string; }
export interface Service { id: string; title: string; description: string; }
export interface Pkg {
  id: string;
  name: string;
  price: number;
  /** true when the price is a starting price ("From R…") */
  from: boolean;
  group: string;
  featured: boolean;
  features: string[];
}
export interface ProjectType { id: string; label: string; base: number; includedPages: number; }
export interface Addon { id: string; label: string; price: number; }
export interface EstimatorConfig {
  currency: string;
  perExtraPage: number;
  rushSurcharge: number;
  types: ProjectType[];
  addons: Addon[];
}
export interface Step { title: string; text: string; }
export interface Project {
  id: number;
  title: string;
  description: string;
  tag: string;
  status?: 'Completed' | 'Ongoing' | 'Sample';
  url?: string;
  image?: string;
  highlights?: string[];
}
export interface Faq { q: string; a: string; }

export interface SiteContent {
  business: Business;
  services: Service[];
  packages: Pkg[];
  estimator: EstimatorConfig;
  process: Step[];
  projects: Project[];
  faq: Faq[];
}

export interface QuoteRequest {
  name: string;
  email: string;
  plan: string;
  message: string;
  estimate: number | null;
  website: string; // honeypot, must stay empty
}
