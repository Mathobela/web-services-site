import { Component, inject, signal } from '@angular/core';
import { SiteService } from '../site.service';

@Component({
  selector: 'app-header',
  template: `
    <header class="site-header">
      <div class="container nav">
        <a href="#top" class="logo">{{ site.business()?.name ?? 'the div-eloper' }}<span>.</span></a>
        <button class="menu-toggle" type="button" aria-label="Toggle menu" aria-controls="nav-links"
                [attr.aria-expanded]="open()" (click)="open.set(!open())">&#9776;</button>
        <nav id="nav-links" [class.open]="open()" (click)="open.set(false)">
          <a href="#services">Services</a>
          <a href="#pricing">Pricing</a>
          <a href="#estimator">Estimate</a>
          <a href="#process">Process</a>
          <a href="#work">Work</a>
          <a href="#faq">FAQ</a>
          <a href="#contact" class="btn btn-small">Get a quote</a>
        </nav>
      </div>
    </header>
  `,
})
export class Header {
  protected readonly site = inject(SiteService);
  protected readonly open = signal(false);
}
