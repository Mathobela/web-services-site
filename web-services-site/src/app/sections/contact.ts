import { HttpErrorResponse } from '@angular/common/http';
import { CurrencyPipe } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { SiteService } from '../site.service';

type FormState = 'idle' | 'sending' | 'sent' | 'error';

@Component({
  selector: 'app-contact',
  imports: [ReactiveFormsModule, CurrencyPipe],
  template: `
    <section id="contact" class="section">
      <div class="container narrow">
        <h2>Get a free quote</h2>
        <p class="sub">Tell me about your project and I will reply within one business day.</p>

        @if (state() === 'sent') {
          <div class="card success" role="status">
            <h3>Thank you, your request was sent.</h3>
            <p>I will get back to you at the email address you provided.</p>
            <button type="button" class="btn btn-outline" (click)="reset()">Send another</button>
          </div>
        } @else {
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <label>Name
              <input type="text" formControlName="name" autocomplete="name" [attr.aria-invalid]="invalid('name')">
              @if (invalid('name')) { <span class="field-error">Please enter your name.</span> }
              @if (serverErrors()['name']; as e) { <span class="field-error">{{ e }}</span> }
            </label>
            <label>Email
              <input type="email" formControlName="email" autocomplete="email" [attr.aria-invalid]="invalid('email')">
              @if (invalid('email')) { <span class="field-error">Please enter a valid email address.</span> }
              @if (serverErrors()['email']; as e) { <span class="field-error">{{ e }}</span> }
            </label>
            <label>Package
              <select formControlName="plan">
                @for (o of planOptions(); track o) { <option [value]="o">{{ o }}</option> }
              </select>
            </label>
            @if (site.selectedEstimate(); as est) {
              <p class="hint">Your estimate of {{ est | currency: 'ZAR' : 'symbol-narrow' : '1.0-0' }} will be included.</p>
            }
            <label>Project details
              <textarea rows="5" formControlName="message" [attr.aria-invalid]="invalid('message')"></textarea>
              @if (invalid('message')) { <span class="field-error">Please write at least 10 characters.</span> }
              @if (serverErrors()['message']; as e) { <span class="field-error">{{ e }}</span> }
            </label>
            <!-- Honeypot: hidden from people, bots fill it in. -->
            <input class="hp" type="text" formControlName="website" tabindex="-1" autocomplete="off" aria-hidden="true">

            <button type="submit" class="btn" [disabled]="state() === 'sending'">
              {{ state() === 'sending' ? 'Sending…' : 'Send message' }}
            </button>
            @if (state() === 'error') {
              <p class="field-error" role="alert">{{ errorMessage() }}</p>
            }
          </form>
        }
      </div>
    </section>
  `,
})
export class Contact {
  protected readonly site = inject(SiteService);
  private readonly fb = inject(FormBuilder).nonNullable;

  protected readonly state = signal<FormState>('idle');
  protected readonly errorMessage = signal('');
  protected readonly serverErrors = signal<Record<string, string>>({});

  protected readonly planOptions = computed(() => [
    'Not sure yet',
    'Custom',
    ...(this.site.content()?.packages.map((p) => p.name) ?? []),
  ]);

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    plan: ['Not sure yet'],
    message: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(3000)]],
    website: [''],
  });

  constructor() {
    // Keep the package field in sync with buttons clicked elsewhere on the page.
    effect(() => this.form.controls.plan.setValue(this.site.selectedPlan()));
  }

  protected invalid(name: 'name' | 'email' | 'message'): boolean {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  protected submit(): void {
    this.serverErrors.set({});
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.state.set('sending');
    const v = this.form.getRawValue();
    this.site.submitQuote({ ...v, estimate: this.site.selectedEstimate() }).subscribe({
      next: () => this.state.set('sent'),
      error: (err: HttpErrorResponse) => {
        if (err.status === 422 && err.error?.errors) this.serverErrors.set(err.error.errors);
        this.errorMessage.set(
          err.status === 429
            ? 'Too many requests. Please try again later.'
            : err.status === 422
              ? 'Please correct the highlighted fields.'
              : 'Sorry, something went wrong. Please try again or email me directly.',
        );
        this.state.set('error');
      },
    });
  }

  protected reset(): void {
    this.form.reset({ plan: 'Not sure yet' });
    this.site.selectedPlan.set('Not sure yet');
    this.site.selectedEstimate.set(null);
    this.state.set('idle');
  }
}
