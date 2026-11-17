import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CgService } from '../cg.service';

@Component({
  selector: 'cg-home',
  imports: [RouterLink],
  template: `
    <section class="hero">
      <div class="container">
        <p class="eyebrow">Recycling for business</p>
        <h1>{{ c().business.tagline }}</h1>
        <p class="lead">{{ c().business.intro }}</p>
        <div class="actions">
          <a routerLink="/sell" class="btn">Request a collection</a>
          <a routerLink="/materials" class="btn btn-outline">Materials we buy</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid grid-3">
          @for (h of c().highlights; track h.title) {
            <article class="card"><h3>{{ h.title }}</h3><p>{{ h.text }}</p></article>
          }
        </div>
      </div>
    </section>

    <section class="section alt">
      <div class="container">
        <div class="section-head">
          <div>
            <h2>Materials we buy</h2>
            <p class="sub">{{ categories() }}. See the full list with preparation tips.</p>
          </div>
          <a routerLink="/materials" class="btn btn-outline">View all materials</a>
        </div>
        <div class="grid grid-5">
          @for (m of c().materials; track m.id) {
            <a class="card material-tile" routerLink="/materials" [fragment]="m.id">
              <span class="tag">{{ m.category }}</span>
              <strong>{{ m.name }}</strong>
              <small>{{ m.examples[0] }}</small>
            </a>
          }
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <h2>How it works</h2>
        <ol class="steps">
          @for (s of c().steps; track s.title) {
            <li><strong>{{ s.title }}.</strong> {{ s.text }}</li>
          }
        </ol>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="cta-band">
          <div>
            <h2>See us at work</h2>
            <p>Follow our videos on TikTok.</p>
          </div>
          <a class="btn btn-light" [href]="c().business.tiktok" target="_blank" rel="noopener">Follow {{ c().business.tiktokHandle }}</a>
        </div>
      </div>
    </section>
  `,
})
export class HomePage {
  private readonly cg = inject(CgService);
  protected readonly c = this.cg.data;
  protected readonly categories = computed(() => [...new Set(this.c().materials.map((m) => m.category))].join(', '));
}
