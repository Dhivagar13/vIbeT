import { ScrollView, Text, View, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { Screen, Card, Button } from '../../components/ui';
import { Badge } from '../../components/Badge';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { useNotificationDetail } from '../../hooks/notifications';
import type { Notification } from '../../lib/types';

const TYPE_META: Record<Notification['type'], { icon: keyof typeof Ionicons.glyphMap; label: string }> = {
  announcement: { icon: 'megaphone-outline', label: 'Announcement' },
  quiz: { icon: 'help-circle-outline', label: 'Quiz' },
  doubt: { icon: 'chatbubbles-outline', label: 'Doubt' },
  grade: { icon: 'school-outline', label: 'Grade' },
  note: { icon: 'document-text-outline', label: 'Note' },
  mentoring: { icon: 'people-outline', label: 'Mentoring' },
};

function formatTime(dateStr: string): string {
  const d = new Date(dateStr);
  return d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
}

export default function NotificationDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const router = useRouter();
  const { notification, loading, error } = useNotificationDetail(id);

  if (loading) {
    return (
      <Screen>
        <Card>
          <SkeletonLoader height={16} width="30%" />
          <SkeletonLoader height={24} width="80%" style={{ marginTop: spacing.md }} />
          <SkeletonLoader height={14} width="50%" style={{ marginTop: spacing.sm }} />
          <SkeletonLoader height={80} width="100%" style={{ marginTop: spacing.lg }} />
        </Card>
      </Screen>
    );
  }

  if (error || !notification) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>
          {error || 'Notification not found'}
        </Text>
        <Button title="Go Back" variant="secondary" onPress={() => router.back()} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  const meta = TYPE_META[notification.type] ?? { icon: 'notifications-outline' as const, label: notification.type };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <Card style={styles.mainCard}>
          <View style={styles.topRow}>
            <View style={[styles.iconCircle, { backgroundColor: withAlpha(colors.primary, 0.12) }]}>
              <Ionicons name={meta.icon} size={20} color={colors.primary} />
            </View>
            <Badge label={meta.label} color={colors.primary} />
            {!notification.is_read ? <Badge label="Unread" color={colors.warning} /> : <Badge label="Read" color={colors.success} />}
          </View>
          <Text style={[typography.heading, { color: colors.text, marginTop: spacing.md }]}>{notification.title}</Text>
          <View style={styles.timeRow}>
            <Ionicons name="time-outline" size={14} color={colors.textTertiary} />
            <Text style={[typography.caption, { color: colors.textTertiary }]}>{formatTime(notification.created_at)}</Text>
          </View>
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />
          {notification.body ? (
            <Text style={[typography.body, { color: colors.textSecondary, lineHeight: 24 }]}>{notification.body}</Text>
          ) : (
            <Text style={[typography.body, { color: colors.textTertiary, fontStyle: 'italic' }]}>No additional details.</Text>
          )}
        </Card>

        {notification.reference_id ? (
          <Card style={{ marginTop: spacing.lg }}>
            <View style={styles.linkRow}>
              <Ionicons name="link-outline" size={18} color={colors.info} />
              <Text style={[typography.captionMedium, { color: colors.textSecondary }]}>Reference</Text>
            </View>
            <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.xs }]} selectable>
              {notification.reference_id}
            </Text>
          </Card>
        ) : null}

        <View style={{ marginTop: spacing.xl }}>
          <Button title="Back to Notifications" variant="secondary" icon="arrow-back-outline" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  mainCard: { gap: spacing.xs },
  topRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  iconCircle: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  timeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.md },
  linkRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
});
