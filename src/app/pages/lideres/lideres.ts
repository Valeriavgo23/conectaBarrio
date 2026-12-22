import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { LideresService } from '../../services/lideres.service';

@Component({
  selector: 'app-lideres-page',
  template: `
    <section class="page" aria-labelledby="page-title">
      <header class="page-heading">
        <p class="eyebrow">Personas que hacen comunidad</p>
        <h1 id="page-title">Líderes comunitarios</h1>
        <p class="lead">Conoce a las personas que pueden ayudar a impulsar las iniciativas.</p>
      </header>

      @if (state(); as currentState) {
        @if (currentState.status === 'idle' || currentState.status === 'loading') {
          <div class="state-panel" role="status" aria-live="polite">
            <span class="spinner" aria-hidden="true"></span>
            <p>Cargando líderes...</p>
          </div>
        } @else if (currentState.status === 'error') {
          <div class="state-panel error-panel" role="alert">
            <h2>No pudimos cargar los líderes</h2>
            <p>Comprueba tu conexión e inténtalo de nuevo.</p>
            <button class="button" type="button" (click)="retry()">Reintentar</button>
          </div>
        } @else if (currentState.lideres.length === 0) {
          <div class="state-panel" role="status">
            <h2>Aún no hay líderes disponibles</h2>
            <p>Cuando haya perfiles disponibles, aparecerán en esta sección.</p>
          </div>
        } @else {
          <div class="leaders-grid">
            @for (lider of currentState.lideres; track lider.id) {
              <article class="leader-card">
                <div class="avatar" aria-hidden="true">{{ initials(lider.name) }}</div>
                <div class="leader-info">
                  <h2>{{ lider.name }}</h2>
                  <p class="location">{{ lider.address.city }}</p>
                  <p class="organization">{{ lider.company.name }}</p>
                  <a [href]="'mailto:' + lider.email">{{ lider.email }}</a>
                </div>
              </article>
            }
          </div>
        }
      }
    </section>
  `,
  styles: `
    .page {
      padding: 0.5rem 0 2rem;
    }

    .page-heading {
      margin-bottom: 2rem;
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
      max-width: 680px;
    }

    .leaders-grid {
      display: grid;
      gap: 1rem;
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .leader-card {
      align-items: flex-start;
      background: #fff;
      border: 1px solid #e2eae4;
      border-radius: 0.9rem;
      display: flex;
      gap: 1rem;
      min-width: 0;
      padding: 1.25rem;
    }

    .avatar {
      align-items: center;
      background: #e8f3ed;
      border-radius: 50%;
      color: #216443;
      display: flex;
      flex: 0 0 3rem;
      font-size: 0.9rem;
      font-weight: 750;
      height: 3rem;
      justify-content: center;
    }

    .leader-info {
      min-width: 0;
    }

    .leader-info h2 {
      color: #233d31;
      font-size: 1.05rem;
      margin: 0;
      overflow-wrap: anywhere;
    }

    .location {
      color: #347553;
      font-size: 0.88rem;
      font-weight: 650;
      margin: 0.25rem 0 0;
    }

    .organization {
      color: #5d6d64;
      margin: 0.45rem 0;
    }

    .leader-info a {
      color: #216443;
      font-size: 0.9rem;
      overflow-wrap: anywhere;
      text-underline-offset: 0.2rem;
    }

    .leader-info a:focus-visible,
    .button:focus-visible {
      border-radius: 0.35rem;
      outline: 3px solid #80bd9a;
      outline-offset: 3px;
    }

    .state-panel {
      align-items: center;
      background: #fff;
      border: 1px solid #e2eae4;
      border-radius: 0.9rem;
      display: flex;
      flex-direction: column;
      justify-content: center;
      min-height: 220px;
      padding: 2rem;
      text-align: center;
    }

    .state-panel h2 {
      color: #233d31;
      font-size: 1.2rem;
      margin: 0;
    }

    .state-panel p {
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

    .spinner {
      animation: spin 800ms linear infinite;
      border: 3px solid #e2eee6;
      border-radius: 50%;
      border-top-color: #347553;
      height: 2rem;
      width: 2rem;
    }

    .button {
      background: #216443;
      border: 0;
      border-radius: 0.65rem;
      color: #fff;
      cursor: pointer;
      font: inherit;
      font-size: 0.9rem;
      font-weight: 650;
      min-height: 2.7rem;
      padding: 0.65rem 0.95rem;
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

    @media (max-width: 700px) {
      .leaders-grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class LideresPage implements OnInit {
  private readonly lideresService = inject(LideresService);

  protected readonly state = this.lideresService.state;

  ngOnInit(): void {
    this.lideresService.loadLideres();
  }

  protected retry(): void {
    this.lideresService.loadLideres();
  }

  protected initials(name: string): string {
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join('')
      .toLocaleUpperCase();
  }
}
