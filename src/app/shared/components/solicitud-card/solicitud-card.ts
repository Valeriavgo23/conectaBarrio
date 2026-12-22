import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Solicitud } from '../../../models/solicitud.model';

@Component({
  selector: 'app-solicitud-card',
  imports: [RouterLink],
  template: `
    <article class="card">
      <p class="card-label">Iniciativa comunitaria</p>
      <h2>{{ solicitud().title }}</h2>
      <p class="description">{{ solicitud().body }}</p>
      <div class="actions">
        <a class="details-link" [routerLink]="['/solicitudes', solicitud().id]">
          Ver solicitud <span aria-hidden="true">→</span>
        </a>
        <button
          class="priority-button"
          [class.is-prioritized]="priorizada()"
          [attr.aria-pressed]="priorizada()"
          [attr.aria-label]="
            priorizada() ? 'Quitar de solicitudes prioritarias' : 'Marcar como prioritaria'
          "
          type="button"
          (click)="priorityToggled.emit(solicitud().id)"
        >
          <span aria-hidden="true">{{ priorizada() ? '★' : '☆' }}</span>
          {{ priorizada() ? 'Prioritaria' : 'Priorizar' }}
        </button>
      </div>
    </article>
  `,
  styles: `
    .card {
      background: #fff;
      border: 1px solid #e2eae4;
      border-radius: 0.9rem;
      display: flex;
      flex-direction: column;
      min-height: 230px;
      padding: 1.25rem;
      transition:
        border-color 150ms ease,
        box-shadow 150ms ease,
        transform 150ms ease;
    }

    .card:hover {
      border-color: #bfd5c6;
      box-shadow: 0 0.6rem 1.6rem rgb(30 65 46 / 7%);
      transform: translateY(-2px);
    }

    .card-label {
      color: #347553;
      font-size: 0.72rem;
      font-weight: 750;
      letter-spacing: 0.08em;
      margin: 0 0 0.65rem;
      text-transform: uppercase;
    }

    h2 {
      color: #233d31;
      font-size: 1.12rem;
      line-height: 1.4;
      margin: 0;
      overflow-wrap: anywhere;
    }

    .description {
      color: #5d6d64;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 3;
      line-clamp: 3;
      line-height: 1.6;
      margin: 0.65rem 0 1rem;
      overflow: hidden;
    }

    .actions {
      align-items: center;
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      justify-content: space-between;
      margin-top: auto;
    }

    .details-link {
      align-items: center;
      color: #216443;
      display: inline-flex;
      font-size: 0.9rem;
      font-weight: 700;
      gap: 0.4rem;
      text-decoration: none;
    }

    .details-link:hover {
      text-decoration: underline;
      text-underline-offset: 0.2rem;
    }

    .priority-button {
      align-items: center;
      background: #fff;
      border: 1px solid #cedbd2;
      border-radius: 0.55rem;
      color: #43594b;
      cursor: pointer;
      display: inline-flex;
      font-size: 0.82rem;
      font-weight: 650;
      gap: 0.35rem;
      min-height: 2.4rem;
      padding: 0.45rem 0.65rem;
    }

    .priority-button:hover,
    .priority-button.is-prioritized {
      background: #edf5f0;
      border-color: #a9c9b4;
      color: #216443;
    }

    .details-link:focus-visible,
    .priority-button:focus-visible {
      border-radius: 0.35rem;
      outline: 3px solid #80bd9a;
      outline-offset: 3px;
    }

    @media (prefers-reduced-motion: reduce) {
      .card {
        transition: none;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class SolicitudCardComponent {
  readonly solicitud = input.required<Solicitud>();
  readonly priorizada = input.required<boolean>();
  readonly priorityToggled = output<number>();
}
