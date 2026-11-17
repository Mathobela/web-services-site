import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { CgContent, CollectionRequest, ContactRequest } from './models';

const API = '/api/circular-green';

@Injectable({ providedIn: 'root' })
export class CgService {
  private readonly http = inject(HttpClient);

  readonly content = signal<CgContent | null>(null);
  readonly loadError = signal(false);

  /** Pages only render after content has loaded (see App), so this is safe to use in them. */
  readonly data = computed(() => this.content() as CgContent);

  /** wa.me link, or null while the number is still a placeholder. */
  readonly whatsappLink = computed(() => {
    const digits = (this.content()?.business.whatsapp ?? '').replace(/\D/g, '');
    return digits.length >= 10 ? `https://wa.me/${digits}` : null;
  });

  readonly telLink = computed(() => 'tel:' + (this.content()?.business.phone ?? '').replace(/[^\d+]/g, ''));

  load(): void {
    this.loadError.set(false);
    this.http.get<CgContent>(`${API}/content`).subscribe({
      next: (c) => this.content.set(c),
      error: () => this.loadError.set(true),
    });
  }

  materialName(id: string): string {
    return this.content()?.materials.find((m) => m.id === id)?.name ?? id;
  }

  submit(request: CollectionRequest | ContactRequest) {
    return this.http.post<{ ok: true; id: string }>(`${API}/requests`, request);
  }

  /** Turns an API error into a user-facing message and per-field errors. */
  describeError(err: HttpErrorResponse): { message: string; fields: Record<string, string> } {
    const fields: Record<string, string> = err.status === 422 && err.error?.errors ? err.error.errors : {};
    const message =
      err.status === 429
        ? 'Too many requests. Please try again later.'
        : err.status === 422
          ? 'Please correct the highlighted fields.'
          : 'Sorry, something went wrong. Please try again, or contact us by phone or email.';
    return { message, fields };
  }
}
