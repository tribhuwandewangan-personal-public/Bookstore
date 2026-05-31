import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface AppConfig {
  apiUrl: string;
}

@Injectable({ providedIn: 'root' })
export class ConfigService {
  private readonly http = inject(HttpClient);
  private _config: AppConfig | null = null;

  async loadConfig() {
    try {
      this._config = await firstValueFrom(
        this.http.get<AppConfig>('assets/config/app-config.json')
      );
    } catch (error) {
      console.error('ConfigService: Could not load app config', error);
      throw error;
    }
  }

  get apiUrl(): string {
    if (!this._config) {
      // If used before loadConfig finishes (shouldn't happen with APP_INITIALIZER)
      return 'https://localhost:52759/api'; // Fallback to current hardcoded value just in case
    }
    return this._config.apiUrl;
  }
}
