import { CurrencyPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { SiteService } from '../site.service';

@Component({
  selector: 'app-pricing',
  imports: [CurrencyPipe],
  template: `
    <section id="pricing" class="section alt">
      <div class="container">
        <h2>Simple pricing</h2>
        <p class="sub">One-time project fees. Every quote is confirmed in writing before work starts.</p>
        <div class="grid grid-3">
          @for (p of site.content()?.packages; track p.id) {
            <article class="card price" [class.featured]="p.featured">
              @if (p.featured) { <span class="badge">Most popular</span> }
              <h3>{{ p.name }}</h3>
              <p class="amount">{{ p.price | currency: 'USD' : 'symbol' : '1.0-0' }}</p>
              <ul>
                @for (f of p.features; track f) { <li>{{ f }}</li> }
              </ul>
              <button type="button" class="btn" [class.btn-outline]="!p.featured" (click)="site.choosePlan(p.name)">
                Choose {{ p.name }}
              </button>
            </article>
          }
        </div>
        <p class="note">Need something different? <a href="#estimator">Estimate your project</a> or
          <a href="#contact">ask for a custom quote</a>. Maintenance plans start at $49/month.</p>
      </div>
    </section>
  `,
})
export class Pricing {
  protected readonly site = inject(SiteService);
}
