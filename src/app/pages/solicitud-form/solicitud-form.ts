import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Solicitud, SolicitudInput } from '../../models/solicitud.model';
import { LideresService } from '../../services/lideres.service';
import { SolicitudesService } from '../../services/solicitudes.service';

const nonBlankValidator: ValidatorFn = (control) =>
  typeof control.value === 'string' && control.value.trim().length > 0 ? null : { required: true };

@Component({
  selector: 'app-solicitud-form-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page" aria-labelledby="page-title">
      <header class="page-heading">
        <p class="eyebrow">Participa</p>
        <h1 id="page-title">Nueva solicitud</h1>
        <p class="lead">Cuéntanos qué necesita tu comunidad y quién lidera la iniciativa.</p>
      </header>

      @if (leadersState(); as currentLeadersState) {
        @if (currentLeadersState.status === 'idle' || currentLeadersState.status === 'loading') {
          <div class="state-panel" role="status" aria-live="polite">
            <span class="spinner" aria-hidden="true"></span>
            <p>Cargando líderes...</p>
          </div>
        } @else if (currentLeadersState.status === 'error') {
          <div class="state-panel error-panel" role="alert">
            <h2>No pudimos cargar los líderes</h2>
            <p>Necesitamos la lista de líderes para registrar una solicitud.</p>
            <button class="button button-primary" type="button" (click)="retryLeaders()">
              Reintentar
            </button>
          </div>
        } @else if (currentLeadersState.lideres.length === 0) {
          <div class="state-panel" role="status">
            <h2>No hay líderes disponibles</h2>
            <p>Por ahora no es posible enviar una solicitud.</p>
          </div>
        } @else {
          @if (createdSolicitud(); as created) {
            <div class="success-panel" role="status" aria-live="polite">
              <h2>Solicitud enviada</h2>
              <p>
                JSONPlaceholder acepta el envío, pero no guarda los datos. Esta solicitud estará
                disponible mientras la aplicación siga abierta y se perderá al recargar la página.
              </p>
              <a class="details-link" [routerLink]="['/solicitudes', created.id]">
                Ver la solicitud
              </a>
            </div>
          }

          @if (submissionStatus() === 'error') {
            <div class="error-message" role="alert">
              No se pudo enviar la solicitud. Comprueba tu conexión e inténtalo de nuevo.
            </div>
          }

          <form class="request-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="field">
              <label for="leader">Líder comunitario <span aria-hidden="true">*</span></label>
              <select
                id="leader"
                formControlName="userId"
                required
                [attr.aria-describedby]="
                  form.controls.userId.touched && form.controls.userId.hasError('required')
                    ? 'leader-hint leader-error'
                    : 'leader-hint'
                "
                [attr.aria-invalid]="
                  form.controls.userId.touched && form.controls.userId.hasError('required')
                    ? 'true'
                    : null
                "
              >
                <option [ngValue]="null">Selecciona un líder</option>
                @for (lider of currentLeadersState.lideres; track lider.id) {
                  <option [ngValue]="lider.id">{{ lider.name }} · {{ lider.address.city }}</option>
                }
              </select>
              <p class="field-hint" id="leader-hint">Elige quién acompaña esta iniciativa.</p>
              @if (form.controls.userId.touched && form.controls.userId.hasError('required')) {
                <p class="field-error" id="leader-error">Selecciona un líder.</p>
              }
            </div>

            <div class="field">
              <label for="title">Título <span aria-hidden="true">*</span></label>
              <input
                id="title"
                type="text"
                formControlName="title"
                required
                autocomplete="off"
                [attr.aria-describedby]="
                  form.controls.title.touched && form.controls.title.invalid ? 'title-error' : null
                "
                [attr.aria-invalid]="
                  form.controls.title.touched && form.controls.title.invalid ? 'true' : null
                "
              />
              @if (form.controls.title.touched && form.controls.title.invalid) {
                <p class="field-error" id="title-error">Escribe un título para la solicitud.</p>
              }
            </div>

            <div class="field">
              <label for="description">Descripción <span aria-hidden="true">*</span></label>
              <textarea
                id="description"
                rows="5"
                formControlName="body"
                required
                [attr.aria-describedby]="
                  form.controls.body.touched && form.controls.body.invalid
                    ? 'description-error'
                    : null
                "
                [attr.aria-invalid]="
                  form.controls.body.touched && form.controls.body.invalid ? 'true' : null
                "
              ></textarea>
              @if (form.controls.body.touched && form.controls.body.invalid) {
                <p class="field-error" id="description-error">
                  Escribe una descripción para la solicitud.
                </p>
              }
            </div>

            <p class="required-note">Los campos marcados con * son obligatorios.</p>
            <button
              class="button button-primary submit-button"
              type="submit"
              [disabled]="submissionStatus() === 'submitting'"
            >
              {{ submissionStatus() === 'submitting' ? 'Enviando...' : 'Enviar solicitud' }}
            </button>
          </form>
        }
      }
    </section>
  `,
  styles: `
    .page {
      margin: 0 auto;
      max-width: 760px;
      padding: 0.5rem 0 2rem;
    }

    .page-heading {
      margin-bottom: 1.75rem;
    }

    .eyebrow {
      color: #347553;
      font-size: 0.76rem;
      font-weight: 750;
      letter-spacing: 0.11em;
      margin: 0;
      text-transform: uppercase;
    }

    h1 {
      color: #183c32;
      font-size: clamp(2rem, 4vw, 3rem);
      letter-spacing: -0.04em;
      line-height: 1.12;
      margin: 0.65rem 0;
    }

    .lead {
      color: #52635c;
      font-size: 1.05rem;
      line-height: 1.7;
      margin: 0;
    }

    .request-form,
    .success-panel,
    .state-panel {
      background: #fff;
      border: 1px solid #e2eae4;
      border-radius: 0.9rem;
      padding: clamp(1.25rem, 4vw, 2rem);
    }

    .request-form {
      display: grid;
      gap: 1.25rem;
    }

    .field {
      display: grid;
      gap: 0.45rem;
    }

    .field label {
      color: #35483e;
      font-size: 0.92rem;
      font-weight: 650;
    }

    .field label span {
      color: #a34032;
    }

    .field input,
    .field select,
    .field textarea {
      background: #fff;
      border: 1px solid #cedbd2;
      border-radius: 0.6rem;
      color: #23352d;
      min-height: 2.9rem;
      padding: 0.7rem 0.8rem;
      width: 100%;
    }

    .field textarea {
      min-height: 8rem;
      resize: vertical;
    }

    .field input:focus-visible,
    .field select:focus-visible,
    .field textarea:focus-visible {
      border-color: #347553;
      outline: 3px solid rgb(128 189 154 / 35%);
    }

    .field-hint,
    .required-note {
      color: #65756d;
      font-size: 0.82rem;
      margin: 0;
    }

    .field-error {
      color: #a34032;
      font-size: 0.84rem;
      margin: 0;
    }

    .button {
      border: 1px solid transparent;
      border-radius: 0.65rem;
      cursor: pointer;
      font: inherit;
      font-size: 0.92rem;
      font-weight: 650;
      min-height: 2.85rem;
      padding: 0.7rem 1rem;
    }

    .button-primary {
      background: #216443;
      color: #fff;
    }

    .button-primary:hover:not(:disabled) {
      background: #184d33;
    }

    .button:disabled {
      cursor: wait;
      opacity: 0.7;
    }

    .button:focus-visible,
    .details-link:focus-visible {
      border-radius: 0.35rem;
      outline: 3px solid #80bd9a;
      outline-offset: 3px;
    }

    .submit-button {
      justify-self: start;
      min-width: 11rem;
    }

    .state-panel {
      align-items: center;
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-height: 220px;
      text-align: center;
    }

    .state-panel h2,
    .success-panel h2 {
      color: #233d31;
      font-size: 1.2rem;
      margin: 0;
    }

    .state-panel p,
    .success-panel p {
      color: #5d6d64;
      line-height: 1.6;
      margin: 0.5rem 0 1rem;
    }

    .error-panel {
      border-color: #efd3cd;
    }

    .error-panel h2 {
      color: #8a382b;
    }

    .success-panel {
      border-color: #c7dfce;
      margin-bottom: 1rem;
    }

    .success-panel p {
      margin-bottom: 0.8rem;
    }

    .error-message {
      background: #fff4f1;
      border: 1px solid #efd3cd;
      border-radius: 0.65rem;
      color: #8a382b;
      line-height: 1.5;
      margin-bottom: 1rem;
      padding: 0.85rem 1rem;
    }

    .details-link {
      color: #216443;
      font-weight: 700;
      text-underline-offset: 0.2rem;
    }

    .spinner {
      animation: spin 800ms linear infinite;
      border: 3px solid #e2eee6;
      border-radius: 50%;
      border-top-color: #347553;
      height: 2rem;
      width: 2rem;
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .spinner {
        animation-duration: 1.8s;
      }
    }

    @media (max-width: 520px) {
      .submit-button {
        justify-self: stretch;
        width: 100%;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SolicitudFormPage implements OnInit {
  private readonly lideresService = inject(LideresService);
  private readonly solicitudesService = inject(SolicitudesService);

  protected readonly leadersState = this.lideresService.state;
  protected readonly submissionStatus = signal<'idle' | 'submitting' | 'error'>('idle');
  protected readonly createdSolicitud = signal<Solicitud | null>(null);
  protected readonly form = new FormGroup({
    userId: new FormControl<number | null>(null, Validators.required),
    title: new FormControl('', { nonNullable: true, validators: [nonBlankValidator] }),
    body: new FormControl('', { nonNullable: true, validators: [nonBlankValidator] }),
  });

  ngOnInit(): void {
    this.lideresService.loadLideres();
  }

  protected retryLeaders(): void {
    this.lideresService.loadLideres();
  }

  protected submit(): void {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      return;
    }

    const { userId, title, body } = this.form.getRawValue();
    if (userId === null) {
      return;
    }

    const input: SolicitudInput = {
      userId,
      title: title.trim(),
      body: body.trim(),
    };

    this.createdSolicitud.set(null);
    this.submissionStatus.set('submitting');
    this.solicitudesService.createSolicitud(input).subscribe({
      next: (solicitud) => {
        this.createdSolicitud.set(solicitud);
        this.submissionStatus.set('idle');
        this.form.reset({ userId: null, title: '', body: '' });
      },
      error: () => this.submissionStatus.set('error'),
    });
  }
}
