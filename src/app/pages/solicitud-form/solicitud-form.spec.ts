import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { SolicitudesService } from '../../services/solicitudes.service';
import { SolicitudFormPage } from './solicitud-form';

const USERS_URL = 'https://jsonplaceholder.typicode.com/users';
const POSTS_URL = 'https://jsonplaceholder.typicode.com/posts';

describe('SolicitudFormPage', () => {
  let fixture: ComponentFixture<SolicitudFormPage>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SolicitudFormPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('loads leaders and shows validation messages for required fields', () => {
    fixture = TestBed.createComponent(SolicitudFormPage);
    fixture.detectChanges();
    httpTestingController.expectOne(USERS_URL).flush([
      {
        id: 1,
        name: 'Leanne Graham',
        username: 'Bret',
        email: 'leanne@example.com',
        address: { city: 'Gwenborough' },
        company: { name: 'Romaguera-Crona' },
      },
    ]);
    fixture.detectChanges();

    (fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    const errors = fixture.nativeElement.querySelectorAll('.field-error');
    expect(errors.length).toBe(3);
    expect(fixture.nativeElement.textContent).toContain('Selecciona un líder.');
    expect(fixture.nativeElement.textContent).toContain('Escribe un título');
    expect(fixture.nativeElement.textContent).toContain('Escribe una descripción');
    httpTestingController.expectNone(POSTS_URL);
  });

  it('posts a valid solicitud and keeps it available for the current session', async () => {
    fixture = TestBed.createComponent(SolicitudFormPage);
    fixture.detectChanges();
    httpTestingController.expectOne(USERS_URL).flush([
      {
        id: 2,
        name: 'Ervin Howell',
        username: 'Antonette',
        email: 'ervin@example.com',
        address: { city: 'Wisokyburgh' },
        company: { name: 'Deckow-Crist' },
      },
    ]);
    fixture.detectChanges();

    const leaderSelect = fixture.nativeElement.querySelector('#leader') as HTMLSelectElement;
    leaderSelect.selectedIndex = 1;
    leaderSelect.dispatchEvent(new Event('change'));

    const titleInput = fixture.nativeElement.querySelector('#title') as HTMLInputElement;
    titleInput.value = '  Iluminar el parque  ';
    titleInput.dispatchEvent(new Event('input'));
    const descriptionInput = fixture.nativeElement.querySelector(
      '#description',
    ) as HTMLTextAreaElement;
    descriptionInput.value = '  Solicitamos iluminación para el parque.  ';
    descriptionInput.dispatchEvent(new Event('input'));

    (fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    const postRequest = httpTestingController.expectOne(POSTS_URL);
    expect(postRequest.request.method).toBe('POST');
    expect(postRequest.request.body).toEqual({
      userId: 2,
      title: 'Iluminar el parque',
      body: 'Solicitamos iluminación para el parque.',
    });
    postRequest.flush({
      userId: 2,
      id: 101,
      title: 'Iluminar el parque',
      body: 'Solicitamos iluminación para el parque.',
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.success-panel')?.textContent).toContain(
      'se perderá al recargar',
    );

    const solicitudesService = TestBed.inject(SolicitudesService);
    solicitudesService.loadSolicitudes();
    httpTestingController
      .expectOne(POSTS_URL)
      .flush([{ userId: 1, id: 1, title: 'Solicitud existente', body: 'Ya estaba en la API.' }]);
    const state = solicitudesService.state();
    expect(state.status).toBe('success');
    if (state.status === 'success') {
      expect(state.solicitudes.map((solicitud) => solicitud.id)).toEqual([1, 101]);
    }

    const sessionSolicitud = await firstValueFrom(solicitudesService.loadSolicitud(101));
    expect(sessionSolicitud?.title).toBe('Iluminar el parque');
    httpTestingController.expectNone(`${POSTS_URL}/101`);
  });

  it('shows an error when JSONPlaceholder rejects a submission', () => {
    fixture = TestBed.createComponent(SolicitudFormPage);
    fixture.detectChanges();
    httpTestingController.expectOne(USERS_URL).flush([
      {
        id: 2,
        name: 'Ervin Howell',
        username: 'Antonette',
        email: 'ervin@example.com',
        address: { city: 'Wisokyburgh' },
        company: { name: 'Deckow-Crist' },
      },
    ]);
    fixture.detectChanges();

    const leaderSelect = fixture.nativeElement.querySelector('#leader') as HTMLSelectElement;
    leaderSelect.selectedIndex = 1;
    leaderSelect.dispatchEvent(new Event('change'));
    const titleInput = fixture.nativeElement.querySelector('#title') as HTMLInputElement;
    titleInput.value = 'Iluminar el parque';
    titleInput.dispatchEvent(new Event('input'));
    const descriptionInput = fixture.nativeElement.querySelector(
      '#description',
    ) as HTMLTextAreaElement;
    descriptionInput.value = 'Solicitamos iluminación.';
    descriptionInput.dispatchEvent(new Event('input'));
    (fixture.nativeElement.querySelector('button[type="submit"]') as HTMLButtonElement).click();
    fixture.detectChanges();

    httpTestingController.expectOne(POSTS_URL).flush('error', {
      status: 503,
      statusText: 'Service Unavailable',
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'No se pudo enviar la solicitud',
    );
  });
});
