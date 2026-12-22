import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Lider } from '../models/lider.model';

export type LideresState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'error'; error: unknown }
  | { status: 'success'; lideres: readonly Lider[] };

@Injectable({ providedIn: 'root' })
export class LideresService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = 'https://jsonplaceholder.typicode.com/users';
  private readonly lideresState = signal<LideresState>({ status: 'idle' });

  readonly state = this.lideresState.asReadonly();

  loadLideres(): void {
    const currentState = this.lideresState();
    if (currentState.status === 'loading' || currentState.status === 'success') {
      return;
    }

    this.lideresState.set({ status: 'loading' });
    this.http.get<Lider[]>(this.apiUrl).subscribe({
      next: (lideres) => this.lideresState.set({ status: 'success', lideres }),
      error: (error: unknown) => this.lideresState.set({ status: 'error', error }),
    });
  }
}
