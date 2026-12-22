import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Solicitud, SolicitudInput } from '../models/solicitud.model';
import { SolicitudesService } from './solicitudes.service';

const POSTS_URL = 'https://jsonplaceholder.typicode.com/posts';

describe('SolicitudesService', () => {
  let service: SolicitudesService;
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(SolicitudesService);
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('adds successful POST responses to the current session and preserves them after loading', () => {
    const firstInput: SolicitudInput = {
      userId: 2,
      title: 'Iluminar el parque',
      body: 'Solicitamos iluminación para el parque.',
    };
    const secondInput: SolicitudInput = {
      userId: 3,
      title: 'Organizar tutorías',
      body: 'Buscamos apoyo para estudiantes.',
    };
    const created: Solicitud[] = [];

    service.createSolicitud(firstInput).subscribe((solicitud) => created.push(solicitud));
    const firstPost = httpTestingController.expectOne(POSTS_URL);
    expect(firstPost.request.method).toBe('POST');
    expect(firstPost.request.body).toEqual(firstInput);
    firstPost.flush({ ...firstInput, id: 101 });

    service.createSolicitud(secondInput).subscribe((solicitud) => created.push(solicitud));
    httpTestingController.expectOne(POSTS_URL).flush({ ...secondInput, id: 101 });

    expect(created.map((solicitud) => solicitud.id)).toEqual([101, 102]);

    service.loadSolicitudes();
    httpTestingController
      .expectOne(POSTS_URL)
      .flush([{ userId: 1, id: 1, title: 'Solicitud original', body: 'Publicada en la API.' }]);

    expect(service.state()).toEqual({
      status: 'success',
      solicitudes: [
        { userId: 1, id: 1, title: 'Solicitud original', body: 'Publicada en la API.' },
        { ...firstInput, id: 101 },
        { ...secondInput, id: 102 },
      ],
    });
  });

  it('returns a session-created solicitud without another API request', () => {
    const input: SolicitudInput = {
      userId: 2,
      title: 'Iluminar el parque',
      body: 'Solicitamos iluminación para el parque.',
    };
    let created: Solicitud | undefined;
    let retrieved: Solicitud | null | undefined;

    service.createSolicitud(input).subscribe((solicitud) => (created = solicitud));
    httpTestingController.expectOne(POSTS_URL).flush({ ...input, id: 101 });
    service.loadSolicitud(101).subscribe((solicitud) => (retrieved = solicitud));

    expect(retrieved).toEqual(created);
    httpTestingController.expectNone(`${POSTS_URL}/101`);
  });

  it('toggles priorities immutably and derives the count', () => {
    const initialPriorities = service.priorityIds();

    service.togglePriority(8);
    expect(service.priorityIds()).toEqual([8]);
    expect(service.priorityCount()).toBe(1);
    expect(initialPriorities).toEqual([]);

    service.togglePriority(8);
    expect(service.priorityIds()).toEqual([]);
    expect(service.priorityCount()).toBe(0);
  });
});
