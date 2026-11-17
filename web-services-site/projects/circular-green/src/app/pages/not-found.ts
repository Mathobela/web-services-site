import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'cg-not-found',
  imports: [RouterLink],
  template: `
    <section class="section">
      <div class="container narrow center">
        <h1>Page not found</h1>
        <p class="sub">The page you are looking for does not exist.</p>
        <a routerLink="/" class="btn">Go to the home page</a>
      </div>
    </section>
  `,
})
export class NotFoundPage {}
