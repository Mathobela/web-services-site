import { Component, inject } from '@angular/core';
import { SiteService } from '../site.service';

@Component({
  selector: 'app-faq',
  template: `
    <section id="faq" class="section alt">
      <div class="container narrow">
        <h2>Frequently asked questions</h2>
        @for (f of site.content()?.faq; track f.q) {
          <details>
            <summary>{{ f.q }}</summary>
            <p>{{ f.a }}</p>
          </details>
        }
      </div>
    </section>
  `,
})
export class FaqSection {
  protected readonly site = inject(SiteService);
}
