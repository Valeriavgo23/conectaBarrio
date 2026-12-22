import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { computed, Injectable, inject, signal } from '@angular/core';
import { catchError, map, Observable, of, tap, throwError } from 'rxjs';
import { Solicitud, SolicitudInput } from '../models/solicitud.model';

export type SolicitudesState =
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'success'; solicitudes: readonly Solicitud[] };

@Injectable({ providedIn: 'root' })
export class SolicitudesService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://jsonplaceholder.typicode.com/posts';
  private readonly solicitudesState = signal<SolicitudesState>({ status: 'loading' });
  private readonly sessionSolicitudes = signal<readonly Solicitud[]>([]);
  private readonly priorityIdsState = signal<readonly number[]>([]);

  readonly state = this.solicitudesState.asReadonly();
  readonly priorityIds = this.priorityIdsState.asReadonly();
  readonly priorityCount = computed(() => this.priorityIdsState().length);

  loadSolicitudes(): void {
    this.solicitudesState.set({ status: 'loading' });

    this.http.get<Solicitud[]>(this.apiUrl).subscribe({
      next: (solicitudes) => {
        const sessionItems = this.sessionSolicitudes();
        const sessionIds = new Set(sessionItems.map((solicitud) => solicitud.id));
        const mergedSolicitudes = [
          ...solicitudes.filter((solicitud) => !sessionIds.has(solicitud.id)),
          ...sessionItems,
        ].sort((first, second) => first.id - second.id);

        this.solicitudesState.set({ status: 'success', solicitudes: mergedSolicitudes });
      },
      error: (error: unknown) => this.solicitudesState.set({ status: 'error', error }),
    });
  }

  loadSolicitud(id: number): Observable<Solicitud | null> {
    const sessionItem = this.sessionSolicitudes().find((solicitud) => solicitud.id === id);
    if (sessionItem) {
      return of(sessionItem);
    }

    return this.http.get<unknown>(`${this.apiUrl}/${id}`).pipe(
      map((response) => (isSolicitud(response, id) ? response : null)),
      catchError((error: unknown) => {
        if (error instanceof HttpErrorResponse && error.status === 404) {
          return of(null);
        }
        return throwError(() => error);
      }),
    );
  }

  createSolicitud(input: SolicitudInput): Observable<Solicitud> {
    return this.http.post<unknown>(this.apiUrl, input).pipe(
      map(() => ({ ...input, id: this.nextSessionId() })),
      tap((solicitud) => {
        this.sessionSolicitudes.update((current) => [...current, solicitud]);
        this.solicitudesState.update((current) => {
          if (current.status !== 'success') {
            return current;
          }

          return {
            status: 'success',
            solicitudes: [...current.solicitudes, solicitud].sort(
              (first, second) => first.id - second.id,
            ),
          };
        });
      }),
    );
  }

  togglePriority(id: number): void {
    this.priorityIdsState.update((current) =>
      current.includes(id) ? current.filter((priorityId) => priorityId !== id) : [...current, id],
    );
  }

  private nextSessionId(): number {
    const currentState = this.solicitudesState();
    const loadedIds =
      currentState.status === 'success'
        ? currentState.solicitudes.map((solicitud) => solicitud.id)
        : [];
    const sessionIds = this.sessionSolicitudes().map((solicitud) => solicitud.id);

    return Math.max(100, ...loadedIds, ...sessionIds) + 1;
  }
}

function isSolicitud(value: unknown, expectedId: number): value is Solicitud {
  return (
    typeof value === 'object' &&
    value !== null &&
    'id' in value &&
    value.id === expectedId &&
    'userId' in value &&
    typeof value.userId === 'number' &&
    'title' in value &&
    typeof value.title === 'string' &&
    'body' in value &&
    typeof value.body === 'string'
  );
}
