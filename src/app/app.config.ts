import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';
import { ShowRepository } from './core/shows/show-repository';
import { StaticShowRepository } from './core/shows/static-show-repository';

export const appConfig: ApplicationConfig = {
  providers: [
    { provide: LOCALE_ID, useValue: 'fr' },
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    { provide: ShowRepository, useClass: StaticShowRepository },
  ],
};
