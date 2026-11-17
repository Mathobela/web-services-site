import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CgService } from './cg.service';

@Component({
  selector: 'cg-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <a class="skip" href="#main">Skip to content</a>
    <header class="site-header">
      <div class="container nav">
        <a routerLink="/" class="logo" (click)="menuOpen.set(false)">
          <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="16" fill="currentColor"/><path d="M16 7a9 9 0 1 1-8.5 6" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M4 10l3.6 3.6L11 10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
          Circular Green
        </a>
        <button class="menu-toggle" type="button" aria-label="Toggle menu" aria-controls="cg-nav"
                [attr.aria-expanded]="menuOpen()" (click)="menuOpen.set(!menuOpen())">&#9776;</button>
        <nav id="cg-nav" [class.open]="menuOpen()" (click)="menuOpen.set(false)">
          @for (l of links; track l.path) {
            <a [routerLink]="l.path" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: l.path === '/' }">{{ l.label }}</a>
          }
          <a routerLink="/sell" class="btn btn-small">Request a collection</a>
        </nav>
      </div>
    </header>

    <main id="main">
      @if (cg.content()) {
        <router-outlet />
      } @else if (cg.loadError()) {
        <section class="section"><div class="container narrow center">
          <h1>Could not load the page</h1>
          <p class="sub">Please check your connection and try again.</p>
          <button class="btn" type="button" (click)="cg.load()">Retry</button>
        </div></section>
      } @else {
        <section class="section"><div class="container narrow center" role="status">Loading…</div></section>
      }
    </main>

    <footer class="site-footer">
      @if (cg.content(); as c) {
        <div class="container footer-grid">
          <div>
            <p class="footer-brand">Circular Green</p>
            <p>{{ c.business.tagline }}</p>
            <a [href]="c.business.tiktok" target="_blank" rel="noopener">TikTok {{ c.business.tiktokHandle }}</a>
          </div>
          <div>
            <p class="footer-title">Pages</p>
            @for (l of links; track l.path) { <a [routerLink]="l.path">{{ l.label }}</a> }
          </div>
          <div>
            <p class="footer-title">Contact</p>
            <a [href]="cg.telLink()">{{ c.business.phone }}</a>
            <a [href]="'mailto:' + c.business.email">{{ c.business.email }}</a>
            <span>{{ c.business.address }}</span>
          </div>
          <div>
            <p class="footer-title">Hours</p>
            @for (h of c.business.hours; track h.days) { <span>{{ h.days }}: {{ h.time }}</span> }
          </div>
        </div>
      }
      <div class="container footer-bottom">
        <span>&copy; {{ year }} Circular Green</span>
        <a href="/">Website by YourBrand</a>
      </div>
    </footer>
  `,
})
export class App implements OnInit {
  protected readonly cg = inject(CgService);
  protected readonly menuOpen = signal(false);
  protected readonly year = new Date().getFullYear();
  protected readonly links = [
    { path: '/', label: 'Home' },
    { path: '/about', label: 'About' },
    { path: '/services', label: 'Services' },
    { path: '/materials', label: 'Materials' },
    { path: '/faq', label: 'FAQ' },
    { path: '/contact', label: 'Contact' },
  ];

  ngOnInit(): void {
    this.cg.load();
  }
}
