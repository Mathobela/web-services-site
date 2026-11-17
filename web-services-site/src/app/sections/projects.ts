import { Component, computed, inject, signal } from '@angular/core';
import { SiteService } from '../site.service';

@Component({
  selector: 'app-projects',
  template: `
    <section id="work" class="section">
      <div class="container">
        <h2>Recent work</h2>
        <div class="filters" role="group" aria-label="Filter projects">
          @for (t of tags(); track t) {
            <button type="button" class="chip" [class.active]="t === filter()" [attr.aria-pressed]="t === filter()"
                    (click)="filter.set(t)">{{ t }}</button>
          }
        </div>
        <div class="grid grid-3">
          @for (p of visible(); track p.id) {
            <article class="card work">
              <div class="thumb">Project screenshot</div>
              <h3>{{ p.title }}</h3>
              <p>{{ p.description }}</p>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class Projects {
  protected readonly site = inject(SiteService);
  protected readonly filter = signal('All');

  private readonly projects = computed(() => this.site.content()?.projects ?? []);
  protected readonly tags = computed(() => ['All', ...new Set(this.projects().map((p) => p.tag))]);
  protected readonly visible = computed(() =>
    this.filter() === 'All' ? this.projects() : this.projects().filter((p) => p.tag === this.filter()),
  );
}
