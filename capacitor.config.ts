import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.propio.taskmanager',
  appName: 'TaskManager',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  }
};

export default config;
