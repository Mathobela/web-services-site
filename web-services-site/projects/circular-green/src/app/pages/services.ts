import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CgService } from '../cg.service';

@Component({
  selector: 'cg-services',
  imports: [RouterLink],
  template: `
    <section class="page-head">
      <div class="container">
        <h1>Services</h1>
        <p class="lead">From a single collection to a full recycling programme, and graded material for manufacturers.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="grid grid-2">
          @for (s of c().services; track s.id) {
            <article class="card service" [id]="s.id">
              <h2 class="h3">{{ s.title }}</h2>
              <p>{{ s.summary }}</p>
              <ul class="ticks">
                @for (d of s.details; track d) { <li>{{ d }}</li> }
              </ul>
            </article>
          }
        </div>
      </div>
    </section>

    <section class="section alt" id="supply">
      <div class="container">
        <h2>Material we supply</h2>
        <p class="sub">Graded recycled material for manufacturers and processors, available loose or baled.</p>
        <div class="chips" role="group" aria-label="Filter by category">
          @for (cat of categories(); track cat) {
            <button type="button" class="chip" [class.active]="cat === category()" [attr.aria-pressed]="cat === category()"
                    (click)="category.set(cat)">{{ cat }}</button>
          }
        </div>
        <div class="table-wrap">
          <table>
            <thead><tr><th scope="col">Material</th><th scope="col">Category</th><th scope="col">Description</th></tr></thead>
            <tbody>
              @for (p of products(); track p.name) {
                <tr><td>{{ p.name }}</td><td>{{ p.category }}</td><td>{{ p.description }}</td></tr>
              }
            </tbody>
          </table>
        </div>
        <p class="note">Need a regular supply? <a routerLink="/contact">Ask for a quote</a>.</p>
      </div>
    </section>
  `,
})
export class ServicesPage {
  protected readonly c = inject(CgService).data;
  protected readonly category = signal('All');
  protected readonly categories = computed(() => ['All', ...new Set(this.c().products.map((p) => p.category))]);
  protected readonly products = computed(() =>
    this.category() === 'All' ? this.c().products : this.c().products.filter((p) => p.category === this.category()),
  );
}
