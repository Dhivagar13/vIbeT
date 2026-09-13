import { useState, useMemo } from 'react';
import { View, Text, ScrollView, StyleSheet, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../components/ui';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { EmptyState } from '../../components/EmptyState';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { usePlacementDrives, useMyApplications } from '../../hooks/placement';
import { useAnalytics } from '../../hooks/analytics';

function StatCard({ label, value, sub, icon, color }: { label: string; value: string; sub?: string; icon: keyof typeof Ionicons.glyphMap; color: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={[styles.statIcon, { backgroundColor: withAlpha(color, 0.12) }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm }]}>{value}</Text>
      <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>{label}</Text>
      {sub ? <Text style={[typography.caption, { color: colors.textTertiary, fontSize: 11, marginTop: 2 }]}>{sub}</Text> : null}
    </View>
  );
}

function Bar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const { colors } = useAppTheme();
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <View style={{ gap: 6 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={[typography.captionMedium, { color: colors.text }]}>{label}</Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>{value}</Text>
      </View>
      <View style={[styles.track, { backgroundColor: colors.borderLight }]}>
        <View style={[styles.fill, { width: `${pct}%`, backgroundColor: color }]} />
      </View>
    </View>
  );
}

export default function PlacementAnalyticsScreen() {
  const { colors } = useAppTheme();
  const { drives, loading: drivesLoading, refresh: refreshDrives } = usePlacementDrives();
  const { applications, loading: appsLoading, refresh: refreshApps } = useMyApplications();
  const { attempts, loading: analyticsLoading } = useAnalytics();
  const [refreshing, setRefreshing] = useState(false);
  const loading = drivesLoading || appsLoading || analyticsLoading;

  const onRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refreshDrives(), refreshApps()]);
    setRefreshing(false);
  };

  const totalDrives = drives.length;
  const applied = applications.length;
  const selected = applications.filter((a) => a.status === 'selected').length;
  const shortlisted = applications.filter((a) => a.status === 'shortlisted').length;
  const rejected = applications.filter((a) => a.status === 'rejected').length;
  const selectionRate = applied ? Math.round((selected / applied) * 100) : 0;

  const avgPackage = useMemo(() => {
    const vals = drives.map((d) => d.companies?.ctc_max).filter((v): v is number => typeof v === 'number' && v > 0);
    if (vals.length === 0) return 0;
    return Math.round(vals.reduce((s, v) => s + v, 0) / vals.length);
  }, [drives]);

  const packageBuckets = useMemo(() => {
    const buckets = [
      { label: '< 3 LPA', min: 0, max: 3, count: 0 },
      { label: '3-6 LPA', min: 3, max: 6, count: 0 },
      { label: '6-10 LPA', min: 6, max: 10, count: 0 },
      { label: '10+ LPA', min: 10, max: 999, count: 0 },
    ];
    for (const d of drives) {
      const ctc = d.companies?.ctc_max ?? d.companies?.ctc_min ?? null;
      if (ctc == null) continue;
      const v = Number(ctc);
      const b = buckets.find((x) => v >= x.min && v < x.max) ?? buckets[buckets.length - 1];
      if (v >= 10) buckets[3].count++;
      else b.count++;
    }
    return buckets;
  }, [drives]);

  const maxBucket = Math.max(...packageBuckets.map((b) => b.count), 1);

  const timeline = useMemo(() => {
    const map: Record<string, number> = {};
    for (const d of drives) {
      const key = d.drive_date?.slice(0, 7) ?? 'Unknown';
      map[key] = (map[key] ?? 0) + 1;
    }
    return Object.entries(map)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6);
  }, [drives]);

  const maxTimeline = Math.max(...timeline.map(([, c]) => c), 1);

  const topCompanies = useMemo(() => {
    const map: Record<string, { name: string; count: number; ctc: number | null }> = {};
    for (const d of drives) {
      const name = d.companies?.name ?? 'Unknown';
      if (!map[name]) map[name] = { name, count: 0, ctc: d.companies?.ctc_max ?? null };
      map[name].count++;
    }
    return Object.values(map).sort((a, b) => b.count - a.count).slice(0, 4);
  }, [drives]);

  if (loading && !refreshing) {
    return (
      <Screen>
        <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md }}>
          {[1, 2, 3].map((i) => (<SkeletonLoader key={i} height={96} borderRadius={radius.lg} style={{ flex: 1 }} />))}
        </View>
        <SkeletonLoader height={160} borderRadius={radius.lg} />
        <SkeletonLoader height={140} borderRadius={radius.lg} style={{ marginTop: spacing.md }} />
      </Screen>
    );
  }

  return (
    <Screen style={{ padding: spacing.lg }}>
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />} contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <Text style={[typography.heading, { color: colors.text }]}>Placement Analytics</Text>
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs }]}>Applied vs selected, packages and timeline</Text>

        <View style={styles.statsGrid}>
          <StatCard label="Total Drives" value={String(totalDrives)} icon="briefcase-outline" color={colors.info} />
          <StatCard label="Applied" value={String(applied)} sub={`${shortlisted} shortlisted`} icon="document-text-outline" color={colors.primary} />
          <StatCard label="Selected" value={String(selected)} sub={`${selectionRate}% rate`} icon="checkmark-done-outline" color={colors.success} />
          <StatCard label="Avg Package" value={avgPackage ? `${avgPackage} LPA` : '-'} sub={avgPackage ? 'max CTC avg' : 'No data'} icon="cash-outline" color={colors.warning} />
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.cardHeader}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>Application Funnel</Text>
            <View style={[styles.ratePill, { backgroundColor: withAlpha(colors.success, 0.12), borderColor: withAlpha(colors.success, 0.18) }]}>
              <Text style={[typography.captionMedium, { color: colors.success, fontSize: 12 }]}>{selectionRate}% selected</Text>
            </View>
          </View>
          <View style={{ gap: spacing.md, marginTop: spacing.md }}>
            <Bar label="Applied" value={applied} max={Math.max(applied, 1)} color={colors.primary} />
            <Bar label="Shortlisted" value={shortlisted} max={Math.max(applied, 1)} color={colors.info} />
            <Bar label="Selected" value={selected} max={Math.max(applied, 1)} color={colors.success} />
            <Bar label="Rejected" value={rejected} max={Math.max(applied, 1)} color={colors.error} />
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md }}>
            <View style={[styles.funnelBox, { backgroundColor: colors.primaryTint, borderColor: withAlpha(colors.primary, 0.15) }]}>
              <Text style={[typography.captionMedium, { color: colors.primary, fontSize: 11 }]}>Applied</Text>
              <Text style={[typography.bodyMedium, { color: colors.text }]}>{applied}</Text>
            </View>
            <View style={{ justifyContent: 'center' }}>
              <Ionicons name="chevron-forward" size={14} color={colors.textTertiary} />
            </View>
            <View style={[styles.funnelBox, { backgroundColor: colors.infoLight, borderColor: withAlpha(colors.info, 0.15) }]}>
              <Text style={[typography.captionMedium, { color: colors.info, fontSize: 11 }]}>Shortlisted</Text>
              <Text style={[typography.bodyMedium, { color: colors.text }]}>{shortlisted}</Text>
            </View>
            <View style={{ justifyContent: 'center' }}>
              <Ionicons name="chevron-forward" size={14} color={colors.textTertiary} />
            </View>
            <View style={[styles.funnelBox, { backgroundColor: colors.successLight, borderColor: withAlpha(colors.success, 0.15) }]}>
              <Text style={[typography.captionMedium, { color: colors.success, fontSize: 11 }]}>Selected</Text>
              <Text style={[typography.bodyMedium, { color: colors.text }]}>{selected}</Text>
            </View>
          </View>
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[typography.bodyMedium, { color: colors.text }]}>Package Distribution</Text>
          <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 2 }]}>CTC max per drive</Text>
          <View style={{ gap: spacing.md, marginTop: spacing.md }}>
            {packageBuckets.map((b) => (
              <View key={b.label} style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>{b.label}</Text>
                  <Text style={[typography.captionMedium, { color: colors.text }]}>{b.count} drives</Text>
                </View>
                <View style={[styles.track, { backgroundColor: colors.borderLight }]}>
                  <View style={[styles.fill, { width: `${(b.count / maxBucket) * 100}%`, backgroundColor: b.label === '10+ LPA' ? colors.success : b.label === '6-10 LPA' ? colors.info : b.label === '3-6 LPA' ? colors.primary : colors.warning }]} />
                </View>
              </View>
            ))}
          </View>
          {totalDrives === 0 ? <View style={{ marginTop: spacing.md }}><EmptyState icon="cash-outline" title="No package data" message="Company CTC data will appear here once drives are scheduled." /></View> : null}
        </View>

        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[typography.bodyMedium, { color: colors.text }]}>Drives Timeline</Text>
          <Text style={[typography.caption, { color: colors.textTertiary }]}>Last 6 months</Text>
          <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
            {timeline.length === 0 ? (
              <Text style={[typography.caption, { color: colors.textTertiary }]}>No drives scheduled yet</Text>
            ) : (
              timeline.map(([month, count]) => (
                <View key={month} style={styles.timelineRow}>
                  <Text style={[typography.captionMedium, { color: colors.textSecondary, width: 72 }]}>{month}</Text>
                  <View style={[styles.track, { flex: 1, backgroundColor: colors.borderLight }]}>
                    <View style={[styles.fill, { width: `${(count / maxTimeline) * 100}%`, backgroundColor: colors.primary }]} />
                  </View>
                  <Text style={[typography.captionMedium, { color: colors.text, width: 28, textAlign: 'right' }]}>{count}</Text>
                </View>
              ))
            )}
          </View>
        </View>

        {topCompanies.length > 0 ? (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>Top Companies</Text>
            <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
              {topCompanies.map((c) => (
                <View key={c.name} style={[styles.companyRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                  <View style={[styles.companyIcon, { backgroundColor: colors.primaryTint }]}>
                    <Text style={[typography.bodyMedium, { color: colors.primary }]}>{c.name[0]}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{c.name}</Text>
                    <Text style={[typography.caption, { color: colors.textTertiary }]}>{c.count} {c.count === 1 ? 'drive' : 'drives'}{c.ctc ? ` · ${c.ctc} LPA` : ''}</Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        ) : null}

        {attempts.length > 0 ? (
          <Card style={{ marginTop: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm } as never}>
            <Ionicons name="analytics-outline" size={16} color={colors.info} />
            <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>{attempts.length} quiz attempts tracked · Avg score {Math.round(attempts.reduce((s, a) => s + (a.score ?? 0), 0) / Math.max(1, attempts.length))}%</Text>
          </Card>
        ) : null}

        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
          <TouchableOpacity onPress={onRefresh} activeOpacity={0.7} style={[styles.actionBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Ionicons name="refresh-outline" size={16} color={colors.textSecondary} />
            <Text style={[typography.captionMedium, { color: colors.textSecondary }]}>Refresh</Text>
          </TouchableOpacity>
          <View style={[styles.infoBox, { backgroundColor: withAlpha(colors.info, 0.08), borderColor: withAlpha(colors.info, 0.14) }]}>
            <Ionicons name="information-circle-outline" size={14} color={colors.info} />
            <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>Data from placement drives and your applications.</Text>
          </View>
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, marginTop: spacing.md },
  statCard: { width: '47%', alignItems: 'center', paddingVertical: spacing.md, borderRadius: radius.lg, borderWidth: 1, gap: 2 },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  card: { marginTop: spacing.md, padding: spacing.lg, borderRadius: radius.lg, borderWidth: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  ratePill: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  track: { height: 8, borderRadius: radius.full, overflow: 'hidden' },
  fill: { height: 8, borderRadius: radius.full },
  funnelBox: { flex: 1, alignItems: 'center', paddingVertical: spacing.sm, borderRadius: radius.md, borderWidth: 1, gap: 2 },
  timelineRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  companyRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.md, borderWidth: 1 },
  companyIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  actionBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full, borderWidth: 1 },
  infoBox: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.md, borderWidth: 1 },
});
