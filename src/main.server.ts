import { bootstrapApplication } from '@angular/platform-browser';
import { AppComponent } from './app/app.component';
import { config } from './app/app.config.server';
import type { BootstrapContext } from '@angular/platform-browser';

const bootstrap = (context?: BootstrapContext) => {
  if (context) {
    return bootstrapApplication(AppComponent, {
      ...config,
      ...context
    });
  }
  return bootstrapApplication(AppComponent, config);
};

export default bootstrap;
