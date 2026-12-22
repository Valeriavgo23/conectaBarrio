import {
  DestroyRef,
  ChangeDetectionStrategy,
  Component,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { catchError, map, merge, of, startWith, Subject, switchMap } from 'rxjs';
import { Solicitud } from '../../models/solicitud.model';
import { SolicitudesService } from '../../services/solicitudes.service';

type SolicitudDetailState =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'not-found' }
  | { status: 'success'; solicitud: Solicitud };

@Component({
  selector: 'app-solicitud-detail-page',
  imports: [RouterLink],
  template: `
    <section class="page" aria-labelledby="page-title">
      @if (state(); as currentState) {
        @if (currentState.status === 'loading') {
          <div class="state-panel" role="status" aria-live="polite">
            <span class="spinner" aria-hidden="true"></span>
            <p>Cargando solicitud...</p>
          </div>
        } @else if (currentState.status === 'error') {
          <div class="state-panel error-panel" role="alert">
            <p class="eyebrow">No fue posible completar la consulta</p>
            <h1 id="page-title">Ocurrió un error</h1>
            <p>Comprueba tu conexión e inténtalo de nuevo.</p>
            <button class="button button-primary" type="button" (click)="retry()">
              Reintentar
            </button>
          </div>
        } @else if (currentState.status === 'not-found') {
          <div class="state-panel" role="status">
            <p class="eyebrow">Solicitud vecinal</p>
            <h1 id="page-title">Solicitud no encontrada</h1>
            <p>El identificador no es válido o la solicitud no está disponible.</p>
            <a class="button button-secondary" routerLink="/solicitudes"> Volver a solicitudes </a>
          </div>
        } @else {
          <article class="detail-card">
            <a class="back-link" routerLink="/solicitudes">← Volver a solicitudes</a>
            <p class="eyebrow">Solicitud vecinal · #{{ currentState.solicitud.id }}</p>
            <h1 id="page-title">{{ currentState.solicitud.title }}</h1>
            <p class="description">{{ currentState.solicitud.body }}</p>
            <p class="author">Compartida por líder #{{ currentState.solicitud.userId }}</p>
          </article>
        }
      }
    </section>
  `,
  styles: `
    .page {
      margin: 0 auto;
      max-width: 850px;
      padding: 0.5rem 0 2rem;
    }

    .detail-card,
    .state-panel {
      background: #fff;
      border: 1px solid #e2eae4;
      border-radius: 1rem;
      padding: clamp(1.5rem, 5vw, 3rem);
    }

    .back-link {
      color: #216443;
      display: inline-block;
      font-size: 0.9rem;
      font-weight: 650;
      margin-bottom: 2.5rem;
      text-decoration: none;
    }

    .back-link:hover {
      text-decoration: underline;
      text-underline-offset: 0.2rem;
    }

    .eyebrow {
      color: #347553;
      font-size: 0.76rem;
      font-weight: 750;
      letter-spacing: 0.11em;
      margin: 0 0 0.8rem;
      text-transform: uppercase;
    }

    h1 {
      color: #183c32;
      font-size: clamp(2rem, 4vw, 3rem);
      letter-spacing: -0.04em;
      line-height: 1.15;
      margin: 0;
      overflow-wrap: anywhere;
    }

    .description {
      color: #465a4d;
      font-size: 1.1rem;
      line-height: 1.8;
      margin: 1.5rem 0;
      white-space: pre-line;
    }

    .author {
      border-top: 1px solid #e6ece8;
      color: #65756d;
      font-size: 0.9rem;
      margin: 0;
      padding-top: 1rem;
    }

    .state-panel {
      align-items: center;
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-height: 260px;
      text-align: center;
    }

    .state-panel h1 {
      font-size: clamp(1.75rem, 4vw, 2.5rem);
    }

    .state-panel > p:not(.eyebrow) {
      color: #5d6d64;
      line-height: 1.6;
      margin: 0.65rem 0 1rem;
    }

    .error-panel {
      border-color: #efd3cd;
    }

    .error-panel h1 {
      color: #8a382b;
    }

    .spinner {
      animation: spin 800ms linear infinite;
      border: 3px solid #e2eee6;
      border-radius: 50%;
      border-top-color: #347553;
      height: 2rem;
      width: 2rem;
    }

    .button {
      align-items: center;
      border: 1px solid transparent;
      border-radius: 0.65rem;
      display: inline-flex;
      font-size: 0.9rem;
      font-weight: 650;
      justify-content: center;
      min-height: 2.7rem;
      padding: 0.65rem 0.95rem;
      text-decoration: none;
    }

    .button-primary {
      background: #216443;
      color: #fff;
    }

    .button-secondary {
      background: #fff;
      border-color: #cedbd2;
      color: #285c41;
    }

    .button:focus-visible,
    .back-link:focus-visible {
      border-radius: 0.35rem;
      outline: 3px solid #80bd9a;
      outline-offset: 3px;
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
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SolicitudDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  private readonly solicitudesService = inject(SolicitudesService);
  private readonly retries = new Subject<string | null>();

  protected readonly state = signal<SolicitudDetailState>({ status: 'loading' });

  ngOnInit(): void {
    merge(this.route.paramMap.pipe(map((params) => params.get('id'))), this.retries)
      .pipe(
        map(parseSolicitudId),
        switchMap((id) => {
          if (id === null) {
            return of<SolicitudDetailState>({ status: 'not-found' });
          }

          return this.solicitudesService.loadSolicitud(id).pipe(
            map((solicitud): SolicitudDetailState =>
              solicitud ? { status: 'success', solicitud } : { status: 'not-found' },
            ),
            startWith<SolicitudDetailState>({ status: 'loading' }),
            catchError((error: unknown) => of<SolicitudDetailState>({ status: 'error', error })),
          );
        }),
        takeUntilDestroyed(this.destroyRef),
      )
      .subscribe((state) => this.state.set(state));
  }

  protected retry(): void {
    this.retries.next(this.route.snapshot.paramMap.get('id'));
  }
}

function parseSolicitudId(value: string | null): number | null {
  if (value === null || !/^[1-9]\d*$/.test(value)) {
    return null;
  }

  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}
