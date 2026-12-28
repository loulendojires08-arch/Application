import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.connectetudes.app',
  appName: 'Connect Études',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
