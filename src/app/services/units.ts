import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type UnitSystem = 'metric' | 'imperial';

@Injectable({
  providedIn: 'root',
})
export class UnitsService {
  private readonly storageKey = 'units';

  private unitsSubject = new BehaviorSubject<UnitSystem>(this.loadUnits());
  units$ = this.unitsSubject.asObservable();

  constructor() {}

  get current(): UnitSystem {
    return this.unitsSubject.value;
  }

  get symbol(): string {
    return this.current === 'metric' ? '°C' : '°F';
  }

  setUnits(units: UnitSystem): void {
    this.unitsSubject.next(units);
    this.saveUnits(units);
  }

  private loadUnits(): UnitSystem {
    if (!this.isBrowser() || !this.hasLocalStorage()) {
      return 'metric';
    }

    try {
      const saved = window.localStorage.getItem(this.storageKey);
      return saved === 'imperial' ? 'imperial' : 'metric';
    } catch {
      return 'metric';
    }
  }

  private saveUnits(units: UnitSystem): void {
    if (!this.isBrowser() || !this.hasLocalStorage()) return;

    try {
      window.localStorage.setItem(this.storageKey, units);
    } catch {

    }
  }

  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof document !== 'undefined';
  }

  private hasLocalStorage(): boolean {
    try {
      return typeof window !== 'undefined' && 'localStorage' in window;
    } catch {
      return false;
    }
  }
}
