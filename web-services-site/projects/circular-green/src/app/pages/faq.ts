import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CgService } from '../cg.service';

@Component({
  selector: 'cg-faq',
  imports: [RouterLink],
  template: `
    <section class="page-head">
      <div class="container"><h1>Frequently asked questions</h1></div>
    </section>
    <section class="section">
      <div class="container narrow">
        @for (f of c().faq; track f.q) {
          <details>
            <summary>{{ f.q }}</summary>
            <p>{{ f.a }}</p>
          </details>
        }
        <p class="note">Still have a question? <a routerLink="/contact">Contact us</a>.</p>
      </div>
    </section>
  `,
})
export class FaqPage {
  protected readonly c = inject(CgService).data;
}
