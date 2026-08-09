import { useEffect, useState, useCallback } from 'react';
import { View, Text, ScrollView, StyleSheet, type DimensionValue } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { supabase } from '../../../lib/supabase';
import { useAuthStore } from '../../../stores/authStore';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button } from '../../../components/ui';
import { Avatar } from '../../../components/Avatar';
import { CardSkeleton } from '../../../components/SkeletonLoader';
import { useAppTheme } from '../../_layout';
import { spacing, typography, radius } from '../../../components/theme';

interface StaffStats {
  announcements: number;
  notes: number;
  pendingDoubts: number;
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function StaffDashboard() {
  return (
    <RequireRole roles={['faculty']}>
      <StaffDashboardContent />
    </RequireRole>
  );
}

function StaffDashboardContent() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const [stats, setStats] = useState<StaffStats>({ announcements: 0, notes: 0, pendingDoubts: 0 });
  const [loading, setLoading] = useState(true);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      const userId = profile?.id;
      if (!userId) return;

      const [announcementsRes, notesRes, doubtsRes] = await Promise.all([
        supabase.from('announcements').select('id', { count: 'exact', head: true }).eq('user_id', userId),
        supabase.from('notes').select('id', { count: 'exact', head: true }).eq('user_id', userId),
        supabase.from('doubts').select('id', { count: 'exact', head: true }).eq('resolved', false),
      ]);

      setStats({
        announcements: announcementsRes.count ?? 0,
        notes: notesRes.count ?? 0,
        pendingDoubts: doubtsRes.count ?? 0,
      });
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const displayName = profile?.full_name?.split(' ')[0] || profile?.username || '';

  const quickActions = [
    { label: 'Announcements', icon: 'megaphone-outline' as const, route: '/(tabs)/staff/announcements' },
    { label: 'Notes & Papers', icon: 'document-text-outline' as const, route: '/(tabs)/staff/content' },
    { label: 'Quizzes', icon: 'help-circle-outline' as const, route: '/(tabs)/staff/quizzes' },
    { label: 'Doubts', icon: 'chatbubbles-outline' as const, route: '/(tabs)/staff/doubts' },
    { label: 'IAT Marks Entry', icon: 'create-outline' as const, route: '/staff/marks' },
    { label: 'Grade Publishing', icon: 'trophy-outline' as const, route: '/staff/grades' },
  ];

  if (loading) {
    return (
      <Screen>
        <View style={styles.greetingRow}>
          <View style={{ flex: 1 }}>
            <SkeletonLine width={200} height={28} />
            <SkeletonLine width={140} height={16} style={{ marginTop: spacing.sm }} />
          </View>
          <SkeletonCircle size={48} />
        </View>
        <View style={styles.statsRow}>
          {[1, 2, 3].map((i) => (
            <Card key={i} style={styles.statCard}>
              <CardSkeleton />
            </Card>
          ))}
        </View>
        <View style={styles.actionsGrid}>
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} style={styles.actionCard}>
              <SkeletonLine width={40} height={40} borderRadius={20} />
              <SkeletonLine width={80} height={14} style={{ marginTop: spacing.sm }} />
            </Card>
          ))}
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Greeting Header */}
        <View style={styles.greetingRow}>
          <View style={{ flex: 1 }}>
            <Text style={[typography.heading, { color: colors.text }]}>
              {getGreeting()}
            </Text>
            {displayName ? (
              <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>
                {displayName}
              </Text>
            ) : null}
          </View>
          <Avatar
            uri={profile?.avatar_url}
            name={profile?.full_name || profile?.username}
            size={48}
          />
        </View>

        {/* Stats Cards */}
        <View style={styles.statsRow}>
          <Card style={{ flex: 1, alignItems: 'center' as const, paddingVertical: spacing.lg, borderLeftColor: colors.primary, borderLeftWidth: 3 }}>
            <Ionicons name="megaphone-outline" size={22} color={colors.primary} />
            <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm }]}>
              {stats.announcements}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Announcements</Text>
          </Card>
          <Card style={{ flex: 1, alignItems: 'center' as const, paddingVertical: spacing.lg, borderLeftColor: colors.success, borderLeftWidth: 3 }}>
            <Ionicons name="document-text-outline" size={22} color={colors.success} />
            <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm }]}>
              {stats.notes}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>My Notes</Text>
          </Card>
          <Card style={{ flex: 1, alignItems: 'center' as const, paddingVertical: spacing.lg, borderLeftColor: colors.warning, borderLeftWidth: 3 }}>
            <Ionicons name="help-circle-outline" size={22} color={colors.warning} />
            <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm }]}>
              {stats.pendingDoubts}
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Pending Doubts</Text>
          </Card>
        </View>

        {/* Quick Actions */}
        <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.xxl, marginBottom: spacing.md }]}>
          Quick Actions
        </Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action) => (
            <Card
              key={action.label}
              style={styles.actionCard}
              onPress={() => router.push(action.route as never)}
            >
              <View style={[styles.actionIconWrap, { backgroundColor: colors.primaryLight + '20' }]}>
                <Ionicons name={action.icon} size={28} color={colors.primary} />
              </View>
              <Text style={[typography.captionMedium, { color: colors.text, marginTop: spacing.sm, textAlign: 'center' }]}>
                {action.label}
              </Text>
            </Card>
          ))}
        </View>

        <View style={{ height: spacing.xxl }} />
      </ScrollView>
    </Screen>
  );
}

// ---- Inline skeleton primitives ----
import { SkeletonLoader } from '../../../components/SkeletonLoader';

function SkeletonLine({
  width,
  height,
  borderRadius,
  style,
}: {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: object;
}) {
  return (
    <SkeletonLoader
      width={width}
      height={height}
      borderRadius={borderRadius}
      style={style}
    />
  );
}

function SkeletonCircle({ size, style }: { size: number; style?: object }) {
  return (
    <SkeletonLoader
      width={size}
      height={size}
      borderRadius={size / 2}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.lg,
  },
  actionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  actionCard: {
    width: '47%',
    alignItems: 'center',
    paddingVertical: spacing.xl,
  },
  actionIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
