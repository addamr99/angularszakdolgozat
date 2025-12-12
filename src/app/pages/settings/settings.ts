import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ThemeService } from '../../services/theme';
import { UnitsService, UnitSystem } from '../../services/units';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings.html',
  styleUrl: './settings.css',
})
export class SettingsComponent implements OnInit {
  theme: 'light' | 'dark' = 'light';
  units: UnitSystem = 'metric';

  constructor(
    private themeService: ThemeService,
    private unitsService: UnitsService
  ) {}

  ngOnInit(): void {
    this.themeService.theme$.subscribe((t) => (this.theme = t));
    this.unitsService.units$.subscribe((u) => (this.units = u));
  }

  onThemeChange(value: 'light' | 'dark'): void {
    this.themeService.setTheme(value);
  }

  onUnitsChange(value: UnitSystem): void {
    this.unitsService.setUnits(value);
  }
}
