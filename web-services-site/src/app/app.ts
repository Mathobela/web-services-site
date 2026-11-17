import { Component, inject, OnInit } from '@angular/core';
import { SiteService } from './site.service';
import { Header } from './sections/header';
import { Hero } from './sections/hero';
import { Services } from './sections/services';
import { Pricing } from './sections/pricing';
import { Estimator } from './sections/estimator';
import { Process } from './sections/process';
import { Projects } from './sections/projects';
import { FaqSection } from './sections/faq';
import { Contact } from './sections/contact';
import { Footer } from './sections/footer';

@Component({
  selector: 'app-root',
  imports: [Header, Hero, Services, Pricing, Estimator, Process, Projects, FaqSection, Contact, Footer],
  template: `
    <app-header />
    <main id="top">
      @if (site.content(); as c) {
        <app-hero />
        <app-services />
        <app-pricing />
        <app-estimator />
        <app-process />
        <app-projects />
        <app-faq />
        <app-contact />
      } @else if (site.loadError()) {
        <section class="section">
          <div class="container narrow status-box">
            <h2>Could not load the site</h2>
            <p class="sub">Something went wrong while loading content. Please check your connection and try again.</p>
            <button class="btn" type="button" (click)="site.load()">Retry</button>
          </div>
        </section>
      } @else {
        <section class="section"><div class="container narrow status-box" role="status">Loading…</div></section>
      }
    </main>
    <app-footer />
  `,
})
export class App implements OnInit {
  protected readonly site = inject(SiteService);

  ngOnInit(): void {
    this.site.load();
  }
}
