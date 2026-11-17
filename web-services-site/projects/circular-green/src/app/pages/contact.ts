import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CgService } from '../cg.service';

type State = 'idle' | 'sending' | 'sent' | 'error';
type Field = 'name' | 'email' | 'phone' | 'message';

@Component({
  selector: 'cg-contact',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page-head">
      <div class="container">
        <h1>Contact us</h1>
        <p class="lead">Questions about materials, prices or supply? Get in touch.</p>
      </div>
    </section>

    <section class="section">
      <div class="container two-col">
        <div class="card contact-card">
          <h2 class="h3">Get in touch</h2>
          <dl>
            <dt>Phone</dt><dd><a [href]="cg.telLink()">{{ c().business.phone }}</a></dd>
            <dt>WhatsApp</dt>
            <dd>
              @if (cg.whatsappLink(); as wa) {
                <a [href]="wa" target="_blank" rel="noopener">{{ c().business.whatsapp }}</a>
              } @else {
                {{ c().business.whatsapp }}
              }
            </dd>
            <dt>Email</dt><dd><a [href]="'mailto:' + c().business.email">{{ c().business.email }}</a></dd>
            <dt>Yard address</dt><dd>{{ c().business.address }}</dd>
            <dt>TikTok</dt><dd><a [href]="c().business.tiktok" target="_blank" rel="noopener">{{ c().business.tiktokHandle }}</a></dd>
          </dl>
          <h3 class="h4">Opening hours</h3>
          <ul class="hours">
            @for (h of c().business.hours; track h.days) { <li><span>{{ h.days }}</span><span>{{ h.time }}</span></li> }
          </ul>
          <h3 class="h4">Areas we collect from</h3>
          <p>{{ c().business.areas.join(', ') }}</p>
        </div>

        <div>
          @if (state() === 'sent') {
            <div class="card success" role="status">
              <h2 class="h3">Thank you, your message was sent.</h2>
              <p>We will reply to you by email.</p>
              <button type="button" class="btn btn-outline" (click)="reset()">Send another message</button>
            </div>
          } @else {
            <h2 class="h3">Send us a message</h2>
            <p class="small">Want to sell material? Use the <a routerLink="/sell">collection request form</a> instead.</p>
            <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
              <label>Your name
                <input type="text" formControlName="name" autocomplete="name" [attr.aria-invalid]="!!error('name')">
                @if (error('name'); as e) { <span class="field-error">{{ e }}</span> }
              </label>
              <label>Email
                <input type="email" formControlName="email" autocomplete="email" [attr.aria-invalid]="!!error('email')">
                @if (error('email'); as e) { <span class="field-error">{{ e }}</span> }
              </label>
              <label>Phone (optional)
                <input type="tel" formControlName="phone" autocomplete="tel" [attr.aria-invalid]="!!error('phone')">
                @if (error('phone'); as e) { <span class="field-error">{{ e }}</span> }
              </label>
              <label>Message
                <textarea rows="5" formControlName="message" [attr.aria-invalid]="!!error('message')"></textarea>
                @if (error('message'); as e) { <span class="field-error">{{ e }}</span> }
              </label>
              <input class="hp" type="text" formControlName="website" tabindex="-1" autocomplete="off" aria-hidden="true">
              <button type="submit" class="btn" [disabled]="state() === 'sending'">
                {{ state() === 'sending' ? 'Sending…' : 'Send message' }}
              </button>
              @if (state() === 'error') { <p class="field-error" role="alert">{{ errorMessage() }}</p> }
            </form>
          }
        </div>
      </div>
    </section>
  `,
})
export class ContactPage {
  protected readonly cg = inject(CgService);
  private readonly fb = inject(FormBuilder).nonNullable;
  protected readonly c = this.cg.data;

  protected readonly state = signal<State>('idle');
  protected readonly errorMessage = signal('');
  protected readonly serverErrors = signal<Record<string, string>>({});

  protected readonly form = this.fb.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(200)]],
    phone: ['', [Validators.maxLength(30), Validators.pattern(/^[+\d][\d\s()-]{5,}$/)]],
    message: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(3000)]],
    website: [''],
  });

  protected error(field: Field): string | null {
    const server = this.serverErrors()[field];
    if (server) return server;
    const ctrl = this.form.controls[field];
    if (!ctrl.invalid || !(ctrl.touched || ctrl.dirty)) return null;
    const messages: Record<Field, string> = {
      name: 'Please enter your name.',
      email: 'Please enter a valid email address.',
      phone: 'Enter a valid phone number.',
      message: 'Please write a short message (at least 5 characters).',
    };
    return messages[field];
  }

  protected submit(): void {
    this.serverErrors.set({});
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.state.set('sending');
    this.cg.submit({ type: 'contact', ...this.form.getRawValue() }).subscribe({
      next: () => this.state.set('sent'),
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
