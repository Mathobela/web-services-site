import { Component, computed, inject, signal } from '@angular/core';
import { SiteService } from '../site.service';

@Component({
  selector: 'app-projects',
  template: `
    <section id="work" class="section">
      <div class="container">
        <h2>Work</h2>
        <p class="sub">Completed client projects, long-term work in progress, plus sample concepts.</p>
        <div class="filters" role="group" aria-label="Filter projects">
          @for (t of tags(); track t) {
            <button type="button" class="chip" [class.active]="t === filter()" [attr.aria-pressed]="t === filter()"
                    (click)="filter.set(t)">{{ t }}</button>
          }
        </div>
        <div class="grid grid-3">
          @for (p of visible(); track p.id) {
            <article class="card work" [class.completed]="p.status === 'Completed'">
              @if (p.url && p.image) {
                <a class="thumb thumb-image" [href]="p.url" [attr.aria-label]="'Go to the ' + p.title + ' website'">
                  <img [src]="p.image" [alt]="'Preview of the ' + p.title + ' website'" loading="lazy" width="640" height="400">
                </a>
              } @else if (p.url) {
                <a class="thumb thumb-live" [href]="p.url" [attr.aria-label]="'Go to the ' + p.title + ' website'">
                  <span>{{ p.title }}</span>
                </a>
              } @else {
                <div class="thumb">Sample concept</div>
              }
              <div class="work-head">
                <h3>{{ p.title }}</h3>
                @if (p.status) {
                  <span class="status" [class.status-done]="p.status === 'Completed'" [class.status-ongoing]="p.status === 'Ongoing'">{{ p.status }}</span>
                }
              </div>
              <p>{{ p.description }}</p>
              @if (p.highlights?.length) {
                <ul class="work-highlights">
                  @for (h of p.highlights; track h) { <li>{{ h }}</li> }
                </ul>
              }
              @if (p.url) {
                <a class="btn btn-small work-link" [href]="p.url">Visit website</a>
              }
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
  protected readonly tags = computed(() => {
    const tags = new Set(this.projects().map((p) => p.tag));
    const hasCompleted = this.projects().some((p) => p.status === 'Completed');
    const hasOngoing = this.projects().some((p) => p.status === 'Ongoing');
    return ['All', ...(hasCompleted ? ['Completed'] : []), ...(hasOngoing ? ['Ongoing'] : []), ...tags];
  });
  protected readonly visible = computed(() => {
    const f = this.filter();
    if (f === 'All') return this.projects();
    if (f === 'Completed') return this.projects().filter((p) => p.status === 'Completed');
    if (f === 'Ongoing') return this.projects().filter((p) => p.status === 'Ongoing');
    return this.projects().filter((p) => p.tag === f);
  });
}
