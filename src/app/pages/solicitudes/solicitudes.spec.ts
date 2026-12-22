import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SolicitudesPage } from './solicitudes';

const POSTS_URL = 'https://jsonplaceholder.typicode.com/posts';

describe('SolicitudesPage', () => {
  let fixture: ComponentFixture<SolicitudesPage>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SolicitudesPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('loads and renders solicitudes from JSONPlaceholder', () => {
    fixture = TestBed.createComponent(SolicitudesPage);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
      'Cargando solicitudes',
    );

    const request = httpTestingController.expectOne(POSTS_URL);
    expect(request.request.method).toBe('GET');
    request.flush([
      {
        userId: 3,
        id: 12,
        title: 'mejorar el parque',
        body: 'Solicitamos más iluminación en el parque.',
      },
    ]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-solicitud-card').length).toBe(1);
    expect(fixture.nativeElement.querySelector('app-solicitud-card h2')?.textContent).toContain(
      'mejorar el parque',
    );
  });

  it('shows an error and retries the request', () => {
    fixture = TestBed.createComponent(SolicitudesPage);
    fixture.detectChanges();
    httpTestingController.expectOne(POSTS_URL).flush('error', {
      status: 503,
      statusText: 'Service Unavailable',
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'No pudimos cargar las solicitudes',
    );

    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    const retryRequest = httpTestingController.expectOne(POSTS_URL);
    expect(retryRequest.request.method).toBe('GET');
    retryRequest.flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.empty-panel')?.textContent).toContain(
      'Aún no hay solicitudes disponibles',
    );
  });

  it('filters locally by title and description and reports unmatched searches', () => {
    fixture = TestBed.createComponent(SolicitudesPage);
    fixture.detectChanges();
    httpTestingController.expectOne(POSTS_URL).flush([
      {
        userId: 3,
        id: 12,
        title: 'mejorar el parque',
        body: 'Solicitamos más iluminación en el parque.',
      },
      {
        userId: 4,
        id: 13,
        title: 'apoyo escolar',
        body: 'Buscamos voluntariado para tutorías.',
      },
    ]);
    fixture.detectChanges();

    const searchInput = fixture.nativeElement.querySelector(
      '#solicitud-search',
    ) as HTMLInputElement;
    searchInput.value = 'tutorías';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('app-solicitud-card').length).toBe(1);
    expect(fixture.nativeElement.querySelector('app-solicitud-card h2')?.textContent).toContain(
      'apoyo escolar',
    );

    searchInput.value = 'sin coincidencias';
    searchInput.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.empty-panel')?.textContent).toContain(
      'No encontramos coincidencias',
    );
  });

  it('shares priority changes and updates the derived counter', () => {
    fixture = TestBed.createComponent(SolicitudesPage);
    fixture.detectChanges();
    httpTestingController.expectOne(POSTS_URL).flush([
      {
        userId: 3,
        id: 12,
        title: 'mejorar el parque',
        body: 'Solicitamos más iluminación en el parque.',
      },
    ]);
    fixture.detectChanges();

    const priorityButton = fixture.nativeElement.querySelector(
      '.priority-button',
    ) as HTMLButtonElement;
    expect(fixture.nativeElement.querySelector('.priority-count')?.textContent).toContain(
      '0 priorizadas',
    );

    priorityButton.click();
    fixture.detectChanges();

    expect(priorityButton.getAttribute('aria-pressed')).toBe('true');
    expect(fixture.nativeElement.querySelector('.priority-count')?.textContent).toContain(
      '1 priorizada',
    );

    priorityButton.click();
    fixture.detectChanges();

    expect(priorityButton.getAttribute('aria-pressed')).toBe('false');
    expect(fixture.nativeElement.querySelector('.priority-count')?.textContent).toContain(
      '0 priorizadas',
    );
  });
});
