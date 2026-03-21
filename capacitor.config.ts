import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'io.dimematbolivia.app',
  appName: 'Dimemat',
  webDir: 'www',
   plugins: {
      PushNotifications: {
        presentationOptions: ["badge", "sound", "alert"],
      },
      
    },
};

export default config;
