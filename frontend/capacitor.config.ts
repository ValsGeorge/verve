import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.verve.app',
  appName: 'verve',
  webDir: 'dist/frontend',
  android: {
    buildOptions: {
      debug: {
        debuggable: true,
        minifyEnabled: false,
      },
    },
  },
};

export default config;
