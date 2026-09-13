import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { hrefs } from '../../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { useAdminStats } from '../../../hooks/admin';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button } from '../../../components/ui';
import { useAppTheme } from '../../../components/theme';
import { spacing, typography, radius, withAlpha } from '../../../components/theme';
import { SkeletonLoader } from '../../../components/SkeletonLoader';

export default function AdminDashboard() {
  return (
    <RequireRole roles={['admin']}>
      <DashboardContent />
    </RequireRole>
  );
}

interface StatItem {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  colorKey: 'primary' | 'success' | 'info' | 'warning' | 'textSecondary' | 'error';
}

const STAT_ITEMS: StatItem[] = [
  { key: 'total_users', label: 'Users', icon: 'people', colorKey: 'primary' },
  { key: 'total_students', label: 'Students', icon: 'school', colorKey: 'info' },
  { key: 'total_faculty', label: 'Faculty', icon: 'briefcase', colorKey: 'success' },
  { key: 'total_admins', label: 'Admins', icon: 'shield', colorKey: 'primary' },
  { key: 'total_notes', label: 'Notes', icon: 'document-text', colorKey: 'info' },
  { key: 'total_papers', label: 'Papers', icon: 'newspaper', colorKey: 'success' },
  { key: 'total_announcements', label: 'Announcements', icon: 'megaphone', colorKey: 'warning' },
  { key: 'total_quizzes', label: 'Quizzes', icon: 'help-circle', colorKey: 'primary' },
  { key: 'total_doubts', label: 'Doubts', icon: 'help-buoy', colorKey: 'info' },
  { key: 'pending_doubts', label: 'Pending Doubts', icon: 'alert-circle', colorKey: 'warning' },
  { key: 'total_answers', label: 'Answers', icon: 'chatbubble', colorKey: 'success' },
  { key: 'total_attempts', label: 'Attempts', icon: 'stats-chart', colorKey: 'primary' },
];

function DashboardContent() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { stats, loading, error, refetch } = useAdminStats();

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 110 }}>
        <Text style={[typography.subtitle, { color: colors.textSecondary, marginBottom: spacing.lg }]}>
          Overview
        </Text>

        {loading ? (
          <View style={styles.statsGrid}>
            {Array.from({ length: 8 }).map((_, i) => (
              <Card key={i} style={styles.statCard}>
                <View style={styles.skeletonRow}>
                  <SkeletonLoader width={36} height={36} borderRadius={18} />
                  <View style={{ flex: 1, gap: 6 }}>
                    <SkeletonLoader width="60%" height={18} />
                    <SkeletonLoader width="40%" height={12} />
                  </View>
                </View>
              </Card>
            ))}
          </View>
        ) : error ? (
          <View style={styles.errorBox}>
            <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
            <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>
              {error}
            </Text>
            <Button
              title="Retry"
              variant="secondary"
              size="sm"
              onPress={refetch}
              style={{ marginTop: spacing.lg }}
            />
          </View>
        ) : (
          <View style={styles.statsGrid}>
            {STAT_ITEMS.map((item) => {
              const value = stats ? (stats as unknown as Record<string, number>)[item.key] ?? 0 : 0;
              const color = colors[item.colorKey];
              return (
                <Card key={item.key} style={styles.statCard}>
                  <View style={styles.statRow}>
                    <View style={[styles.iconCircle, { backgroundColor: withAlpha(color, 0.2) }]}>
                      <Ionicons name={item.icon} size={20} color={color} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.heading, { color: colors.text }]}>{value}</Text>
                      <Text style={[typography.caption, { color: colors.textSecondary }]}>{item.label}</Text>
                    </View>
                  </View>
                </Card>
              );
            })}
          </View>
        )}

        <Text style={[typography.subtitle, { color: colors.textSecondary, marginTop: spacing.xxl, marginBottom: spacing.lg }]}>
          Quick Actions
        </Text>

        <View style={styles.actionsGrid}>
          <Button
            title="Manage Users"
            variant="primary"
            icon="person-add-outline"
            onPress={() => router.push('/(tabs)/admin/users')}
            style={styles.actionBtn}
          />
          <Button
            title="Departments"
            variant="secondary"
            icon="business"
            onPress={() => router.push('/(tabs)/admin/departments')}
            style={styles.actionBtn}
          />
          <Button
            title="Content"
            variant="secondary"
            icon="document-text"
            onPress={() => router.push('/(tabs)/admin/content')}
            style={styles.actionBtn}
          />
          <Button
            title="Announcements"
            variant="secondary"
            icon="megaphone"
            onPress={() => router.push('/(tabs)/admin/announcements')}
            style={styles.actionBtn}
          />
          <Button
            title="Roles"
            variant="secondary"
            icon="shield-checkmark"
            onPress={() => router.push(hrefs.adminRoles())}
            style={styles.actionBtn}
          />
          <Button
            title="Settings"
            variant="secondary"
            icon="settings"
            onPress={() => router.push(hrefs.adminSettings())}
            style={styles.actionBtn}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  errorBox: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    padding: spacing.md,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  actionsGrid: {
    gap: spacing.md,
  },
  actionBtn: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
  },
});
