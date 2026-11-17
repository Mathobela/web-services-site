import { Component, inject } from '@angular/core';
import { SiteService } from '../site.service';

@Component({
  selector: 'app-services',
  template: `
    <section id="services" class="section">
      <div class="container">
        <h2>What I build</h2>
        <div class="grid grid-3">
          @for (s of site.content()?.services; track s.id) {
            <article class="card">
              <h3>{{ s.title }}</h3>
              <p>{{ s.description }}</p>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class Services {
  protected readonly site = inject(SiteService);
}
