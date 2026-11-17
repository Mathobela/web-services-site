import { CurrencyPipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Pkg } from '../models';
import { SiteService } from '../site.service';

@Component({
  selector: 'app-pricing',
  imports: [CurrencyPipe],
  template: `
    <section id="pricing" class="section alt">
      <div class="container">
        <h2>Pricing</h2>
        <p class="sub">Starting prices in South African rand. Your final quote depends on the features you need,
          and is confirmed in writing before work starts.</p>

        @for (g of groups(); track g.name) {
          <h3 class="price-group">{{ g.name }}</h3>
          <div class="grid grid-3">
            @for (p of g.packages; track p.id) {
              <article class="card price" [class.featured]="p.featured">
                @if (p.featured) { <span class="badge">Recommended</span> }
                <h4 class="price-name">{{ p.name }}</h4>
                <p class="amount">
                  @if (p.from) { <span class="from">From</span> }
                  {{ p.price | currency: 'ZAR' : 'symbol-narrow' : '1.0-0' }}
                </p>
                <ul>
                  @for (f of p.features; track f) { <li>{{ f }}</li> }
                </ul>
                <button type="button" class="btn" [class.btn-outline]="!p.featured" (click)="site.choosePlan(p.name)">
                  Get a quote
                </button>
              </article>
            }
          </div>
        }

        <p class="note">Not sure what you need? <a href="#estimator">Estimate your project</a> or
          <a href="#contact">ask for a custom quote</a>. Maintenance after launch is available on request.</p>
      </div>
    </section>
  `,
})
export class Pricing {
  protected readonly site = inject(SiteService);

  /** Packages grouped in the order their group first appears in content.json. */
  protected readonly groups = computed(() => {
    const map = new Map<string, Pkg[]>();
    for (const p of this.site.content()?.packages ?? []) {
      const list = map.get(p.group) ?? [];
      list.push(p);
      map.set(p.group, list);
    }
    return [...map].map(([name, packages]) => ({ name, packages }));
  });
}
