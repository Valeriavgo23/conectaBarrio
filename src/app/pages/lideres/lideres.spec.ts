import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { LideresPage } from './lideres';

const USERS_URL = 'https://jsonplaceholder.typicode.com/users';

describe('LideresPage', () => {
  let fixture: ComponentFixture<LideresPage>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LideresPage],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTestingController.verify());

  it('loads and displays leaders from JSONPlaceholder', () => {
    fixture = TestBed.createComponent(LideresPage);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('[role="status"]')?.textContent).toContain(
      'Cargando líderes',
    );

    const request = httpTestingController.expectOne(USERS_URL);
    expect(request.request.method).toBe('GET');
    request.flush([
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

    expect(fixture.nativeElement.querySelector('.leader-card h2')?.textContent).toContain(
      'Leanne Graham',
    );
    expect(fixture.nativeElement.querySelector('a[href="mailto:leanne@example.com"]')).toBeTruthy();
  });

  it('shows an error, supports retry, and displays an empty response', () => {
    fixture = TestBed.createComponent(LideresPage);
    fixture.detectChanges();
    httpTestingController.expectOne(USERS_URL).flush('error', {
      status: 503,
      statusText: 'Service Unavailable',
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('[role="alert"]')?.textContent).toContain(
      'No pudimos cargar los líderes',
    );

    (fixture.nativeElement.querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    httpTestingController.expectOne(USERS_URL).flush([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.state-panel')?.textContent).toContain(
      'Aún no hay líderes disponibles',
    );
  });
});
