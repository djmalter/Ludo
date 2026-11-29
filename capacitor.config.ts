import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ludospider.offline',
  appName: 'Ludo Spider',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#0e0b1a',
  },
};

export default config;
