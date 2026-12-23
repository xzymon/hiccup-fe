import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { registerLocaleData } from '@angular/common';
import localePl from '@angular/common/locales/pl';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideApi } from './api';
import { routes } from './app.routes';
import { errorInterceptor } from './core/error.interceptor';

registerLocaleData(localePl);

// Tryb zoneless jest domyślny w Angularze, nie wymaga osobnego providera.
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
    provideHttpClient(withInterceptors([errorInterceptor])),
    provideApi(''), // ten sam origin; w dev przez proxy.conf.json
    { provide: LOCALE_ID, useValue: 'pl' },
  ],
};
