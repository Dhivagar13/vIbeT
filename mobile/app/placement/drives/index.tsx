import { useState, useMemo, useEffect } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withDelay, withTiming, interpolate } from 'react-native-reanimated';
import { Screen } from '../../../components/ui';
import { GlassCard } from '../../../components/GlassCard';
import { SearchBar } from '../../../components/SearchBar';
import { Badge } from '../../../components/Badge';
import { Avatar } from '../../../components/Avatar';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonLoader, CardSkeleton } from '../../../components/SkeletonLoader';
import { SectionHeader } from '../../../components/SectionHeader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../../components/theme';
import { usePlacementDrives, useMyApplications } from '../../../hooks/placement';
import type { PlacementDrive } from '../../../lib/types';

type Filter = 'all' | 'upcoming' | 'applied' | 'closed';

function AnimatedEntry({ index, children }: { index: number; children: React.ReactNode }) {
  const enter = useSharedValue(0);
  useEffect(() => {
    enter.value = withDelay(index * 65, withTiming(1, { duration: 380 }));
  }, []);
  const style = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [{ translateY: interpolate(enter.value, [0, 1], [12, 0]) }, { scale: interpolate(enter.value, [0, 1], [0.98, 1]) }],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

export default function PlacementDrivesScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { drives, loading, refresh } = usePlacementDrives();
  const { applications } = useMyApplications();
  const [filter, setFilter] = useState<Filter>('all');
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const appliedIds = useMemo(() => new Set(applications.map((a) => a.drive_id)), [applications]);

  const filtered = useMemo(() => {
    let result: PlacementDrive[] = drives;
    if (filter === 'upcoming') result = result.filter((d) => d.status === 'scheduled');
    else if (filter === 'closed') result = result.filter((d) => d.status === 'completed' || d.status === 'cancelled');
    else if (filter === 'applied') result = result.filter((d) => appliedIds.has(d.id));
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter((d) => d.companies?.name.toLowerCase().includes(q) || d.venue?.toLowerCase().includes(q) || d.eligibility_criteria?.toLowerCase().includes(q));
    }
    return result;
  }, [drives, filter, search, appliedIds]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <Screen>
        <SkeletonLoader height={48} borderRadius={radius.lg} style={{ marginBottom: spacing.md }} />
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md }}>
          {[1, 2, 3, 4].map((i) => <SkeletonLoader key={i} width={84} height={36} borderRadius={radius.full} />)}
        </View>
        {[1, 2, 3].map((i) => (
          <GlassCard key={i} style={{ padding: spacing.lg, marginBottom: spacing.md }}>
            <CardSkeleton />
          </GlassCard>
        ))}
      </Screen>
    );
  }

  const filters: { key: Filter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'upcoming', label: 'Upcoming' },
    { key: 'applied', label: 'Applied' },
    { key: 'closed', label: 'Closed' },
  ];

  return (
    <Screen>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />}
        ListHeaderComponent={
          <>
            <View style={styles.titleRow}>
              <Text style={[typography.heading, { color: colors.text }]}>Drives</Text>
              <View style={[styles.countPill, { backgroundColor: withAlpha(colors.primary, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.primary, isDark ? 0.28 : 0.16) }]}>
                <Text style={[typography.small, { color: colors.primary, fontSize: 11 }]}>{filtered.length} found</Text>
              </View>
            </View>
            <SearchBar value={search} onChangeText={setSearch} placeholder="Search drives, companies..." style={{ marginBottom: spacing.md, marginTop: spacing.md }} />
            <View style={styles.filterRow}>
              {filters.map((f) => {
                const active = filter === f.key;
                return (
                  <TouchableOpacity key={f.key} onPress={() => setFilter(f.key)} activeOpacity={0.78} style={[styles.filterChip, { backgroundColor: active ? colors.primary : withAlpha(colors.surface, isDark ? 0.65 : 0.9), borderColor: active ? withAlpha(colors.primary, 1) : withAlpha(colors.border, isDark ? 0.5 : 1), borderTopColor: active ? withAlpha('#FFFFFF', 0.28) : withAlpha('#FFFFFF', isDark ? 0.14 : 0.9) }, active ? { shadowColor: colors.primary, shadowOffset: { width: 0, height: 3 }, shadowOpacity: isDark ? 0.3 : 0.18, shadowRadius: 6, elevation: 2 } : null]}>
                    <Text style={[typography.captionMedium, { color: active ? colors.textInverse : colors.text }]}>{f.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <SectionHeader title={`${filtered.length} ${filtered.length === 1 ? 'drive' : 'drives'} found`} style={{ marginBottom: spacing.md }} />
          </>
        }
        contentContainerStyle={{ paddingBottom: spacing.xl, gap: spacing.md }}
        renderItem={({ item, index }) => {
          const isApplied = appliedIds.has(item.id);
          const ctcLabel = item.companies?.ctc_min && item.companies?.ctc_max ? `${(item.companies.ctc_min / 100000).toFixed(1)} - ${(item.companies.ctc_max / 100000).toFixed(1)} LPA` : item.companies?.ctc_max ? `${(item.companies.ctc_max / 100000).toFixed(1)} LPA` : null;
          return (
            <AnimatedEntry index={index}>
              <TouchableOpacity activeOpacity={0.82} onPress={() => router.push(`/placement/drives/${item.id}` as any)}>
                <GlassCard style={styles.card}>
                  <View style={styles.cardHeader}>
                    {item.companies?.logo_url ? <Avatar uri={item.companies.logo_url} size={42} /> : (
                      <View style={[styles.logoFallback, { backgroundColor: withAlpha(colors.primary, isDark ? 0.2 : 0.12), borderColor: withAlpha(colors.primary, 0.18), borderWidth: 1 }]}>
                        <Text style={[typography.bodyMedium, { color: colors.primary }]}>{item.companies?.name?.[0] || '?'}</Text>
                      </View>
                    )}
                    <View style={{ flex: 1, marginLeft: spacing.sm }}>
                      <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{item.companies?.name || 'Company'}</Text>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                        <View style={[styles.datePill, { backgroundColor: withAlpha(colors.textTertiary, isDark ? 0.14 : 0.08), borderColor: withAlpha(colors.border, isDark ? 0.4 : 1) }]}>
                          <Ionicons name="calendar-outline" size={10} color={colors.textSecondary} />
                          <Text style={[typography.small, { color: colors.textSecondary, fontSize: 10 }]}>{item.drive_date}</Text>
                        </View>
                        {item.venue ? <Text style={[typography.caption, { color: colors.textTertiary }]} numberOfLines={1}>· {item.venue}</Text> : null}
                      </View>
                    </View>
                    <Badge label={item.status} color={item.status === 'scheduled' ? colors.info : item.status === 'completed' ? colors.success : colors.textTertiary} />
                  </View>
                  {item.eligibility_criteria ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]} numberOfLines={2}>{item.eligibility_criteria}</Text> : null}
                  <View style={[styles.divider, { backgroundColor: withAlpha(colors.border, isDark ? 0.6 : 1) }]} />
                  <View style={styles.cardFooter}>
                    <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center', flexWrap: 'wrap', flex: 1 }}>
                      {ctcLabel ? <Badge label={ctcLabel} color={colors.primary} /> : null}
                      {isApplied ? <View style={[styles.appliedBadge, { backgroundColor: withAlpha(colors.success, isDark ? 0.2 : 0.12), borderColor: withAlpha(colors.success, isDark ? 0.28 : 0.18) }]}><Ionicons name="checkmark-circle" size={13} color={colors.success} /><Text style={[typography.small, { color: colors.success, fontSize: 11 }]}>Applied</Text></View> : null}
                      {item.registration_deadline ? <Text style={[typography.caption, { color: colors.textTertiary, fontSize: 12 }]}>Deadline: {new Date(item.registration_deadline).toLocaleDateString()}</Text> : null}
                    </View>
                    <View style={[styles.chevronWrap, { backgroundColor: withAlpha(colors.primary, isDark ? 0.12 : 0.07), borderColor: withAlpha(colors.border, isDark ? 0.5 : 1) }]}>
                      <Ionicons name="chevron-forward" size={14} color={colors.textTertiary} />
                    </View>
                  </View>
                </GlassCard>
              </TouchableOpacity>
            </AnimatedEntry>
          );
        }}
        ListEmptyComponent={<GlassCard style={{ padding: spacing.lg, marginTop: spacing.md }}><EmptyState icon="briefcase-outline" title="No drives found" message="Try a different filter or search" /></GlassCard>}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  countPill: { paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.full, borderWidth: 1 },
  filterRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md },
  filterChip: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full, borderWidth: 1, overflow: 'hidden' },
  card: { padding: spacing.lg, gap: spacing.sm, borderRadius: radius.xl },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  logoFallback: { width: 42, height: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  datePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.full, borderWidth: 1 },
  divider: { height: StyleSheet.hairlineWidth, marginTop: spacing.sm },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xs },
  appliedBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  chevronWrap: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1, marginLeft: spacing.sm },
});
