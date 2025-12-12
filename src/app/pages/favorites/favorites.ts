import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FavoritesService } from '../../services/favorites.service';
import { WeatherService } from '../../services/weather';
import { UnitsService, UnitSystem } from '../../services/units';
import {
  translateDescription,
  getHungarianDayName,
} from '../../services/weather-translations';
import { BaseChartDirective } from 'ng2-charts';

@Component({
  selector: 'app-favorites',
  standalone: true,
  imports: [CommonModule, BaseChartDirective],
  templateUrl: './favorites.html',
  styleUrl: './favorites.css',
})
export class FavoritesComponent implements OnInit {
  favorites: string[] = [];

  selectedCity = '';

  weather: any = null;
  forecast: any = null;
  dailyForecast: any[] = [];

  loading = false;
  error = '';

  sortMode: 'oldest' | 'alpha' | 'recent' = 'oldest';

  currentUnits: UnitSystem = 'metric';
  unitSymbol = '°C';

  currentDescription = '';

  todayChartData: any = null;
  todayChartOptions: any = null;

  constructor(
    private favoritesService: FavoritesService,
    private weatherService: WeatherService,
    private units: UnitsService,
    private cdr: ChangeDetectorRef        // 👈 itt injektáljuk
  ) {
    this.units.units$.subscribe((u) => {
      this.currentUnits = u;
      this.unitSymbol = u === 'metric' ? '°C' : '°F';

      if (this.forecast && this.forecast.list?.length) {
        this.buildTodayChart();
      }

      this.cdr.detectChanges();          // 👈 nézet frissítése
    });
  }

  ngOnInit(): void {
    this.favorites = this.favoritesService.getFavorites();

    if (this.favorites.length > 0) {
      this.selectCity(this.favorites[0]);
    }

    this.favoritesService.favorites$.subscribe((list) => {
      this.favorites = list;

      if (!this.favorites.length) {
        this.selectedCity = '';
        this.weather = null;
        this.forecast = null;
        this.dailyForecast = [];
        this.todayChartData = null;
        this.error = '';
        this.loading = false;
        this.cdr.detectChanges();        // 👈
        return;
      }

      if (!this.selectedCity || !this.favorites.includes(this.selectedCity)) {
        this.selectCity(this.favorites[0]);
      } else {
        this.cdr.detectChanges();        // 👈 biztos ami biztos
      }
    });
  }

  setSortMode(mode: 'oldest' | 'alpha' | 'recent'): void {
    this.sortMode = mode;
  }

  get sortedFavorites(): string[] {
    const arr = [...this.favorites];

    if (this.sortMode === 'alpha') {
      return arr.sort((a, b) =>
        a.localeCompare(b, 'hu', { sensitivity: 'base' })
      );
    }

    if (this.sortMode === 'recent') {
      return arr.slice().reverse();
    }

    return arr;
  }

  selectCity(city: string): void {
    this.selectedCity = city;
    this.loading = true;
    this.error = '';
    this.weather = null;
    this.forecast = null;
    this.dailyForecast = [];
    this.todayChartData = null;
    this.currentDescription = '';

    const units = this.currentUnits;

    // aktuális időjárás
    this.weatherService.getCurrentWeather(city, units).subscribe({
      next: (data) => {
        this.weather = data;

        this.currentDescription = translateDescription(
          data?.weather?.[0]?.description
        );

        this.loading = false;
        this.cdr.detectChanges();        // 👈 itt frissítjük a nézetet
      },
      error: () => {
        this.error = 'Nem sikerült lekérni az aktuális időjárást.';
        this.loading = false;
        this.cdr.detectChanges();        // 👈
      },
    });

    // 5 napos előrejelzés
    this.weatherService.getForecast(city, units).subscribe({
      next: (data) => {
        this.forecast = data;
        this.buildDailyForecast();
        this.cdr.detectChanges();        // 👈 dailyForecast + grafikon után
      },
      error: () => {
        if (!this.error) {
          this.error = 'Nem sikerült lekérni az előrejelzést.';
        }
        this.cdr.detectChanges();        // 👈
      },
    });
  }

  remove(city: string): void {
    this.favoritesService.remove(city);
  }

  clearAll(): void {
    for (const city of this.favorites) {
      this.favoritesService.remove(city);
    }
  }

  private buildDailyForecast(): void {
    if (!this.forecast || !this.forecast.list) {
      this.dailyForecast = [];
      this.todayChartData = null;
      return;
    }

    const grouped: Record<
      string,
      { min: number; max: number; icon: string; desc: string }
    > = {};

    for (const item of this.forecast.list) {
      const date = item.dt_txt.split(' ')[0];

      if (!grouped[date]) {
        grouped[date] = {
          min: item.main.temp,
          max: item.main.temp,
          icon: item.weather[0].icon,
          desc: item.weather[0].description,
        };
      } else {
        grouped[date].min = Math.min(grouped[date].min, item.main.temp);
        grouped[date].max = Math.max(grouped[date].max, item.main.temp);
      }
    }

    this.dailyForecast = Object.entries(grouped).slice(0, 5);

    this.buildTodayChart();
  }

  private buildTodayChart(): void {
    this.todayChartData = null;
    this.todayChartOptions = null;

    if (!this.forecast || !this.forecast.list?.length) return;

    const list = this.forecast.list;
    const slice = list.slice(0, 8);

    const labels = slice.map((item: any) =>
      item.dt_txt.split(' ')[1].slice(0, 5)
    );
    const temps = slice.map((item: any) => item.main.temp);

    this.todayChartData = {
      labels,
      datasets: [
        {
          label: `Hőmérséklet (${this.unitSymbol})`,
          data: temps,
          tension: 0.3,
          fill: false,
          borderColor: '#0d6efd',
          pointBackgroundColor: '#0d6efd',
          pointBorderColor: '#0d6efd',
        },
      ],
    };

    this.todayChartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (ctx: any) =>
              `${ctx.parsed.y.toFixed(1)} ${this.unitSymbol}`,
          },
        },
      },
      scales: {
        x: {
          ticks: {
            maxRotation: 60,
            minRotation: 45,
          },
        },
        y: {
          grid: { color: 'rgba(0,0,0,0.1)' },
        },
      },
    };
  }

  dayName(dateStr: string): string {
    return getHungarianDayName(dateStr);
  }

  translate(desc: string): string {
    return translateDescription(desc);
  }
}
