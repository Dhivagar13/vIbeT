import { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, RefreshControl, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withDelay, withTiming, interpolate } from 'react-native-reanimated';
import { Screen } from '../../components/ui';
import { GlassCard } from '../../components/GlassCard';
import { SectionHeader } from '../../components/SectionHeader';
import { Badge } from '../../components/Badge';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { usePlacementDrives, useMyApplications } from '../../hooks/placement';

function AnimatedEntry({ index, children }: { index: number; children: React.ReactNode }) {
  const enter = useSharedValue(0);
  useEffect(() => {
    enter.value = withDelay(index * 70, withTiming(1, { duration: 420 }));
  }, []);
  const style = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [
      { translateY: interpolate(enter.value, [0, 1], [14, 0]) },
      { scale: interpolate(enter.value, [0, 1], [0.97, 1]) },
    ],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

export default function PlacementDashboardScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { drives, loading: drivesLoading, refresh: refreshDrives } = usePlacementDrives();
  const { applications, loading: appsLoading, refresh: refreshApps } = useMyApplications();
  const loading = drivesLoading || appsLoading;
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refreshDrives(), refreshApps()]);
    setRefreshing(false);
  };

  const upcoming = drives.filter((d) => d.status === 'scheduled').length;
  const totalDrives = drives.length;
  const applied = applications.length;

  if (loading && !refreshing) {
    return (
      <Screen>
        <View style={styles.skeletonGrid}>
          {[1, 2, 3].map((i) => (
            <GlassCard key={i} style={{ flex: 1, padding: spacing.lg, gap: spacing.sm }}>
              <SkeletonLoader height={20} width={36} borderRadius={radius.full} />
              <SkeletonLoader height={22} width="60%" borderRadius={radius.sm} />
              <SkeletonLoader height={12} width="80%" borderRadius={radius.sm} />
            </GlassCard>
          ))}
        </View>
        {[1, 2, 3].map((i) => (
          <GlassCard key={i} style={{ padding: spacing.lg, marginTop: spacing.md, flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
            <SkeletonLoader width={44} height={44} borderRadius={12} />
            <View style={{ flex: 1, gap: spacing.xs }}>
              <SkeletonLoader height={14} width="70%" borderRadius={radius.sm} />
              <SkeletonLoader height={12} width="50%" borderRadius={radius.sm} />
            </View>
          </GlassCard>
        ))}
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />} contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <View style={styles.titleRow}>
          <Text style={[typography.heading, { color: colors.text }]}>Placement</Text>
          <View style={[styles.livePill, { backgroundColor: withAlpha(colors.success, isDark ? 0.18 : 0.12), borderColor: withAlpha(colors.success, isDark ? 0.28 : 0.18) }]}>
            <View style={[styles.liveDot, { backgroundColor: colors.success }]} />
            <Text style={[typography.small, { color: colors.success, fontSize: 10, letterSpacing: 0.4 }]}>{upcoming} upcoming</Text>
          </View>
        </View>
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2, marginBottom: spacing.lg }]}>Track drives, applications and interviews</Text>

        <View style={styles.statsRow}>
          {[
            { label: 'Total Drives', value: totalDrives, icon: 'briefcase-outline' as const, color: colors.info, bg: withAlpha(colors.info, isDark ? 0.18 : 0.1) },
            { label: 'Applied', value: applied, icon: 'checkmark-done-outline' as const, color: colors.success, bg: withAlpha(colors.success, isDark ? 0.18 : 0.1) },
            { label: 'Upcoming', value: upcoming, icon: 'calendar-outline' as const, color: colors.warning, bg: withAlpha(colors.warning, isDark ? 0.18 : 0.1) },
          ].map((s, idx) => (
            <AnimatedEntry key={s.label} index={idx}>
              <GlassCard style={styles.statCard}>
                <View style={[styles.statIcon, { backgroundColor: s.bg, borderColor: withAlpha(s.color, 0.18), borderWidth: 1 }]}>
                  <Ionicons name={s.icon} size={20} color={s.color} />
                </View>
                <Text style={[typography.heading, { color: colors.text, fontSize: 22, lineHeight: 28 }]}>{s.value}</Text>
                <Text style={[typography.captionMedium, { color: colors.textSecondary, textAlign: 'center' }]}>{s.label}</Text>
              </GlassCard>
            </AnimatedEntry>
          ))}
        </View>

        <SectionHeader title="Quick Actions" style={{ marginTop: spacing.xl }} />
        <View style={{ gap: spacing.md }}>
          {[
            { title: 'Browse Drives', subtitle: 'View all placement drives and apply', icon: 'list-outline' as const, color: colors.primary, bg: withAlpha(colors.primary, isDark ? 0.18 : 0.1), route: '/placement/drives' },
            { title: 'Companies', subtitle: 'Explore hiring companies', icon: 'business-outline' as const, color: colors.info, bg: withAlpha(colors.info, isDark ? 0.18 : 0.1), route: '/placement/companies' },
            { title: 'My Applications', subtitle: `${applied} application${applied !== 1 ? 's' : ''} submitted`, icon: 'document-text-outline' as const, color: colors.success, bg: withAlpha(colors.success, isDark ? 0.18 : 0.1), route: '/placement/my-applications' },
          ].map((a, idx) => (
            <AnimatedEntry key={a.title} index={idx + 3}>
              <TouchableOpacity activeOpacity={0.82} onPress={() => router.push(a.route as any)} style={{ }}>
                <GlassCard style={styles.actionCard}>
                  <View style={[styles.actionIcon, { backgroundColor: a.bg, borderColor: withAlpha(a.color, 0.18), borderWidth: 1 }]}>
                    <Ionicons name={a.icon} size={22} color={a.color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]}>{a.title}</Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>{a.subtitle}</Text>
                  </View>
                  <View style={[styles.chevronWrap, { backgroundColor: withAlpha(colors.primary, isDark ? 0.12 : 0.07), borderColor: withAlpha(colors.border, isDark ? 0.5 : 1) }]}>
                    <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
                  </View>
                </GlassCard>
              </TouchableOpacity>
            </AnimatedEntry>
          ))}
        </View>

        {drives.length > 0 ? (
          <View style={{ marginTop: spacing.xl }}>
            <SectionHeader title="Recent Drives" actionLabel="View all" onAction={() => router.push('/placement/drives' as any)} />
            <View style={{ gap: spacing.sm }}>
              {drives.slice(0, 3).map((d, idx) => (
                <AnimatedEntry key={d.id} index={idx + 6}>
                  <TouchableOpacity activeOpacity={0.82} onPress={() => router.push(`/placement/drives/${d.id}` as any)}>
                    <GlassCard style={styles.recentCard}>
                      <View style={[styles.recentIcon, { backgroundColor: withAlpha(colors.primary, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.primary, 0.18), borderWidth: 1 }]}>
                        <Text style={[typography.bodyMedium, { color: colors.primary }]}>{d.companies?.name?.[0] || '?'}</Text>
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{d.companies?.name || 'Company'}</Text>
                        <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>{d.drive_date}{d.venue ? ` · ${d.venue}` : ''}</Text>
                      </View>
                      <Badge label={d.status} color={d.status === 'scheduled' ? colors.info : d.status === 'completed' ? colors.success : colors.textTertiary} />
                    </GlassCard>
                  </TouchableOpacity>
                </AnimatedEntry>
              ))}
            </View>
          </View>
        ) : (
          <View style={{ marginTop: spacing.xl }}>
            <GlassCard style={{ padding: spacing.lg }}>
              <EmptyState icon="briefcase-outline" title="No drives yet" message="Placement drives will appear here once scheduled" />
            </GlassCard>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  livePill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.sm, paddingVertical: 5, borderRadius: radius.full, borderWidth: 1 },
  liveDot: { width: 7, height: 7, borderRadius: 4 },
  skeletonGrid: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  statsRow: { flexDirection: 'row', gap: spacing.md },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: spacing.lg, paddingHorizontal: spacing.md, gap: spacing.xs, borderRadius: radius.xl, minWidth: 0 },
  statIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  actionCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg, borderRadius: radius.xl },
  actionIcon: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  chevronWrap: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  recentCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg },
  recentIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
