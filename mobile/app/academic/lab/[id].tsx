import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl, Linking, Alert } from 'react-native';
import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../../components/ui';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { Avatar } from '../../../components/Avatar';
import { Badge } from '../../../components/Badge';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../../components/theme';
import { useLabSessionDetail } from '../../../hooks/lab';

function statusColor(status: string, colors: ReturnType<typeof useAppTheme>['colors']): string {
  if (status === 'completed') return colors.success;
  if (status === 'ongoing') return colors.warning;
  if (status === 'cancelled') return colors.error;
  return colors.primary;
}

function gradeColor(grade: string | null, colors: ReturnType<typeof useAppTheme>['colors']): string {
  if (!grade) return colors.textTertiary;
  if (grade === 'A' || grade === 'S') return colors.success;
  if (grade === 'B') return colors.info;
  if (grade === 'C') return colors.warning;
  return colors.error;
}

export default function LabSubmissionDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const { session, attendance, loading, error, refresh } = useLabSessionDetail(id);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'present' | 'submitted' | 'graded'>('all');

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <Screen>
        <Card style={{ marginBottom: spacing.md }}><SkeletonLoader height={22} width="50%" /><SkeletonLoader height={14} width="80%" style={{ marginTop: spacing.sm }} /><SkeletonLoader height={14} width="60%" style={{ marginTop: spacing.xs }} /></Card>
        <View style={{ flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md }}>
          {[1, 2, 3].map((i) => (<SkeletonLoader key={i} height={72} borderRadius={radius.lg} style={{ flex: 1 }} />))}
        </View>
        {[1, 2, 3].map((i) => (<Card key={i} style={{ marginTop: spacing.sm }}><SkeletonLoader height={16} width="40%" /><SkeletonLoader height={12} width="70%" style={{ marginTop: spacing.sm }} /></Card>))}
      </Screen>
    );
  }

  if (error || !session) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>{error || 'Lab session not found'}</Text>
        <TouchableOpacity onPress={refresh} style={[styles.retryBtn, { backgroundColor: colors.primary, marginTop: spacing.lg }]}>
          <Text style={[typography.bodyMedium, { color: colors.textInverse }]}>Retry</Text>
        </TouchableOpacity>
      </Screen>
    );
  }

  const total = attendance.length;
  const present = attendance.filter((a) => a.is_present).length;
  const submitted = attendance.filter((a) => !!a.submission_url).length;
  const graded = attendance.filter((a) => !!a.grade).length;

  const filtered = attendance.filter((a) => {
    if (filter === 'present') return !!a.is_present;
    if (filter === 'submitted') return !!a.submission_url;
    if (filter === 'graded') return !!a.grade;
    return true;
  });

  const openUrl = async (url: string) => {
    try {
      const can = await Linking.canOpenURL(url);
      if (can) await Linking.openURL(url);
      else Alert.alert('Cannot open link', url);
    } catch {
      Alert.alert('Error', 'Failed to open submission');
    }
  };

  return (
    <Screen style={{ padding: spacing.lg }}>
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}>
        <Card style={styles.mainCard}>
          <View style={styles.cardHeader}>
            <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, gap: spacing.sm }}>
              <View style={[styles.iconBox, { backgroundColor: colors.primaryTint }]}>
                <Ionicons name="flask-outline" size={20} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{session.subjects?.name ?? 'Lab Session'}</Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>{session.subjects?.code ?? ''} · Lab {session.lab_number}</Text>
              </View>
            </View>
            <Badge label={session.status} color={statusColor(session.status, colors)} />
          </View>

          {session.experiment_name ? <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.md }]}>{session.experiment_name}</Text> : null}
          {session.experiment_description ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs }]}>{session.experiment_description}</Text> : null}

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <View style={styles.metaGrid}>
            <View style={styles.metaItem}>
              <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
              <Text style={[typography.caption, { color: colors.textSecondary }]}>{session.session_date}</Text>
            </View>
            <View style={styles.metaItem}>
              <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
              <Text style={[typography.caption, { color: colors.textSecondary }]}>{session.start_time} - {session.end_time}</Text>
            </View>
            {session.profiles?.full_name ? (
              <View style={styles.metaItem}>
                <Avatar name={session.profiles.full_name} size={18} />
                <Text style={[typography.caption, { color: colors.textSecondary }]}>{session.profiles.full_name}</Text>
              </View>
            ) : null}
            {session.max_students ? (
              <View style={styles.metaItem}>
                <Ionicons name="people-outline" size={14} color={colors.textSecondary} />
                <Text style={[typography.caption, { color: colors.textSecondary }]}>Capacity {session.max_students}</Text>
              </View>
            ) : null}
          </View>
        </Card>

        <View style={styles.statsRow}>
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[typography.heading, { color: colors.text }]}>{total}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Total</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[typography.heading, { color: colors.success }]}>{present}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Present</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[typography.heading, { color: colors.info }]}>{submitted}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Submitted</Text>
          </View>
          <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={[typography.heading, { color: colors.warning }]}>{graded}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Graded</Text>
          </View>
        </View>

        <View style={styles.barRow}>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Attendance</Text>
              <Text style={[typography.captionMedium, { color: colors.text }]}>{total ? Math.round((present / total) * 100) : 0}%</Text>
            </View>
            <View style={[styles.track, { backgroundColor: colors.borderLight }]}>
              <View style={[styles.fill, { width: `${total ? (present / total) * 100 : 0}%`, backgroundColor: colors.success }]} />
            </View>
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Submissions</Text>
              <Text style={[typography.captionMedium, { color: colors.text }]}>{total ? Math.round((submitted / total) * 100) : 0}%</Text>
            </View>
            <View style={[styles.track, { backgroundColor: colors.borderLight }]}>
              <View style={[styles.fill, { width: `${total ? (submitted / total) * 100 : 0}%`, backgroundColor: colors.info }]} />
            </View>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0, marginTop: spacing.lg, marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {(['all', 'present', 'submitted', 'graded'] as const).map((f) => {
              const active = f === filter;
              return (
                <TouchableOpacity key={f} onPress={() => setFilter(f)} activeOpacity={0.7} style={[styles.filterChip, { backgroundColor: active ? colors.primary : colors.surface, borderColor: active ? colors.primary : colors.border }]}>
                  <Text style={[typography.captionMedium, { color: active ? colors.textInverse : colors.textSecondary }]}>{f[0].toUpperCase() + f.slice(1)}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        <View style={{ gap: spacing.sm }}>
          {filtered.length === 0 ? (
            <Card>
              {total === 0 ? (
                <EmptyState icon="people-outline" title="No attendance records" message="Attendance for this lab session has not been recorded yet." />
              ) : (
                <EmptyState icon="search-outline" title="No results" message={`No records match ${filter} filter.`} />
              )}
            </Card>
          ) : (
            filtered.map((r) => {
              const name = r.profiles?.full_name || r.profiles?.username || r.student_id.slice(0, 8);
              return (
                <View key={r.id} style={[styles.recordCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <View style={styles.recordHeader}>
                    <Avatar name={name} size={36} uri={r.profiles?.avatar_url} />
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{name}</Text>
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>{r.is_present ? 'Present' : 'Absent'} {r.submitted_at ? `· ${new Date(r.submitted_at).toLocaleDateString()}` : ''}</Text>
                    </View>
                    <View style={[styles.presenceDot, { backgroundColor: r.is_present ? colors.success : colors.textTertiary }]} />
                  </View>

                  <View style={styles.recordMeta}>
                    <View style={[styles.statusPill, { backgroundColor: r.is_present ? withAlpha(colors.success, 0.12) : withAlpha(colors.textTertiary, 0.12), borderColor: r.is_present ? withAlpha(colors.success, 0.18) : colors.border }]}>
                      <Ionicons name={r.is_present ? 'checkmark-circle' : 'close-circle'} size={14} color={r.is_present ? colors.success : colors.textTertiary} />
                      <Text style={[typography.captionMedium, { color: r.is_present ? colors.success : colors.textTertiary, fontSize: 12 }]}>{r.is_present ? 'Present' : 'Absent'}</Text>
                    </View>
                    {r.grade ? (
                      <View style={[styles.statusPill, { backgroundColor: withAlpha(gradeColor(r.grade, colors), 0.12), borderColor: withAlpha(gradeColor(r.grade, colors), 0.18) }]}>
                        <Text style={[typography.captionMedium, { color: gradeColor(r.grade, colors), fontSize: 12 }]}>{r.grade}</Text>
                      </View>
                    ) : r.submission_url ? (
                      <View style={[styles.statusPill, { backgroundColor: withAlpha(colors.info, 0.12), borderColor: withAlpha(colors.info, 0.18) }]}>
                        <Text style={[typography.caption, { color: colors.info, fontSize: 12 }]}>Submitted</Text>
                      </View>
                    ) : (
                      <View style={[styles.statusPill, { backgroundColor: colors.borderLight, borderColor: colors.border }]}>
                        <Text style={[typography.caption, { color: colors.textTertiary, fontSize: 12 }]}>Pending</Text>
                      </View>
                    )}
                  </View>

                  {r.submission_url ? (
                    <TouchableOpacity onPress={() => openUrl(r.submission_url!)} activeOpacity={0.7} style={[styles.submissionRow, { backgroundColor: colors.background, borderColor: colors.border }]}>
                      <Ionicons name="link-outline" size={14} color={colors.info} />
                      <Text style={[typography.caption, { color: colors.info, flex: 1 }]} numberOfLines={1}>{r.submission_url}</Text>
                      <Ionicons name="open-outline" size={14} color={colors.info} />
                    </TouchableOpacity>
                  ) : null}
                </View>
              );
            })
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  retryBtn: { paddingHorizontal: spacing.xl, paddingVertical: spacing.md, borderRadius: radius.md },
  mainCard: { gap: 0 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.md },
  metaGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, borderRadius: radius.lg, borderWidth: 1, gap: 2 },
  barRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  track: { height: 6, borderRadius: radius.full, overflow: 'hidden', marginTop: spacing.xs },
  fill: { height: 6, borderRadius: radius.full },
  filterChip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: radius.full, borderWidth: 1 },
  recordCard: { borderRadius: radius.lg, borderWidth: 1, padding: spacing.md, gap: spacing.sm },
  recordHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  presenceDot: { width: 10, height: 10, borderRadius: 5 },
  recordMeta: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
  statusPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  submissionRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.sm, borderRadius: radius.md, borderWidth: 1, marginTop: 2 },
});
