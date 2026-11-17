import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CgService } from '../cg.service';

@Component({
  selector: 'cg-materials',
  imports: [RouterLink],
  template: `
    <section class="page-head">
      <div class="container">
        <h1>Materials we buy</h1>
        <p class="lead">Search for an item to see if we take it, and how to prepare it for the best price.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="toolbar">
          <label class="search">
            <span class="visually-hidden">Search materials</span>
            <input type="search" placeholder="Search, for example: milk bottle, cans, stretch wrap"
                   [value]="query()" (input)="onSearch($event)">
          </label>
          <div class="chips" role="group" aria-label="Filter by category">
            @for (cat of categories(); track cat) {
              <button type="button" class="chip" [class.active]="cat === category()" [attr.aria-pressed]="cat === category()"
                      (click)="category.set(cat)">{{ cat }}</button>
            }
          </div>
        </div>

        <p class="result-count" role="status">{{ results().length }} of {{ c().materials.length }} materials</p>

        @if (results().length === 0) {
          <div class="card center">
            <h2 class="h3">No match for "{{ query() }}"</h2>
            <p>We may still be able to help. <a routerLink="/contact">Ask us about it</a>.</p>
          </div>
        }

        <div class="grid grid-2">
          @for (m of results(); track m.id) {
            <article class="card material" [id]="m.id">
              <div class="material-head">
                <h2 class="h3">{{ m.name }}</h2>
                <span class="tag">{{ m.category }}</span>
              </div>
              <h3 class="h4">We accept</h3>
              <ul class="ticks">@for (e of m.examples; track e) { <li>{{ e }}</li> }</ul>
              <h3 class="h4">Not accepted</h3>
              <ul class="crosses">@for (n of m.notAccepted; track n) { <li>{{ n }}</li> }</ul>
              <h3 class="h4">How to prepare it</h3>
              <ul>@for (p of m.prep; track p) { <li>{{ p }}</li> }</ul>
              <a class="btn btn-outline" routerLink="/sell" [queryParams]="{ material: m.id }">Sell {{ m.name.toLowerCase() }}</a>
            </article>
          }
        </div>
      </div>
    </section>
  `,
})
export class MaterialsPage {
  protected readonly c = inject(CgService).data;
  protected readonly query = signal('');
  protected readonly category = signal('All');
  protected readonly categories = computed(() => ['All', ...new Set(this.c().materials.map((m) => m.category))]);

  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    return this.c().materials.filter((m) => {
      if (this.category() !== 'All' && m.category !== this.category()) return false;
      if (!q) return true;
      return [m.name, m.category, ...m.examples].some((text) => text.toLowerCase().includes(q));
    });
  });

  protected onSearch(e: Event): void {
    this.query.set((e.target as HTMLInputElement).value);
  }
}
