import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class WeatherService {
  private API_KEY = 'API_KULCS_HELYE_GITEN_NINCS';
  private BASE_URL = 'https://api.openweathermap.org/data/2.5';

  constructor(private http: HttpClient) {}

  getCurrentWeather(city: string, units: string = 'metric'): Observable<any> {
    return this.http.get(`${this.BASE_URL}/weather`, {
      params: {
        q: city,
        units,
        appid: this.API_KEY,
      },
    });
  }

  getForecast(city: string, units: string = 'metric'): Observable<any> {
    return this.http.get(`${this.BASE_URL}/forecast`, {
      params: {
        q: city,
        units,
        appid: this.API_KEY,
      },
    });
  }
}
