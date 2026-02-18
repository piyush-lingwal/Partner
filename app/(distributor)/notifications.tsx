import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import {
  ArrowLeft,
  Package,
  Coins,
  Bell,
  AlertTriangle,
  Tag,
  CheckCheck,
} from 'lucide-react-native';
import { colors, spacing, borderRadius } from '../../theme';
import { Card, EmptyState } from '../../components';
import { notificationApi } from '../../services/api';
import { Notification } from '../../services/types';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';


/**
 * Distributor Notifications Screen
 *
 * Displays a list of notifications including orders, stock alerts, and rewards.
 * Allows pul-to-refresh to fetch latest notifications.
 *
 * @component
 */
export default function DistributorNotificationsScreen() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchNotifications = async () => {
    try {
      const data = await notificationApi.getNotifications(user?.id || '');
      setNotifications(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotifications();
  };

  // Optimistic UI: update local state immediately rather than waiting for
  // re-fetch, so the user sees the "read" style change instantly
  const handleMarkAllRead = async () => {
    if (user?.id) {
      await notificationApi.markAllAsRead(user.id);
      setNotifications(notifications.map(n => ({ ...n, read: true })));
    }
  };

  // Mark individual notification as read on tap, then deep-link to the
  // referenced resource (e.g. order detail) when action_type is present
  const handleNotificationPress = async (notification: Notification) => {
    if (!notification.read) {
      await notificationApi.markAsRead(notification.id);
      setNotifications(
        notifications.map(n => (n.id === notification.id ? { ...n, read: true } : n))
      );
    }

    if (notification.action_type === 'order' && notification.action_id) {
      router.push(`/(distributor)/order/${notification.action_id}` as any);
    } else if (notification.action_type === 'chat' && notification.action_id) {
      router.push(`/(distributor)/chat/${notification.action_id}` as any);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'order':
        return <Package size={20} color={colors.secondary[500]} />;
      case 'reward':
        return <Coins size={20} color={colors.warning[500]} />;
      case 'stock':
        return <AlertTriangle size={20} color={colors.error[500]} />;
      case 'promo':
        return <Tag size={20} color={colors.success[500]} />;
      default:
        return <Bell size={20} color={colors.primary[500]} />;
    }
  };

  const getIconBgColor = (type: string) => {
    switch (type) {
      case 'order':
        return colors.secondary[50];
      case 'reward':
        return colors.warning[50];
      case 'stock':
        return colors.error[50];
      case 'promo':
        return colors.success[50];
      default:
        return colors.primary[50];
    }
  };

  // Human-readable relative timestamps ("3h ago") instead of absolute dates
  // because recency is more meaningful in a notification feed
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const minutes = Math.floor(diff / (1000 * 60));

    if (days > 0) return t('notifications', 'daysAgo', { n: days });
    if (hours > 0) return t('notifications', 'hoursAgo', { n: hours });
    if (minutes > 0) return t('notifications', 'minutesAgo', { n: minutes });
    return t('notifications', 'justNow');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const renderNotification = ({ item }: { item: Notification }) => (
    <Card
      variant={item.read ? 'outlined' : 'elevated'}
      padding="md"
      style={[styles.notificationCard, !item.read && styles.unreadCard]}
      onPress={() => handleNotificationPress(item)}
    >
      <View style={styles.notificationContent}>
        <View style={[styles.iconContainer, { backgroundColor: getIconBgColor(item.type) }]}>
          {getNotificationIcon(item.type)}
        </View>
        <View style={styles.textContent}>
          <View style={styles.titleRow}>
            <Text style={[styles.notificationTitle, !item.read && styles.unreadTitle]}>
              {item.title}
            </Text>
            {!item.read && <View style={styles.unreadDot} />}
          </View>
          <Text style={styles.notificationMessage} numberOfLines={2}>
            {item.message}
          </Text>
          <Text style={styles.notificationTime}>{formatTime(item.created_at)}</Text>
        </View>
      </View>
    </Card>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <ArrowLeft size={24} color={colors.text.primary} />
        </TouchableOpacity>
        <Text style={styles.title}>{t('notifications', 'title')}</Text>
        {unreadCount > 0 && (
          <TouchableOpacity onPress={handleMarkAllRead} style={styles.markReadButton}>
            <CheckCheck size={20} color={colors.primary[500]} />
          </TouchableOpacity>
        )}
      </View>

      {unreadCount > 0 && (
        <View style={styles.unreadBanner}>
          <Text style={styles.unreadText}>{unreadCount} {t('notifications', 'unreadNotifications')}</Text>
        </View>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          {[1, 2, 3, 4].map(i => (
            <Card key={i} variant="outlined" padding="md" style={styles.notificationCard}>
              <View style={styles.skeletonRow}>
                <View style={styles.skeletonIcon} />
                <View style={styles.skeletonText}>
                  <View style={styles.skeletonLine} />
                  <View style={[styles.skeletonLine, { width: '80%' }]} />
                </View>
              </View>
            </Card>
          ))}
        </View>
      ) : notifications.length === 0 ? (
        <EmptyState type="notifications" />
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotification}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background.secondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    flex: 1,
    fontSize: 20,
    fontFamily: 'Inter-Bold',
    color: colors.text.primary,
    marginLeft: spacing.sm,
  },
  markReadButton: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  unreadBanner: {
    backgroundColor: colors.primary[50],
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.sm,
  },
  unreadText: {
    fontSize: 13,
    fontFamily: 'Inter-Medium',
    color: colors.primary[600],
  },
  loadingContainer: {
    paddingHorizontal: spacing.lg,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  notificationCard: {
    marginBottom: spacing.sm,
  },
  unreadCard: {
    borderLeftWidth: 3,
    borderLeftColor: colors.primary[500],
  },
  notificationContent: {
    flexDirection: 'row',
  },
  iconContainer: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  textContent: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  notificationTitle: {
    fontSize: 15,
    fontFamily: 'Inter-Medium',
    color: colors.text.primary,
    flex: 1,
  },
  unreadTitle: {
    fontFamily: 'Inter-SemiBold',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.primary[500],
    marginLeft: spacing.sm,
  },
  notificationMessage: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    color: colors.text.secondary,
    lineHeight: 20,
    marginTop: 4,
  },
  notificationTime: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
    color: colors.text.tertiary,
    marginTop: 6,
  },
  skeletonRow: {
    flexDirection: 'row',
  },
  skeletonIcon: {
    width: 44,
    height: 44,
    borderRadius: borderRadius.md,
    backgroundColor: colors.neutral[200],
    marginRight: spacing.md,
  },
  skeletonText: {
    flex: 1,
  },
  skeletonLine: {
    height: 14,
    backgroundColor: colors.neutral[200],
    borderRadius: borderRadius.xs,
    marginBottom: 8,
  },
});
