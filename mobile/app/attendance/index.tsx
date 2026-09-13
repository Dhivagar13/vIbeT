import { useMemo, useState } from 'react';
import { View, Text, StyleSheet, FlatList, RefreshControl, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../components/ui';
import { Chip } from '../../components/Chip';
import { Badge } from '../../components/Badge';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { useAttendanceSessions } from '../../hooks/attendance';
import { useSubjects } from '../../hooks/subjects';
import type { AttendanceSession } from '../../lib/types';

type StatusFilter = 'all' | 'present' | 'absent' | 'late';
type SubjectFilter = string;

function statusForSession(s: AttendanceSession): { label: string; color: string; icon: keyof typeof Ionicons.glyphMap } {
  if (!s.is_active) return { label: 'Completed', color: '#10B981', icon: 'checkmark-circle-outline' };
  return { label: 'Active', color: '#0EA5E9', icon: 'pulse-outline' };
}

export default function AttendanceHistoryScreen() {
  const { colors } = useAppTheme();
  const [status, setStatus] = useState<StatusFilter>('all');
  const [subjectId, setSubjectId] = useState<SubjectFilter>('all');
  const { sessions, loading, refresh } = useAttendanceSessions(subjectId !== 'all' ? { subject_id: subjectId } : undefined);
  const { subjects } = useSubjects();

  const total = sessions.length;
  const active = sessions.filter((s) => s.is_active).length;
  const completed = total - active;
  const pct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const filtered = useMemo(() => {
    let list = sessions;
    if (status === 'present') list = list.filter((s) => !s.is_active);
    if (status === 'absent') list = list.filter((s) => s.is_active);
    if (status === 'late') list = list.filter((s) => s.is_lab_session);
    return list;
  }, [sessions, status]);

  const subjectOptions = useMemo(() => [{ id: 'all', name: 'All Subjects' }, ...subjects], [subjects]);

  if (loading) {
    return (
      <Screen>
        <View style={styles.statsRow}>
          {[1, 2, 3].map((i) => (
            <Card key={i} style={{ flex: 1 }}><SkeletonLoader height={20} width="50%" /><SkeletonLoader height={12} width="70%" style={{ marginTop: spacing.sm }} /></Card>
          ))}
        </View>
        <View style={{ gap: spacing.md, marginTop: spacing.md }}>
          {[1, 2, 3].map((i) => (
            <Card key={i}><SkeletonLoader height={16} width="65%" /><SkeletonLoader height={12} width="50%" style={{ marginTop: spacing.sm }} /></Card>
          ))}
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View style={[styles.headerIcon, { backgroundColor: withAlpha(colors.success, 0.12) }]}>
                <Ionicons name="calendar-outline" size={28} color={colors.success} />
              </View>
              <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>Attendance</Text>
              <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>History across all subjects</Text>
            </View>

            <View style={styles.statsRow}>
              <Card style={[styles.statCard, { borderColor: withAlpha(colors.primary, 0.14) } as never]}>
                <Text style={[typography.subtitle, { color: colors.primary }]}>{total}</Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Sessions</Text>
              </Card>
              <Card style={[styles.statCard, { borderColor: withAlpha(colors.success, 0.14) } as never]}>
                <Text style={[typography.subtitle, { color: colors.success }]}>{completed}</Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Completed</Text>
              </Card>
              <Card style={[styles.statCard, { borderColor: withAlpha(colors.info, 0.14) } as never]}>
                <Text style={[typography.subtitle, { color: colors.info }]}>{pct}%</Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Coverage</Text>
              </Card>
            </View>

            <View style={[styles.progressCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.progressHeader}>
                <Text style={[typography.captionMedium, { color: colors.textSecondary }]}>Attendance overview</Text>
                <Text style={[typography.captionMedium, { color: active > 0 ? colors.info : colors.success }]}>{active > 0 ? `${active} active` : 'All done'}</Text>
              </View>
              <View style={[styles.track, { backgroundColor: colors.borderLight }]}>
                <View style={[styles.fill, { width: `${pct}%`, backgroundColor: pct >= 75 ? colors.success : pct >= 50 ? colors.warning : colors.error }]} />
              </View>
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, marginTop: spacing.md }} style={{ flexGrow: 0 }}>
              {subjectOptions.map((s) => (
                <Chip key={s.id} label={s.name} selected={subjectId === s.id} onPress={() => setSubjectId(s.id)} />
              ))}
            </ScrollView>

            <View style={styles.chipRow}>
              {(['all', 'present', 'absent', 'late'] as StatusFilter[]).map((f) => (
                <Chip key={f} label={f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)} selected={status === f} onPress={() => setStatus(f)} />
              ))}
            </View>
          </>
        }
        renderItem={({ item }) => {
          const st = statusForSession(item);
          return (
            <Card style={styles.itemCard}>
              <View style={styles.itemTop}>
                <View style={[styles.iconBox, { backgroundColor: withAlpha(st.color, 0.12) }]}>
                  <Ionicons name={st.icon} size={18} color={st.color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{item.subjects?.name ?? 'Session'}</Text>
                  <Text style={[typography.caption, { color: colors.textTertiary }]} numberOfLines={1}>
                    {item.session_date} - {item.start_time} to {item.end_time} {item.lab_number ? `| Lab ${item.lab_number}` : ''} {item.subjects?.code ? `| ${item.subjects.code}` : ''}
                  </Text>
                </View>
                <Badge label={st.label} color={st.color} />
              </View>
              {(item.is_lab_session || item.location_id) ? (
                <View style={styles.metaRow}>
                  {item.is_lab_session ? (
                    <View style={[styles.metaPill, { backgroundColor: withAlpha(colors.info, 0.1), borderColor: withAlpha(colors.info, 0.16) }]}>
                      <Ionicons name="flask-outline" size={12} color={colors.info} />
                      <Text style={[typography.small, { color: colors.info }]}>Lab</Text>
                    </View>
                  ) : null}
                  {item.departments?.name ? <Text style={[typography.caption, { color: colors.textTertiary }]}>{item.departments.name}</Text> : null}
                </View>
              ) : null}
            </Card>
          );
        }}
        ListEmptyComponent={<EmptyState icon="calendar-outline" title="No sessions" message="No attendance sessions match the selected filters" />}
        contentContainerStyle={filtered.length === 0 ? { flex: 1 } : { paddingBottom: spacing.xl, gap: spacing.sm }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginBottom: spacing.md },
  headerIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, borderWidth: 1 },
  progressCard: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.md },
  progressHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: spacing.sm },
  track: { height: 8, borderRadius: radius.full, overflow: 'hidden' },
  fill: { height: 8, borderRadius: radius.full },
  chipRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md, marginBottom: spacing.lg, flexWrap: 'wrap' },
  itemCard: { gap: spacing.sm },
  itemTop: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  metaPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.full, borderWidth: 1 },
});
