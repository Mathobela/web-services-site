import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CgService } from '../cg.service';

@Component({
  selector: 'cg-about',
  imports: [RouterLink],
  template: `
    <section class="page-head">
      <div class="container">
        <h1>About Circular Green</h1>
        <p class="lead">{{ c().business.intro }}</p>
      </div>
    </section>

    <section class="section">
      <div class="container two-col">
        <div>
          <h2>Keeping material in the loop</h2>
          <p>In a circular economy, products are made, used, and then turned back into raw material for new products.
             Circular Green works in the middle of that loop. We take recyclables from the businesses that produce them,
             sort and bale them, and supply them to the manufacturers that reuse them.</p>
          <p>That means less waste in landfill, less demand for new raw material, and value for the businesses that recycle.</p>
        </div>
        <ol class="loop" aria-label="The recycling loop">
          <li>Businesses separate recyclables</li>
          <li>We collect, or they drop off</li>
          <li>We sort, grade and bale</li>
          <li>Manufacturers make new products</li>
        </ol>
      </div>
    </section>

    <section class="section alt">
      <div class="container">
        <h2>What we stand for</h2>
        <div class="grid grid-3">
          @for (v of c().values; track v.title) {
            <article class="card"><h3>{{ v.title }}</h3><p>{{ v.text }}</p></article>
          }
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container center">
        <h2>Work with us</h2>
        <p class="sub">Whether you produce recyclables or need recycled material, we would like to hear from you.</p>
        <div class="actions center-actions">
          <a routerLink="/sell" class="btn">Sell your recyclables</a>
          <a routerLink="/contact" class="btn btn-outline">Contact us</a>
        </div>
      </div>
    </section>
  `,
})
export class AboutPage {
  protected readonly c = inject(CgService).data;
}
