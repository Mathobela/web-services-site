import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', title: 'Circular Green | Recycling for business', loadComponent: () => import('./pages/home').then((m) => m.HomePage) },
  { path: 'about', title: 'About us | Circular Green', loadComponent: () => import('./pages/about').then((m) => m.AboutPage) },
  { path: 'services', title: 'Services | Circular Green', loadComponent: () => import('./pages/services').then((m) => m.ServicesPage) },
  { path: 'materials', title: 'Materials we buy | Circular Green', loadComponent: () => import('./pages/materials').then((m) => m.MaterialsPage) },
  { path: 'sell', title: 'Sell and collect | Circular Green', loadComponent: () => import('./pages/sell').then((m) => m.SellPage) },
  { path: 'faq', title: 'FAQ | Circular Green', loadComponent: () => import('./pages/faq').then((m) => m.FaqPage) },
  { path: 'contact', title: 'Contact | Circular Green', loadComponent: () => import('./pages/contact').then((m) => m.ContactPage) },
  { path: '**', title: 'Page not found | Circular Green', loadComponent: () => import('./pages/not-found').then((m) => m.NotFoundPage) },
];
