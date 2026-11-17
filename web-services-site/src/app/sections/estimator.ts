import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { SiteService } from '../site.service';

/** Interactive price estimate. All prices come from the API (content.json). */
@Component({
  selector: 'app-estimator',
  imports: [CurrencyPipe],
  template: `
    <section id="estimator" class="section">
      <div class="container narrow">
        <h2>Estimate your project</h2>
        <p class="sub">Pick what you need and see a ballpark price instantly. The final quote is confirmed after we talk.</p>

        @if (config(); as cfg) {
          <div class="card estimator">
            <div class="field">
              <label for="est-type">Type of site</label>
              <select id="est-type" [value]="selectedType()?.id ?? ''" (change)="onType($event)">
                @for (t of cfg.types; track t.id) {
                  <option [value]="t.id" [selected]="t.id === selectedType()?.id">{{ t.label }}</option>
                }
              </select>
            </div>

            <div class="field">
              <label for="est-pages">Number of pages: <strong>{{ pages() }}</strong></label>
              <input id="est-pages" type="range" min="1" max="20" [value]="pages()" (input)="onPages($event)">
              <small>{{ selectedType()?.includedPages }} included. Extra pages are
                {{ cfg.perExtraPage | currency: cfg.currency : 'symbol-narrow' : '1.0-0' }} each.</small>
            </div>

            <fieldset class="field">
              <legend>Extras</legend>
              @for (a of cfg.addons; track a.id) {
                <label class="check">
                  <input type="checkbox" [checked]="addons().has(a.id)" (change)="toggleAddon(a.id)">
                  {{ a.label }} (+{{ a.price | currency: cfg.currency : 'symbol-narrow' : '1.0-0' }})
                </label>
              }
            </fieldset>

            <label class="check">
              <input type="checkbox" [checked]="rush()" (change)="rush.set(!rush())">
              Rush delivery (+{{ cfg.rushSurcharge * 100 }}%)
            </label>

            <div class="result" role="status" aria-live="polite">
              <span>Estimated price</span>
              <strong>{{ total() | currency: cfg.currency : 'symbol-narrow' : '1.0-0' }}</strong>
            </div>
            <button type="button" class="btn" (click)="request()">Request this quote</button>
          </div>
        }
      </div>
    </section>
  `,
})
export class Estimator {
  protected readonly site = inject(SiteService);

  protected readonly config = computed(() => this.site.content()?.estimator ?? null);
  protected readonly typeId = signal<string | null>(null);
  protected readonly pages = signal(4);
  protected readonly addons = signal<ReadonlySet<string>>(new Set());
  protected readonly rush = signal(false);

  protected readonly selectedType = computed(() => {
    const cfg = this.config();
    if (!cfg) return null;
    return cfg.types.find((t) => t.id === this.typeId()) ?? cfg.types[0] ?? null;
  });

  protected readonly total = computed(() => {
    const cfg = this.config();
    const type = this.selectedType();
    if (!cfg || !type) return 0;
    const extraPages = Math.max(0, this.pages() - type.includedPages);
    const addonsTotal = cfg.addons.filter((a) => this.addons().has(a.id)).reduce((sum, a) => sum + a.price, 0);
    const subtotal = type.base + extraPages * cfg.perExtraPage + addonsTotal;
    return Math.round(this.rush() ? subtotal * (1 + cfg.rushSurcharge) : subtotal);
  });

  protected onType(e: Event): void {
    this.typeId.set((e.target as HTMLSelectElement).value);
  }

  protected onPages(e: Event): void {
    this.pages.set(Number((e.target as HTMLInputElement).value));
  }

  protected toggleAddon(id: string): void {
    const next = new Set(this.addons());
    if (!next.delete(id)) next.add(id);
    this.addons.set(next);
  }

  protected request(): void {
    this.site.choosePlan('Custom', this.total());
  }
}
