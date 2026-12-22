import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  OnInit,
  signal,
} from '@angular/core';
import { SolicitudCardComponent } from '../../shared/components/solicitud-card/solicitud-card';
import { SolicitudesService } from '../../services/solicitudes.service';

@Component({
  selector: 'app-solicitudes-page',
  imports: [SolicitudCardComponent],
  template: `
    <section class="page" aria-labelledby="page-title">
      <header class="page-heading">
        <p class="eyebrow">Comunidad vecinal</p>
        <h1 id="page-title">Solicitudes vecinales</h1>
        <p class="lead">Conoce las iniciativas compartidas por la comunidad.</p>
      </header>

      @if (state(); as currentState) {
        @if (currentState.status === 'loading') {
          <div class="state-panel" role="status" aria-live="polite">
            <span class="spinner" aria-hidden="true"></span>
            <p>Cargando solicitudes...</p>
          </div>
        } @else if (currentState.status === 'error') {
          <div class="state-panel error-panel" role="alert">
            <h2>No pudimos cargar las solicitudes</h2>
            <p>Comprueba tu conexión e inténtalo de nuevo.</p>
            <button class="button button-primary" type="button" (click)="retry()">
              Reintentar
            </button>
          </div>
        } @else if (currentState.solicitudes.length === 0) {
          <div class="state-panel empty-panel" role="status">
            <h2>Aún no hay solicitudes disponibles</h2>
            <p>Cuando haya nuevas iniciativas, aparecerán en esta sección.</p>
          </div>
        } @else {
          <div class="list-toolbar">
            <div class="search-field">
              <label for="solicitud-search">Buscar solicitudes</label>
              <input
                #searchInput
                id="solicitud-search"
                type="search"
                autocomplete="off"
                placeholder="Busca por título o descripción"
                [value]="searchTerm()"
                (input)="searchTerm.set(searchInput.value)"
              />
            </div>
            <div class="list-summary">
              <p class="results-count" aria-live="polite">
                {{ filteredSolicitudes().length }}
                {{ filteredSolicitudes().length === 1 ? 'resultado' : 'resultados' }}
              </p>
              <p class="priority-count">
                {{ priorityCount() }}
                {{ priorityCount() === 1 ? 'priorizada' : 'priorizadas' }}
              </p>
            </div>
          </div>

          @if (filteredSolicitudes().length === 0) {
            <div class="state-panel empty-panel" role="status">
              <h2>No encontramos coincidencias</h2>
              <p>Prueba con otras palabras en el título o la descripción.</p>
              <button class="button button-secondary" type="button" (click)="clearSearch()">
                Limpiar búsqueda
              </button>
            </div>
          } @else {
            <div class="solicitudes-grid">
              @for (solicitud of filteredSolicitudes(); track solicitud.id) {
                <app-solicitud-card
                  [solicitud]="solicitud"
                  [priorizada]="priorityIds().includes(solicitud.id)"
                  (priorityToggled)="togglePriority($event)"
                />
              }
            </div>
          }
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

    .list-toolbar {
      align-items: end;
      display: flex;
      gap: 1.5rem;
      justify-content: space-between;
      margin-bottom: 1.25rem;
    }

    .search-field {
      display: grid;
      gap: 0.45rem;
      max-width: 480px;
      width: 100%;
    }

    .search-field label {
      color: #35483e;
      font-size: 0.9rem;
      font-weight: 650;
    }

    .search-field input {
      background: #fff;
      border: 1px solid #cedbd2;
      border-radius: 0.65rem;
      color: #23352d;
      min-height: 2.9rem;
      padding: 0.7rem 0.85rem;
      width: 100%;
    }

    .search-field input:focus-visible {
      border-color: #347553;
      outline: 3px solid rgb(128 189 154 / 35%);
    }

    .results-count {
      color: #65756d;
      font-size: 0.9rem;
      margin: 0;
      white-space: nowrap;
    }

    .list-summary {
      align-items: flex-end;
      display: grid;
      gap: 0.35rem;
      justify-items: end;
    }

    .priority-count {
      color: #347553;
      font-size: 0.82rem;
      font-weight: 650;
      margin: 0;
      white-space: nowrap;
    }

    .solicitudes-grid {
      display: grid;
      gap: 1rem;
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }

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
      border: 1px solid transparent;
      border-radius: 0.65rem;
      cursor: pointer;
      font-size: 0.9rem;
      font-weight: 650;
      min-height: 2.7rem;
      padding: 0.65rem 0.95rem;
    }

    .button-primary {
      background: #216443;
      color: #fff;
    }

    .button-primary:hover {
      background: #184d33;
    }

    .button-secondary {
      background: #fff;
      border-color: #cedbd2;
      color: #285c41;
    }

    .button-secondary:hover {
      background: #f5faf6;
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

      .solicitud-card {
        transition: none;
      }
    }

    @media (max-width: 900px) {
      .solicitudes-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
    }

    @media (max-width: 600px) {
      .list-toolbar {
        align-items: stretch;
        flex-direction: column;
        gap: 0.7rem;
      }

      .results-count {
        margin: 0;
      }

      .solicitudes-grid {
        grid-template-columns: minmax(0, 1fr);
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SolicitudesPage implements OnInit {
  private readonly solicitudesService = inject(SolicitudesService);

  protected readonly state = this.solicitudesService.state;
  protected readonly priorityIds = this.solicitudesService.priorityIds;
  protected readonly priorityCount = this.solicitudesService.priorityCount;
  protected readonly searchTerm = signal('');
  protected readonly filteredSolicitudes = computed(() => {
    const currentState = this.state();
    if (currentState.status !== 'success') {
      return [];
    }

    const query = this.searchTerm().trim().toLocaleLowerCase();
    if (!query) {
      return currentState.solicitudes;
    }

    return currentState.solicitudes.filter(({ title, body }) =>
      `${title} ${body}`.toLocaleLowerCase().includes(query),
    );
  });

  ngOnInit(): void {
    this.solicitudesService.loadSolicitudes();
  }

  protected retry(): void {
    this.solicitudesService.loadSolicitudes();
  }

  protected clearSearch(): void {
    this.searchTerm.set('');
  }

  protected togglePriority(id: number): void {
    this.solicitudesService.togglePriority(id);
  }
}
