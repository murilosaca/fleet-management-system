import { ApplicationConfig, provideZoneChangeDetection, isDevMode } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations'; // Para futuras animações ou bibliotecas de UI
import { provideServiceWorker } from '@angular/service-worker'; // Para PWA (Progressive Web App)

import { routes } from './app.routes';
import { authInterceptor } from './services/auth.interceptor'; // Nosso interceptor para JWT
import { provideNgxMask } from 'ngx-mask'; // Para máscaras em campos de formulário

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    // Configura o HttpClient para fazer requisições HTTP e adiciona o interceptor de autenticação
    provideHttpClient(withInterceptors([authInterceptor])),
    provideAnimations(), // Opcional: Se for usar Angular Material ou outras libs com animações
    // Configuração para o Service Worker (PWA)
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(), // Ativa SW apenas em modo de produção
      registrationStrategy: 'registerWhenStable:30000' // Estratégia de registro
    }),
    provideNgxMask() // Prover a configuração global para as máscaras
  ]
};