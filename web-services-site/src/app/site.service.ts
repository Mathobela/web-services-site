import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { QuoteRequest, SiteContent } from './models';

/** Holds site content loaded from the API and the state shared between sections. */
@Injectable({ providedIn: 'root' })
export class SiteService {
  private readonly http = inject(HttpClient);

  readonly content = signal<SiteContent | null>(null);
  readonly loadError = signal(false);
  readonly business = computed(() => this.content()?.business ?? null);

  /** Package or estimate picked elsewhere on the page; the contact form reads these. */
  readonly selectedPlan = signal<string>('Not sure yet');
  readonly selectedEstimate = signal<number | null>(null);

  load(): void {
    this.loadError.set(false);
    this.http.get<SiteContent>('/api/content').subscribe({
      next: (c) => {
        this.content.set(c);
        document.title = `${c.business.name} | Websites for small businesses and individuals`;
      },
      error: () => this.loadError.set(true),
    });
  }

  choosePlan(plan: string, estimate: number | null = null): void {
    this.selectedPlan.set(plan);
    this.selectedEstimate.set(estimate);
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  }

  submitQuote(quote: QuoteRequest) {
    return this.http.post<{ ok: true; id: string }>('/api/quotes', quote);
  }
}
