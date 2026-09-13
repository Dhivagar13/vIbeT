import { useState, useMemo, useCallback } from 'react';
import {
  FlatList,
  Text,
  View,
  RefreshControl,
  TouchableOpacity,
  Pressable,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { hrefs } from '../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../components/ui';
import { EmptyState } from '../../components/EmptyState';
import { Chip } from '../../components/Chip';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { useAuthStore } from '../../stores/authStore';
import { useNotifications, useMarkNotificationRead } from '../../hooks/notifications';
import type { Notification } from '../../lib/types';

type NotificationCategory = 'All' | 'Academic' | 'Social' | 'System';

const CATEGORIES: NotificationCategory[] = ['All', 'Academic', 'Social', 'System'];

const CATEGORY_FILTERS: Record<NotificationCategory, Notification['type'][]> = {
  All: ['announcement', 'quiz', 'doubt', 'grade', 'note', 'mentoring'],
  Academic: ['announcement', 'quiz', 'grade', 'note'],
  Social: ['doubt', 'mentoring'],
  System: ['announcement'],
};

const TYPE_CONFIG: Record<
  Notification['type'],
  {
    icon: keyof typeof Ionicons.glyphMap;
    color: (colors: ReturnType<typeof useAppTheme>['colors']) => string;
  }
> = {
  announcement: { icon: 'megaphone-outline', color: (c) => c.primary },
  quiz: { icon: 'help-circle-outline', color: (c) => c.warning },
  doubt: { icon: 'chatbubbles-outline', color: (c) => c.info },
  grade: { icon: 'school-outline', color: (c) => c.success },
  note: { icon: 'document-text-outline', color: (c) => c.primary },
  mentoring: { icon: 'people-outline', color: (c) => c.info },
};

function relativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffMin < 1) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function NotificationItem({
  notification,
  onPress,
}: {
  notification: Notification;
  onPress: () => void;
}) {
  const { colors } = useAppTheme();
  const config = TYPE_CONFIG[notification.type];
  const accentColor = config.color(colors);

  return (
    <Pressable onPress={onPress}>
      <View
        style={[
          styles.notifCard,
          { backgroundColor: colors.surface, borderColor: colors.border },
          !notification.is_read && { borderLeftWidth: 3, borderLeftColor: accentColor },
        ]}
      >
        <View style={[styles.iconCircle, { backgroundColor: withAlpha(accentColor, 0.18) }]}>
          <Ionicons name={config.icon} size={20} color={accentColor} />
        </View>
        <View style={styles.notifContent}>
          <Text
            style={[typography.bodyMedium, { color: colors.text, fontWeight: notification.is_read ? '400' : '700' }]}
            numberOfLines={1}
          >
            {notification.title}
          </Text>
          {notification.body && (
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]} numberOfLines={2}>
              {notification.body}
            </Text>
          )}
          <Text style={[typography.small, { color: colors.textTertiary, marginTop: spacing.xs }]}>
            {relativeTime(notification.created_at)}
          </Text>
        </View>
        {!notification.is_read && <View style={[styles.unreadDot, { backgroundColor: accentColor }]} />}
      </View>
    </Pressable>
  );
}

export default function NotificationsScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { data: notifications, loading, unreadCount, refetch } = useNotifications();
  const { markRead } = useMarkNotificationRead();
  const [selectedCategory, setSelectedCategory] = useState<NotificationCategory>('All');

  const filteredNotifications = useMemo(() => {
    const types = CATEGORY_FILTERS[selectedCategory];
    return notifications.filter((n) => types.includes(n.type));
  }, [notifications, selectedCategory]);

  const handlePress = useCallback(
    (notification: Notification) => {
      if (!notification.is_read) {
        markRead(notification.id);
      }
      router.push(hrefs.notification(notification.id));
    },
    [markRead, router],
  );

  return (
    <Screen>
      <FlatList
        data={filteredNotifications}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
        ListHeaderComponent={
          <>
            <View style={styles.headerRow}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.heading, { color: colors.text }]}>Notifications</Text>
                {unreadCount > 0 && (
                  <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs }]}>
                    {unreadCount} unread
                  </Text>
                )}
              </View>
            </View>
            <FlatList
              data={CATEGORIES}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(cat) => cat}
              contentContainerStyle={styles.chipRow}
              renderItem={({ item: cat }) => (
                <Chip label={cat} selected={selectedCategory === cat} onPress={() => setSelectedCategory(cat)} />
              )}
              style={{ marginBottom: spacing.lg }}
            />
          </>
        }
        renderItem={({ item }) => (
          <NotificationItem notification={item} onPress={() => handlePress(item)} />
        )}
        ListEmptyComponent={
          <EmptyState
            icon="notifications-outline"
            title="No notifications"
            message={selectedCategory === 'All' ? "You're all caught up!" : `No ${selectedCategory.toLowerCase()} notifications yet`}
          />
        }
        contentContainerStyle={filteredNotifications.length === 0 ? { flex: 1 } : { paddingBottom: 110 }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  chipRow: {
    gap: spacing.sm,
  },
  notifCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.sm,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  notifContent: {
    flex: 1,
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginLeft: spacing.sm,
    marginTop: spacing.xs,
  },
});
