import { Component, inject } from '@angular/core';
import { SiteService } from '../site.service';

@Component({
  selector: 'app-hero',
  template: `
    @if (site.business(); as b) {
      <section class="hero">
        <div class="container">
          <p class="eyebrow">Freelance web developer</p>
          <h1>{{ b.tagline }}</h1>
          <p class="lead">{{ b.intro }}</p>
          <div class="hero-actions">
            <a href="#contact" class="btn">Get a free quote</a>
            <a href="#pricing" class="btn btn-outline">See pricing</a>
          </div>
          <ul class="trust">
            <li>Clear starting prices</li>
            <li>Mobile-first</li>
            <li>You own everything</li>
          </ul>
        </div>
      </section>
    }
  `,
})
export class Hero {
  protected readonly site = inject(SiteService);
}
