import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { from, Observable, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';

@Injectable({
  providedIn: 'root'
})
export class StorageService {
  private _storage: Storage | null = null;
  private storageReady$: Observable<boolean>;

  constructor(private storage: Storage) {
    this.storageReady$ = from(this.init()).pipe(
      map(() => true),
      catchError(() => of(false))
    );
  }

  async init() {
    this._storage = await this.storage.create();
  }

  private ensureStorageReady(): Observable<boolean> {
    return this.storageReady$;
  }

  set(key: string, value: any): Observable<void> {
    return this.ensureStorageReady().pipe(
      switchMap(() => from(this._storage?.set(key, value) ?? Promise.resolve()))
    );
  }

  get(key: string): Observable<any> {
    return this.ensureStorageReady().pipe(
      switchMap(() => from(this._storage?.get(key) ?? Promise.resolve(null)))
    );
  }

  remove(key: string): Observable<void> {
    return this.ensureStorageReady().pipe(
      switchMap(() => from(this._storage?.remove(key) ?? Promise.resolve()))
    );
  }

  clear(): Observable<void> {
    return this.ensureStorageReady().pipe(
      switchMap(() => from(this._storage?.clear() ?? Promise.resolve()))
    );
  }

  keys(): Observable<string[]> {
    return this.ensureStorageReady().pipe(
      switchMap(() => from(this._storage?.keys() ?? Promise.resolve([])))
    );
  }
}
