import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { WeatherService } from '../../services/weather';
import { FavoritesService } from '../../services/favorites.service';
import { BaseChartDirective } from 'ng2-charts';

import {
  translateDescription,
  getHungarianDayName,
} from '../../services/weather-translations';

import { UnitsService, UnitSystem } from '../../services/units';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class HomeComponent {
  city = '';
  weather: any = null;
  forecast: any = null;

  dailyForecast: any[] = [];

  loading = false;
  error = '';
  isFavorite = false;
  currentDescription = '';
  todayChartData: any = null;
  todayChartOptions: any = null;
  currentUnits: UnitSystem = 'metric';

  unitSymbol = '°C';

  constructor(
    private weatherService: WeatherService,
    private favoritesService: FavoritesService,
    private cdr: ChangeDetectorRef,
    public units: UnitsService
  ) {
    this.units.units$.subscribe((u) => {
      this.currentUnits = u;
      this.unitSymbol = u === 'metric' ? '°C' : '°F';
      if (this.forecast && this.forecast.list?.length) {
        this.buildTodayChart();
      }
    });
  }

  handleSearch(): void {
    if (!this.city.trim()) return;

    this.loading = true;
    this.error = '';
    this.weather = null;
    this.forecast = null;
    this.dailyForecast = [];
    this.todayChartData = null;
    this.currentDescription = '';

    const cityName = this.city.trim();
    this.isFavorite = this.favoritesService.isFavorite(cityName);
    const units = this.currentUnits;

    this.weatherService.getCurrentWeather(cityName, units).subscribe({
      next: (data) => {
        this.weather = data;
        this.currentDescription = translateDescription(
          data?.weather?.[0]?.description
        );

        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'A város nem található vagy hiba történt.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });

    this.weatherService.getForecast(cityName, units).subscribe({
      next: (data) => {
        this.forecast = data;
        this.buildDailyForecast();
        this.cdr.detectChanges();
      },
      error: () => {
        if (!this.error) {
          this.error = 'Hiba történt az előrejelzés lekérése közben.';
        }
        this.cdr.detectChanges();
      },
    });
  }

  toggleFavorite(): void {
    const cityName = this.city.trim();
    if (!cityName) return;

    if (this.isFavorite) {
      this.favoritesService.remove(cityName);
      this.isFavorite = false;
    } else {
      this.favoritesService.add(cityName);
      this.isFavorite = true;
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
