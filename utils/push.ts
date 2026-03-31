import { Platform, Alert } from 'react-native';

let Notifications: any = null;
let Device: any = null;
let Constants: any = null;

async function loadModules() {
  try {
    Notifications = require('expo-notifications');
    Device = require('expo-device');
    Constants = require('expo-constants');
  } catch (e) {
    console.log('Push notification modules not available');
  }
}

export async function setupNotificationHandler() {
  await loadModules();
  if (Notifications) {
    try {
      Notifications.setNotificationHandler({
        handleNotification: async () => ({
          shouldShowAlert: true,
          shouldPlaySound: true,
          shouldSetBadge: false,
        }),
      });
    } catch (e) {
      console.log('Notification handler setup skipped');
    }
  }
}

export async function registerForPushNotificationsAsync(): Promise<string | null> {
  await loadModules();
  if (!Notifications || !Device) {
    console.log('Push modules unavailable (Expo Go limitation)');
    return null;
  }

  let token: string | null = null;

  try {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#FF231F7C',
      });
    }

    if (Device.isDevice) {
      const { status: existingStatus } = await Notifications.getPermissionsAsync();
      let finalStatus = existingStatus;
      if (existingStatus !== 'granted') {
        const { status } = await Notifications.requestPermissionsAsync();
        finalStatus = status;
      }
      if (finalStatus !== 'granted') {
        return null;
      }
      const projectId = Constants?.expoConfig?.extra?.eas?.projectId ?? Constants?.easConfig?.projectId;
      token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    }
  } catch (e: any) {
    console.log('Push registration error:', e.message);
  }

  return token;
}
