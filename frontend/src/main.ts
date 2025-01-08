import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';
import { environment } from './environments/environment';

platformBrowserDynamic()
  .bootstrapModule(AppModule)
  .catch((err) => console.error(err));

if (environment.production) {
  console.log('Running in production mode');
  console.log('API URL:', environment.baseUrl);
  console.log('Socket URL:', environment.socketUrl);
}
