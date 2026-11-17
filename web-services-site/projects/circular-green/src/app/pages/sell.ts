import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { startWith } from 'rxjs';
import { CgService } from '../cg.service';

type State = 'idle' | 'sending' | 'sent' | 'error';
type Field = 'materials' | 'quantity' | 'name' | 'email' | 'phone' | 'area' | 'preferredDate' | 'company' | 'message';

@Component({
  selector: 'cg-sell',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page-head">
      <div class="container">
        <h1>Sell your recyclables</h1>
        <p class="lead">Tell us what you have. We will reply with a price and arrange a collection or a drop-off.</p>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <h2>How we price material</h2>
        <p class="sub">Prices follow the market. Two things change what you get paid.</p>
        <div class="price-grid" role="list">
          @for (o of priceOptions; track o.key) {
            <div class="card price-option" role="listitem" [class.selected]="o.key === selectedOption()">
              <strong>{{ o.title }}</strong>
              <p>{{ o.text }}</p>
            </div>
          }
        </div>
      </div>
    </section>

    <section class="section alt" id="request">
      <div class="container narrow">
        @if (state() === 'sent') {
          <div class="card success" role="status">
            <h2>Thank you, we received your request.</h2>
            <p>We will contact you about {{ sentSummary() }} within one business day.</p>
            <button type="button" class="btn btn-outline" (click)="reset()">Send another request</button>
          </div>
        } @else {
          <h2>Request a price or collection</h2>
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <fieldset>
              <legend>How should the material reach us?</legend>
              <div class="radio-row">
                <label class="choice"><input type="radio" formControlName="service" value="collection"> Collect from my site</label>
                <label class="choice"><input type="radio" formControlName="service" value="delivery"> I will drop it off</label>
              </div>
            </fieldset>

            <fieldset>
              <legend>Materials</legend>
              <div class="check-grid">
                @for (m of c().materials; track m.id) {
                  <label class="choice">
                    <input type="checkbox" [checked]="form.controls.materials.value.includes(m.id)" (change)="toggleMaterial(m.id)">
                    {{ m.name }}
                  </label>
                }
              </div>
              @if (error('materials'); as e) { <span class="field-error">{{ e }}</span> }
            </fieldset>

            <div class="row">
              <label>How is it packed?
                <select formControlName="condition">
                  <option value="loose">Loose (bags or bulk)</option>
                  <option value="baled">Baled</option>
                  <option value="not-sure">Not sure</option>
                </select>
              </label>
              <label>Estimated quantity
                <span class="input-group">
                  <input type="number" min="0" step="any" inputmode="decimal" formControlName="quantity"
                         [attr.aria-invalid]="!!error('quantity')">
                  <select formControlName="unit" aria-label="Unit">
                    <option value="kg">kg</option>
                    <option value="tons">tons</option>
                  </select>
                </span>
                @if (error('quantity'); as e) { <span class="field-error">{{ e }}</span> }
              </label>
            </div>

            @if (form.controls.service.value === 'collection') {
              <div class="row">
                <label>Collection address or area
                  <input type="text" formControlName="area" autocomplete="street-address" [attr.aria-invalid]="!!error('area')">
                  @if (error('area'); as e) { <span class="field-error">{{ e }}</span> }
                </label>
                <label>Preferred collection date (optional)
                  <input type="date" formControlName="preferredDate" [min]="today">
                  @if (error('preferredDate'); as e) { <span class="field-error">{{ e }}</span> }
                </label>
              </div>
            }

            <div class="row">
              <label>Your name
                <input type="text" formControlName="name" autocomplete="name" [attr.aria-invalid]="!!error('name')">
                @if (error('name'); as e) { <span class="field-error">{{ e }}</span> }
              </label>
              <label>Company (optional)
                <input type="text" formControlName="company" autocomplete="organization">
                @if (error('company'); as e) { <span class="field-error">{{ e }}</span> }
              </label>
            </div>

            <div class="row">
              <label>Email
                <input type="email" formControlName="email" autocomplete="email" [attr.aria-invalid]="!!error('email')">
                @if (error('email'); as e) { <span class="field-error">{{ e }}</span> }
              </label>
              <label>Phone or WhatsApp (optional)
                <input type="tel" formControlName="phone" autocomplete="tel" [attr.aria-invalid]="!!error('phone')">
                @if (error('phone'); as e) { <span class="field-error">{{ e }}</span> }
              </label>
            </div>

            <label>Anything else we should know? (optional)
              <textarea rows="4" formControlName="message"></textarea>
              @if (error('message'); as e) { <span class="field-error">{{ e }}</span> }
            </label>

            <input class="hp" type="text" formControlName="website" tabindex="-1" autocomplete="off" aria-hidden="true">

            <button type="submit" class="btn" [disabled]="state() === 'sending'">
              {{ state() === 'sending' ? 'Sending…' : 'Send request' }}
            </button>
            @if (state() === 'error') { <p class="field-error" role="alert">{{ errorMessage() }}</p> }
            <p class="small">Prefer to talk? <a routerLink="/contact">See our contact details</a>.</p>
          </form>
        }
      </div>
    </section>
  `,
})
export class SellPage {
  private readonly cg = inject(CgService);
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly c = this.cg.data;
  protected readonly today = new Date().toISOString().slice(0, 10);

  protected readonly state = signal<State>('idle');
  protected readonly errorMessage = signal('');
  protected readonly serverErrors = signal<Record<string, string>>({});
  protected readonly sentSummary = signal('');

  protected readonly form = this.fb.group({
    service: this.fb.control<'collection' | 'delivery'>('collection'),
    materials: this.fb.control<string[]>([], Validators.required),
    condition: this.fb.control<'loose' | 'baled' | 'not-sure'>('not-sure'),
    quantity: this.fb.control<number | null>(null, [Validators.required, Validators.min(0.01), Validators.max(1_000_000)]),
    unit: this.fb.control<'kg' | 'tons'>('kg'),
    preferredDate: [''],
    area: [''],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    company: ['', Validators.maxLength(150)],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    phone: ['', [Validators.maxLength(30), Validators.pattern(/^[+\d][\d\s()-]{5,}$/)]],
    message: ['', Validators.maxLength(3000)],
    website: [''],
  });

  protected readonly priceOptions = [
    { key: 'loose-collection', title: 'Loose, collected', text: 'We collect loose material from your site.' },
    { key: 'loose-delivery', title: 'Loose, delivered', text: 'You bring loose material to our yard. Pays more than collected.' },
    { key: 'baled-collection', title: 'Baled, collected', text: 'We collect baled material. Baling earns a better price.' },
    { key: 'baled-delivery', title: 'Baled, delivered', text: 'You deliver baled material. This earns the best price.' },
  ];

  private readonly values = toSignal(this.form.valueChanges, { initialValue: this.form.getRawValue() });
  protected readonly selectedOption = computed(() => `${this.values().condition}-${this.values().service}`);

  constructor() {
    const material = inject(ActivatedRoute).snapshot.queryParamMap.get('material');
    if (material && this.c().materials.some((m) => m.id === material)) {
      this.form.controls.materials.setValue([material]);
    }

    // The address is only required when we collect.
    const service = this.form.controls.service;
    service.valueChanges.pipe(startWith(service.value), takeUntilDestroyed()).subscribe((s) => {
      const area = this.form.controls.area;
      area.setValidators(
        s === 'collection' ? [Validators.required, Validators.minLength(3), Validators.maxLength(200)] : [Validators.maxLength(200)],
      );
      area.updateValueAndValidity({ emitEvent: false });
    });
  }

  protected toggleMaterial(id: string): void {
    const ctrl = this.form.controls.materials;
    ctrl.setValue(ctrl.value.includes(id) ? ctrl.value.filter((m) => m !== id) : [...ctrl.value, id]);
    ctrl.markAsTouched();
  }

  protected error(field: Field): string | null {
    const server = this.serverErrors()[field];
    if (server) return server;
    const ctrl = this.form.controls[field];
    if (!ctrl.invalid || !(ctrl.touched || ctrl.dirty)) return null;
    const messages: Record<Field, string> = {
      materials: 'Choose at least one material.',
      quantity: 'Enter an estimated quantity.',
      name: 'Please enter your name.',
      email: 'Please enter a valid email address.',
      phone: 'Enter a valid phone number.',
      area: 'Enter the collection address or area.',
      preferredDate: 'Use a valid date.',
      company: 'Company name is too long.',
      message: 'Message is too long.',
    };
    return messages[field];
  }

  protected submit(): void {
    this.serverErrors.set({});
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    this.state.set('sending');
    this.cg.submit({ type: 'collection', ...v }).subscribe({
      next: () => {
        const names = v.materials.map((id) => this.cg.materialName(id).toLowerCase()).join(', ');
        this.sentSummary.set(`${v.quantity} ${v.unit} of ${names}`);
        this.state.set('sent');
      },
      error: (err: HttpErrorResponse) => {
        const { message, fields } = this.cg.describeError(err);
        this.serverErrors.set(fields);
        this.errorMessage.set(message);
        this.state.set('error');
      },
    });
  }

  protected reset(): void {
    this.form.reset();
    this.serverErrors.set({});
    this.state.set('idle');
  }
}
