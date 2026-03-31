import { Platform } from 'react-native';

export async function syncWidgetData(taskText: string) {
  try {
    // Only attempt in native builds, gracefully skip in Expo Go
    const SharedGroupPreferences = require('react-native-shared-group-preferences').default;
    if (!SharedGroupPreferences || !SharedGroupPreferences.setItem) {
      return;
    }

    const appGroupIdentifier = 'group.com.shashaaankkkkk.Todo-reactnative';
    const sharedPrefsName = 'TodoWidgetData';

    if (Platform.OS === 'android') {
      await SharedGroupPreferences.setItem('task1', taskText, sharedPrefsName);
    } else if (Platform.OS === 'ios') {
      await SharedGroupPreferences.setItem('task1', taskText, appGroupIdentifier);
    }
  } catch (error) {
    // Silently fail — expected in Expo Go
  }
}
