import { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, RefreshControl, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { staffApi, doubtsApi } from '../../../lib/api';
import { useAuthStore } from '../../../stores/authStore';
import { Card, Button } from '../../ui';
import { Avatar } from '../../Avatar';
import { CardSkeleton, SkeletonLoader } from '../../SkeletonLoader';
import { useAppTheme } from '../../theme';
import { spacing, typography, radius, withAlpha } from '../../theme';
import { styles } from './styles';

interface StaffStats {
  announcements: number;
  notes: number;
  pendingDoubts: number;
}

interface StaffDashboardSectionProps {
  onSwitchToCreate: () => void;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function StaffDashboardSection({ onSwitchToCreate }: StaffDashboardSectionProps) {
  const { colors, isDark } = useAppTheme();
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const [stats, setStats] = useState<StaffStats>({ announcements: 0, notes: 0, pendingDoubts: 0 });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const userId = profile?.id;
      if (!userId) return;

      const [announcements, notes, pendingDoubts] = await Promise.all([
        staffApi.countMyAnnouncements(),
        staffApi.countMyNotes(),
        doubtsApi.countPendingDoubts(),
      ]);

      setStats({
        announcements,
        notes,
        pendingDoubts,
      });
    } catch {
      // silent
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchStats();
  };

  const displayName = profile?.full_name?.split(' ')[0] || profile?.username || 'Professor';

  const quickActions: { label: string; icon: keyof typeof Ionicons.glyphMap; route: Href }[] = [
    { label: 'Announcements', icon: 'megaphone-outline' as const, route: '/(tabs)/staff/announcements' },
    { label: 'Notes & Papers', icon: 'document-text-outline' as const, route: '/(tabs)/staff/content' },
    { label: 'Assignments', icon: 'clipboard-outline' as const, route: '/staff/assignments' },
    { label: 'Notes Manage', icon: 'create-outline' as const, route: '/staff/notes' },
    { label: 'Quizzes', icon: 'help-circle-outline' as const, route: '/(tabs)/staff/quizzes' },
    { label: 'Doubts', icon: 'chatbubbles-outline' as const, route: '/(tabs)/staff/doubts' },
    { label: 'IAT Marks Entry', icon: 'create-outline' as const, route: '/(tabs)/staff/marks' },
    { label: 'Grade Publishing', icon: 'trophy-outline' as const, route: '/(tabs)/staff/grades' },
    { label: 'Students', icon: 'people-outline' as const, route: '/staff/students' },
    { label: 'Reports', icon: 'bar-chart-outline' as const, route: '/staff/reports' },
  ];

  if (loading && !refreshing) {
    return (
      <View style={{ paddingTop: spacing.md }}>
        <View style={styles.greetingRow}>
          <View style={styles.greetingTextWrap}>
            <SkeletonLoader width={180} height={26} borderRadius={8} />
            <SkeletonLoader width={120} height={16} borderRadius={6} style={{ marginTop: spacing.xs }} />
          </View>
          <SkeletonLoader width={50} height={50} borderRadius={25} />
        </View>
        <View style={styles.statsRow}>
          {[1, 2, 3].map((i) => (
            <Card key={i} glass style={styles.statCard}>
              <CardSkeleton />
            </Card>
          ))}
        </View>
        <View style={styles.actionsGrid}>
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} glass style={styles.actionCard}>
              <SkeletonLoader width={48} height={48} borderRadius={24} />
              <SkeletonLoader width={76} height={14} borderRadius={6} style={{ marginTop: spacing.sm }} />
            </Card>
          ))}
        </View>
      </View>
    );
  }

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Greeting Header */}
      <View style={styles.greetingRow}>
        <View style={styles.greetingTextWrap}>
          <View style={styles.roleBadgeRow}>
            <View
              style={[
                styles.roleBadge,
                { backgroundColor: withAlpha(colors.primary, isDark ? 0.25 : 0.12) },
              ]}
            >
              <Text style={[typography.small, { color: colors.primary, fontWeight: '700', textTransform: 'uppercase' }]}>
                {profile?.role || 'Faculty'}
              </Text>
            </View>
          </View>
          <Text style={[typography.heading, { color: colors.text }]}>
            {getGreeting()}
          </Text>
          <Text style={[typography.body, { color: colors.textSecondary, marginTop: 2 }]}>
            {displayName}
          </Text>
        </View>
        <Avatar
          uri={profile?.avatar_url}
          name={profile?.full_name || profile?.username}
          size={52}
        />
      </View>

      {/* Quick Create Highlight Hero Card */}
      <Card
        glass
        style={[
          styles.quickCreateHero,
          {
            borderColor: withAlpha(colors.primary, 0.35),
            borderTopColor: isDark ? 'rgba(255, 255, 255, 0.25)' : 'rgba(255, 255, 255, 0.95)',
          },
        ]}
      >
        <View style={styles.heroRow}>
          <View style={{ flex: 1, paddingRight: spacing.sm }}>
            <Text style={[typography.subtitle, { color: colors.text, fontWeight: '700' }]}>
              Publish Course Content
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
              Post lecture notes, question papers, and announcements directly to your students.
            </Text>
          </View>
          <Button
            title="Create"
            icon="add-circle"
            size="sm"
            variant="primary"
            onPress={onSwitchToCreate}
          />
        </View>
      </Card>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <Card
          glass
          style={[
            styles.statCard,
            { borderLeftColor: colors.primary, borderLeftWidth: 3.5 },
          ]}
        >
          <View style={[styles.statIconWrap, { backgroundColor: withAlpha(colors.primary, 0.14) }]}>
            <Ionicons name="megaphone-outline" size={20} color={colors.primary} />
          </View>
          <Text style={[typography.heading, { color: colors.text, marginTop: spacing.xs }]}>
            {stats.announcements}
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>Announcements</Text>
        </Card>

        <Card
          glass
          style={[
            styles.statCard,
            { borderLeftColor: colors.success, borderLeftWidth: 3.5 },
          ]}
        >
          <View style={[styles.statIconWrap, { backgroundColor: withAlpha(colors.success, 0.14) }]}>
            <Ionicons name="document-text-outline" size={20} color={colors.success} />
          </View>
          <Text style={[typography.heading, { color: colors.text, marginTop: spacing.xs }]}>
            {stats.notes}
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>My Notes</Text>
        </Card>

        <Card
          glass
          style={[
            styles.statCard,
            { borderLeftColor: colors.warning, borderLeftWidth: 3.5 },
          ]}
        >
          <View style={[styles.statIconWrap, { backgroundColor: withAlpha(colors.warning, 0.14) }]}>
            <Ionicons name="help-circle-outline" size={20} color={colors.warning} />
          </View>
          <Text style={[typography.heading, { color: colors.text, marginTop: spacing.xs }]}>
            {stats.pendingDoubts}
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>Pending Doubts</Text>
        </Card>
      </View>

      {/* Quick Actions Header */}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.md }}>
        <Text style={[typography.subtitle, { color: colors.text, fontWeight: '700' }]}>
          Faculty Operations
        </Text>
        <Text style={[typography.caption, { color: colors.textTertiary }]}>
          {quickActions.length} tools
        </Text>
      </View>

      {/* Actions Grid */}
      <View style={styles.actionsGrid}>
        {quickActions.map((action) => (
          <Card
            key={action.label}
            glass
            style={styles.actionCard}
            onPress={() => router.push(action.route)}
          >
            <View style={[styles.actionIconWrap, { backgroundColor: withAlpha(colors.primary, 0.12) }]}>
              <Ionicons name={action.icon} size={26} color={colors.primary} />
            </View>
            <Text
              numberOfLines={1}
              style={[typography.captionMedium, { color: colors.text, marginTop: spacing.sm, textAlign: 'center', fontWeight: '600' }]}
            >
              {action.label}
            </Text>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}
