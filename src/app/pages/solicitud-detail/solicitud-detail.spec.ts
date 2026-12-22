import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SolicitudDetailPage } from './solicitud-detail';

const POSTS_URL = 'https://jsonplaceholder.typicode.com/posts';

describe('SolicitudDetailPage', () => {
  let httpTestingController: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [SolicitudDetailPage],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([{ path: 'solicitudes/:id', component: SolicitudDetailPage }]),
      ],
    });
    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('loads and displays a solicitud with a valid id', async () => {
    const harness = await RouterTestingHarness.create('/solicitudes/42');
    const request = httpTestingController.expectOne(`${POSTS_URL}/42`);
    expect(request.request.method).toBe('GET');
    request.flush({
      userId: 3,
      id: 42,
      title: 'mejorar el parque',
      body: 'Solicitamos más iluminación.',
    });
    harness.detectChanges();

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain(
      'mejorar el parque',
    );
    expect(harness.routeNativeElement?.textContent).toContain('Solicitamos más iluminación.');
  });

  it('rejects an invalid route id without requesting the API', async () => {
    const harness = await RouterTestingHarness.create('/solicitudes/0');
    harness.detectChanges();

    expect(harness.routeNativeElement?.textContent).toContain('Solicitud no encontrada');
    httpTestingController.expectNone(`${POSTS_URL}/0`);
  });

  it('shows not found and retries a failed request', async () => {
    const harness = await RouterTestingHarness.create('/solicitudes/9999');
    httpTestingController.expectOne(`${POSTS_URL}/9999`).flush(null, {
      status: 404,
      statusText: 'Not Found',
    });
    harness.detectChanges();
    expect(harness.routeNativeElement?.textContent).toContain('Solicitud no encontrada');

    await TestBed.inject(Router).navigateByUrl('/solicitudes/42');
    const failedRequest = httpTestingController.expectOne(`${POSTS_URL}/42`);
    failedRequest.flush('error', { status: 503, statusText: 'Service Unavailable' });
    harness.detectChanges();
    expect(harness.routeNativeElement?.querySelector('[role="alert"]')?.textContent).toContain(
      'Ocurrió un error',
    );

    (harness.routeNativeElement?.querySelector('button') as HTMLButtonElement).click();
    harness.detectChanges();
    const retryRequest = httpTestingController.expectOne(`${POSTS_URL}/42`);
    retryRequest.flush({
      userId: 3,
      id: 42,
      title: 'mejorar el parque',
      body: 'Solicitamos más iluminación.',
    });
    harness.detectChanges();

    expect(harness.routeNativeElement?.querySelector('h1')?.textContent).toContain(
      'mejorar el parque',
    );
  });
});
