import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Platform } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNotificationStore, Notification } from '../../store/useNotificationStore';
import { Colors, Layout, Typography } from '../../constants/theme';
import { Bell, CheckCircle, AlertCircle, Clock } from 'lucide-react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { OfflineBanner } from '../../components/ui/OfflineBanner';

export default function NotificationsScreen() {
  const { notifications, isLoading, isOffline, fetchNotifications, markAsRead, unreadCount } = useNotificationStore();
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchNotifications();
    setRefreshing(false);
  };

  const markAllRead = () => {
    if (unreadCount > 0) {
      markAsRead();
    }
  };

  const getTimeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  };

  const renderNotification = ({ item }: { item: Notification }) => (
    <Animated.View layout={LinearTransition.springify()} entering={FadeIn.duration(300)} exiting={FadeOut.duration(200)}>
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.card, !item.read && styles.cardUnread]}
        onPress={() => !item.read && markAsRead(item._id)}
      >
        {/* Unread indicator dot */}
        {!item.read && <View style={styles.unreadDot} />}
        
        <View style={[styles.iconCircle, item.read ? styles.iconCircleRead : styles.iconCircleUnread]}>
          {item.read
            ? <CheckCircle size={18} color={Colors.textMuted} />
            : <AlertCircle size={18} color={Colors.accent} />
          }
        </View>
        
        <View style={styles.content}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, !item.read && styles.titleUnread]} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.timeAgo}>{getTimeAgo(item.createdAt)}</Text>
          </View>
          <Text style={styles.message} numberOfLines={2}>{item.message}</Text>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSubtitle}>Stay updated</Text>
          <Text style={styles.headerTitle}>Notifications</Text>
        </View>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={markAllRead} style={styles.markAllButton}>
            <Text style={styles.markAllText}>Mark all read</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Unread banner */}
      {unreadCount > 0 && (
        <View style={styles.unreadBanner}>
          <LinearGradient colors={['#FF2A5420', '#FF2A5410']} style={styles.unreadBannerGradient}>
            <Bell size={16} color={Colors.accent} />
            <Text style={styles.unreadBannerText}>
              {unreadCount} unread notification{unreadCount > 1 ? 's' : ''}
            </Text>
          </LinearGradient>
        </View>
      )}

      <OfflineBanner visible={isOffline} />

      <FlatList
        data={notifications}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        renderItem={renderNotification}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIconCircle}>
                <Bell size={36} color={Colors.textMuted} />
              </View>
              <Text style={styles.emptyTitle}>All caught up!</Text>
              <Text style={styles.emptySubtitle}>Notifications will appear here when your task deadlines approach</Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 64 : 48,
    paddingBottom: 16,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  markAllButton: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    marginBottom: 4,
  },
  markAllText: {
    fontSize: 13,
    color: Colors.primary,
    fontWeight: '600',
  },
  unreadBanner: {
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 12,
    overflow: 'hidden',
  },
  unreadBannerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  unreadBannerText: {
    fontSize: 14,
    color: Colors.accent,
    fontWeight: '600',
  },
  listContainer: {
    padding: 20,
    paddingBottom: 100,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  cardUnread: {
    backgroundColor: Colors.surfaceLight,
    borderColor: Colors.accent + '30',
  },
  unreadDot: {
    position: 'absolute',
    top: 18,
    left: 8,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.accent,
  },
  iconCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconCircleRead: {
    backgroundColor: Colors.surface,
  },
  iconCircleUnread: {
    backgroundColor: Colors.accent + '20',
  },
  content: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  title: {
    fontSize: 15,
    color: Colors.text,
    fontWeight: '500',
    flex: 1,
    marginRight: 8,
  },
  titleUnread: {
    fontWeight: '700',
    color: Colors.text,
  },
  timeAgo: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  message: {
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 18,
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 80,
    paddingHorizontal: 40,
  },
  emptyIconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    textAlign: 'center',
    lineHeight: 20,
  },
});
