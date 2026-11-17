import { Component, inject } from '@angular/core';
import { SiteService } from '../site.service';

@Component({
  selector: 'app-process',
  template: `
    <section id="process" class="section alt">
      <div class="container">
        <h2>How it works</h2>
        <ol class="steps">
          @for (s of site.content()?.process; track s.title) {
            <li><strong>{{ s.title }}.</strong> {{ s.text }}</li>
          }
        </ol>
      </div>
    </section>
  `,
})
export class Process {
  protected readonly site = inject(SiteService);
}
