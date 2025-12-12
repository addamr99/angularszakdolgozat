import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ThemeService {
  private readonly storageKey = 'theme';

  private themeSubject = new BehaviorSubject<'light' | 'dark'>(
    this.loadTheme()
  );

  theme$ = this.themeSubject.asObservable();

  constructor() {
    this.applyTheme(this.themeSubject.value);
  }

  toggleTheme(): void {
    const newTheme =
      this.themeSubject.value === 'light' ? 'dark' : 'light';

    this.setTheme(newTheme);
  }

  setTheme(theme: 'light' | 'dark'): void {
    this.themeSubject.next(theme);
    this.applyTheme(theme);
    this.saveTheme(theme);
  }

  private loadTheme(): 'light' | 'dark' {
    if (!this.isBrowser() || !this.hasLocalStorage()) {
      return 'light';
    }

    try {
      const saved = window.localStorage.getItem(this.storageKey);
      return saved === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  }

  private saveTheme(theme: 'light' | 'dark'): void {
    if (!this.isBrowser() || !this.hasLocalStorage()) return;

    try {
      window.localStorage.setItem(this.storageKey, theme);
    } catch {
      
    }
  }

  private applyTheme(theme: 'light' | 'dark'): void {
    if (!this.isBrowser()) return;

    const body = document.body;
    body.classList.remove('light', 'dark');
    body.classList.add(theme);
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
