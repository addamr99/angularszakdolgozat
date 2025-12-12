import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FavoritesService } from '../../services/favorites.service';
import { WeatherService } from '../../services/weather';
import { BaseChartDirective } from 'ng2-charts';
import { UnitsService } from '../../services/units';

@Component({
  selector: 'app-charts',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective],
  templateUrl: './charts.html',
  styleUrl: './charts.css',
})
export class ChartsComponent implements OnInit {
  favorites: string[] = [];
  selectedCity = '';

  loading = false;
  error = '';

  forecast: any = null;

  tempChartData: any = null;
  minMaxChartData: any = null;
  humidityChartData: any = null;

  chartOptions: any = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
  };

  tempUnitSymbol = '°C';

  constructor(
    private favoritesService: FavoritesService,
    private weatherService: WeatherService,
    private cdr: ChangeDetectorRef,
    private unitsService: UnitsService
  ) {
    this.unitsService.units$.subscribe((u) => {
      this.tempUnitSymbol = u === 'metric' ? '°C' : '°F';
    });
  }

  ngOnInit(): void {
    this.favorites = this.favoritesService.getFavorites();

    if (this.favorites.length > 0) {
      this.selectedCity = this.favorites[0];
      this.loadCharts();
    }
  }

  loadCharts(): void {
    if (!this.selectedCity) return;

    this.loading = true;
    this.error = '';
    this.forecast = null;
    this.tempChartData = null;
    this.minMaxChartData = null;
    this.humidityChartData = null;

    const units = this.unitsService.current;

    this.weatherService.getForecast(this.selectedCity, units).subscribe({
      next: (data) => {
        this.forecast = data;
        this.buildCharts();
        this.loading = false;

        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Nem sikerült lekérni az előrejelzést.';
        this.loading = false;

        this.cdr.detectChanges();
      },
    });
  }

  private buildCharts(): void {
    if (!this.forecast || !this.forecast.list) return;

    const list = this.forecast.list.slice(0, 8);

    const labels = list.map((i: any) => i.dt_txt.split(' ')[1].slice(0, 5));
    const temps = list.map((i: any) => i.main.temp);
    const minTemps = list.map((i: any) => i.main.temp_min);
    const maxTemps = list.map((i: any) => i.main.temp_max);
    const humidity = list.map((i: any) => i.main.humidity);

    this.tempChartData = {
      labels,
      datasets: [
        {
          label: `Hőmérséklet (${this.tempUnitSymbol})`,
          data: temps,
          borderColor: '#0d6efd',
          pointBackgroundColor: '#0d6efd',
          tension: 0.3,
        },
      ],
    };
    this.minMaxChartData = {
      labels,
      datasets: [
        {
          label: `Minimum (${this.tempUnitSymbol})`,
          data: minTemps,
          backgroundColor: 'rgba(13, 110, 253, 0.4)',
        },
        {
          label: `Maximum (${this.tempUnitSymbol})`,
          data: maxTemps,
          backgroundColor: 'rgba(255, 193, 7, 0.6)',
        },
      ],
    };
    this.humidityChartData = {
      labels,
      datasets: [
        {
          label: 'Páratartalom (%)',
          data: humidity,
          borderColor: '#20c997',
          pointBackgroundColor: '#20c997',
          tension: 0.3,
        },
      ],
    };
  }
}
