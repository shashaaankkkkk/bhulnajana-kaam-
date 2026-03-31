import { create } from 'zustand';
import { apiClient } from '../api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

const CACHE_KEY = 'cached_notifications';

export interface Notification {
  _id: string;
  title: string;
  message: string;
  read: boolean;
  todoId: string;
  userId: string;
  createdAt: string;
}

interface NotificationState {
  notifications: Notification[];
  isLoading: boolean;
  isOffline: boolean;
  fetchNotifications: () => Promise<void>;
  markAsRead: (notificationId?: string) => Promise<void>;
  unreadCount: number;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  isLoading: false,
  isOffline: false,
  unreadCount: 0,

  fetchNotifications: async () => {
    try {
      set({ isLoading: true });
      const netState = await NetInfo.fetch();

      if (!netState.isConnected) {
        set({ isOffline: true });
        try {
          const cached = await AsyncStorage.getItem(CACHE_KEY);
          if (cached) {
            const notifications = JSON.parse(cached);
            set({ notifications, unreadCount: notifications.filter((n: Notification) => !n.read).length });
          }
        } catch (e) {}
        set({ isLoading: false });
        return;
      }

      set({ isOffline: false });
      const res = await apiClient.get('/notifications');
      const notifications: Notification[] = res.data;
      const unreadCount = notifications.filter(n => !n.read).length;
      set({ notifications, unreadCount });
      await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(notifications));
    } catch (e) {
      console.log('Fetch notifications failed, loading cache');
      set({ isOffline: true });
      try {
        const cached = await AsyncStorage.getItem(CACHE_KEY);
        if (cached) {
          const notifications = JSON.parse(cached);
          set({ notifications, unreadCount: notifications.filter((n: Notification) => !n.read).length });
        }
      } catch (ce) {}
    } finally {
      set({ isLoading: false });
    }
  },

  markAsRead: async (notificationId) => {
    // Optimistic update
    set((state) => {
      const updated = state.notifications.map(n =>
        (!notificationId || n._id === notificationId) ? { ...n, read: true } : n
      );
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify(updated));
      return {
        notifications: updated,
        unreadCount: updated.filter(n => !n.read).length
      };
    });

    const netState = await NetInfo.fetch();
    if (!netState.isConnected) return;

    try {
      const body = notificationId ? { notificationId } : {};
      await apiClient.put('/notifications', body);
    } catch (e) {
      console.log('Mark read failed, keeping local state');
    }
  }
}));
