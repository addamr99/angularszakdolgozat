import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private readonly storageKey = 'favoriteCities';

  private favoritesSubject = new BehaviorSubject<string[]>(this.loadFromStorage());
  favorites$: Observable<string[]> = this.favoritesSubject.asObservable();

  constructor() {}

  getFavorites(): string[] {
    return this.favoritesSubject.value;
  }

  add(city: string): void {
    const normalized = this.normalizeCity(city);
    const current = this.getFavorites();

    if (current.includes(normalized)) {
      return;
    }

    const updated = [...current, normalized];
    this.favoritesSubject.next(updated);
    this.saveToStorage(updated);
  }

  remove(city: string): void {
    const normalized = this.normalizeCity(city);
    const updated = this.getFavorites().filter((c) => c !== normalized);
    this.favoritesSubject.next(updated);
    this.saveToStorage(updated);
  }

  isFavorite(city: string): boolean {
    const normalized = this.normalizeCity(city);
    return this.getFavorites().includes(normalized);
  }

  private normalizeCity(city: string): string {
    return city.trim();
  }

  private loadFromStorage(): string[] {
    try {
      const raw = localStorage.getItem(this.storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  private saveToStorage(favorites: string[]): void {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(favorites));
    } catch {}
  }
}
