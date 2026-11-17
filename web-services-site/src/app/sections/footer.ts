import { Component, inject } from '@angular/core';
import { SiteService } from '../site.service';

@Component({
  selector: 'app-footer',
  template: `
    <footer class="site-footer">
      <div class="container">
        <p>&copy; {{ year }} {{ site.business()?.name ?? 'the div-eloper' }}. All rights reserved.</p>
        @if (site.business(); as b) {
          <p><a [href]="'mailto:' + b.email">{{ b.email }}</a></p>
        }
      </div>
    </footer>
  `,
})
export class Footer {
  protected readonly site = inject(SiteService);
  protected readonly year = new Date().getFullYear();
}
