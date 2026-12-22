import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-home-page',
  imports: [RouterLink],
  template: `
    <section class="home-hero" aria-labelledby="home-title">
      <p class="eyebrow">Comunidad · colaboración · progreso</p>
      <h1 id="home-title">Un barrio mejor se construye en comunidad.</h1>
      <p class="lead">
        ConectaBarrio reúne las iniciativas vecinales y a las personas que las hacen posibles.
      </p>
      <div class="hero-actions">
        <a class="button button-primary" routerLink="/solicitudes">Explorar solicitudes</a>
        <a class="button button-secondary" routerLink="/solicitudes/nueva">
          Compartir una iniciativa
        </a>
      </div>
    </section>
  `,
  styles: `
    .home-hero {
      background:
        radial-gradient(ellipse at 90% 10%, rgb(206 231 215 / 60%), transparent 38%),
        linear-gradient(135deg, #fff 10%, #f0f6f1 100%);
      border: 1px solid #e4ece6;
      border-radius: 1.25rem;
      margin: 1rem auto;
      max-width: 900px;
      padding: clamp(2rem, 7vw, 5.5rem);
    }

    h1 {
      color: #183c32;
      font-size: clamp(2.5rem, 6vw, 4.6rem);
      letter-spacing: -0.055em;
      line-height: 1.05;
      margin: 1rem 0;
      max-width: 720px;
    }

    .lead {
      color: #52635c;
      font-size: clamp(1.05rem, 2vw, 1.2rem);
      line-height: 1.7;
      margin: 0;
      max-width: 620px;
    }

    .hero-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 0.75rem;
      margin-top: 2rem;
    }

    .button {
      align-items: center;
      border: 1px solid transparent;
      border-radius: 0.7rem;
      display: inline-flex;
      font-size: 0.95rem;
      font-weight: 650;
      justify-content: center;
      min-height: 2.9rem;
      padding: 0.7rem 1rem;
      text-decoration: none;
      transition:
        background-color 140ms ease,
        border-color 140ms ease,
        transform 140ms ease;
    }

    .button:hover {
      transform: translateY(-1px);
    }

    .button:focus-visible {
      outline: 3px solid #80bd9a;
      outline-offset: 3px;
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
      border-color: #d8e4dc;
      color: #285c41;
    }

    .button-secondary:hover {
      background: #f5faf6;
      border-color: #a9c9b4;
    }

    @media (max-width: 480px) {
      .hero-actions,
      .button {
        width: 100%;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.Eager,
})
export class HomePage {}
