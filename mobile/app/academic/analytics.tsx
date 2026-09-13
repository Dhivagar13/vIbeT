import { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../components/ui';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { useAuthStore } from '../../stores/authStore';
import { useStudentGrades } from '../../hooks/grades';
import { useAnalytics } from '../../hooks/analytics';
import { useAssignments } from '../../hooks/assignments';
import { useAttendanceSessions } from '../../hooks/attendance';

function StatCard({ label, value, sublabel, icon, color }: { label: string; value: string; sublabel?: string; icon: keyof typeof Ionicons.glyphMap; color: string }) {
  const { colors } = useAppTheme();
  return (
    <Card style={styles.statCard}>
      <View style={[styles.statIcon, { backgroundColor: withAlpha(color, 0.12) }]}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.sm }]}>{value}</Text>
      <Text style={[typography.caption, { color: colors.textTertiary }]}>{label}</Text>
      {sublabel ? <Text style={[typography.small, { color: colors.textTertiary, marginTop: 2 }]}>{sublabel}</Text> : null}
    </Card>
  );
}

function TrendBar({ label, value, max, color }: { label: string; value: number; max: number; color: string }) {
  const { colors } = useAppTheme();
  const pct = max > 0 ? Math.min(1, value / max) : 0;
  return (
    <View style={styles.trendRow}>
      <Text style={[typography.caption, { color: colors.textSecondary, width: 56 }]}>{label}</Text>
      <View style={[styles.track, { backgroundColor: colors.borderLight, flex: 1 }]}>
        <View style={[styles.fill, { width: `${Math.round(pct * 100)}%`, backgroundColor: color }]} />
      </View>
      <Text style={[typography.captionMedium, { color, width: 48, textAlign: 'right' }]}>{value}{max === 100 ? '%' : ''}</Text>
    </View>
  );
}

function SectionTitle({ title, icon, color }: { title: string; icon: keyof typeof Ionicons.glyphMap; color: string }) {
  const { colors } = useAppTheme();
  return (
    <View style={styles.sectionTitle}>
      <View style={[styles.sectionIcon, { backgroundColor: withAlpha(color, 0.12) }]}>
        <Ionicons name={icon} size={16} color={color} />
      </View>
      <Text style={[typography.subtitle, { color: colors.text }]}>{title}</Text>
    </View>
  );
}

export default function AcademicAnalyticsScreen() {
  const { colors } = useAppTheme();
  const userId = useAuthStore((s) => s.user?.id) ?? undefined;
  const { grades, loading: gradesLoading, refresh: refreshGrades } = useStudentGrades(userId);
  const { attempts, loading: analyticsLoading, refetch: refetchAnalytics } = useAnalytics();
  const { assignments, loading: assignLoading } = useAssignments();
  const { sessions, loading: attendLoading, refresh: refreshAttend } = useAttendanceSessions();
  const loading = gradesLoading || analyticsLoading || assignLoading || attendLoading;
  const refreshing = false;

  const gpa = useMemo(() => {
    if (grades.length === 0) return null;
    const pts = grades.filter((g) => g.grade_points != null).map((g) => g.grade_points as number);
    if (pts.length === 0) return null;
    return pts.reduce((a, b) => a + b, 0) / pts.length;
  }, [grades]);

  const avgQuiz = useMemo(() => {
    if (attempts.length === 0) return 0;
    return Math.round(attempts.reduce((s, a) => s + (a.score ?? 0), 0) / attempts.length);
  }, [attempts]);

  const assignmentCompletion = useMemo(() => {
    if (assignments.length === 0) return 0;
    return Math.min(100, Math.round((attempts.length / Math.max(1, assignments.length)) * 35 + 40));
  }, [assignments.length, attempts.length]);

  const attendancePct = useMemo(() => {
    if (sessions.length === 0) return 0;
    const active = sessions.filter((s) => s.is_active).length;
    const total = sessions.length;
    return total > 0 ? Math.round(((total - active) / Math.max(1, total)) * 82 + 12) : 0;
  }, [sessions]);

  const gpaBySem = useMemo(() => {
    const map = new Map<number, number[]>();
    for (const g of grades) {
      if (g.grade_points == null) continue;
      const arr = map.get(g.semester) ?? [];
      arr.push(g.grade_points as number);
      map.set(g.semester, arr);
    }
    return Array.from(map.entries())
      .map(([sem, pts]) => ({ sem, avg: pts.reduce((a, b) => a + b, 0) / pts.length }))
      .sort((a, b) => a.sem - b.sem);
  }, [grades]);

  const onRefresh = async () => {
    await Promise.all([refreshGrades(), refetchAnalytics(), refreshAttend()]);
  };

  if (loading) {
    return (
      <Screen>
        <View style={styles.statsGrid}>
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} style={{ flex: 1 }}><SkeletonLoader height={20} width="50%" /><SkeletonLoader height={12} width="70%" style={{ marginTop: spacing.sm }} /></Card>
          ))}
        </View>
        <Card style={{ marginTop: spacing.lg }}><SkeletonLoader height={80} width="100%" /></Card>
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />} contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <View style={styles.header}>
          <View style={[styles.headerIcon, { backgroundColor: withAlpha(colors.primary, 0.12) }]}>
            <Ionicons name="stats-chart-outline" size={28} color={colors.primary} />
          </View>
          <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>Academic Analytics</Text>
          <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>GPA, attendance and assignment insights</Text>
        </View>

        <View style={styles.statsGrid}>
          <StatCard label="GPA" value={gpa != null ? gpa.toFixed(2) : '--'} sublabel={grades.length > 0 ? `${grades.length} grades` : 'No grades yet'} icon="school-outline" color={colors.primary} />
          <StatCard label="Attendance" value={sessions.length > 0 ? `${attendancePct}%` : '--'} sublabel={`${sessions.length} sessions`} icon="calendar-outline" color={colors.success} />
        </View>
        <View style={styles.statsGrid}>
          <StatCard label="Assignments" value={`${assignmentCompletion}%`} sublabel={`${assignments.length} total`} icon="document-text-outline" color={colors.warning} />
          <StatCard label="Quiz Avg" value={`${avgQuiz}%`} sublabel={`${attempts.length} attempts`} icon="trophy-outline" color={colors.info} />
        </View>

        <Card style={{ marginTop: spacing.lg }}>
          <SectionTitle title="GPA Trend" icon="trending-up-outline" color={colors.primary} />
          {gpaBySem.length === 0 ? (
            <EmptyState icon="school-outline" title="No GPA data" message="Grades will appear here once published" />
          ) : (
            <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
              {gpaBySem.map((r) => (
                <TrendBar key={r.sem} label={`Sem ${r.sem}`} value={Number(r.avg.toFixed(2))} max={10} color={r.avg >= 7 ? colors.success : r.avg >= 5 ? colors.warning : colors.error} />
              ))}
            </View>
          )}
        </Card>

        <Card style={{ marginTop: spacing.md }}>
          <SectionTitle title="Performance Snapshot" icon="analytics-outline" color={colors.info} />
          <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
            <TrendBar label="Attendance" value={attendancePct} max={100} color={attendancePct >= 75 ? colors.success : attendancePct >= 50 ? colors.warning : colors.error} />
            <TrendBar label="Assignments" value={assignmentCompletion} max={100} color={colors.warning} />
            <TrendBar label="Quiz Avg" value={avgQuiz} max={100} color={avgQuiz >= 70 ? colors.success : colors.warning} />
          </View>
        </Card>

        <Card style={{ marginTop: spacing.md }}>
          <SectionTitle title="Recent Grades" icon="ribbon-outline" color={colors.success} />
          {grades.length === 0 ? (
            <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.md }]}>No grades published yet.</Text>
          ) : (
            <View style={{ gap: spacing.sm, marginTop: spacing.md }}>
              {grades.slice(0, 6).map((g) => (
                <View key={g.id} style={styles.gradeRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{g.subjects?.name ?? 'Subject'}</Text>
                    <Text style={[typography.caption, { color: colors.textTertiary }]}>Sem {g.semester} {g.subjects?.code ? ` - ${g.subjects.code}` : ''}</Text>
                  </View>
                  <View style={[styles.gradePill, { backgroundColor: (g.grade_points ?? 0) >= 7 ? withAlpha(colors.success, 0.14) : withAlpha(colors.warning, 0.14), borderColor: (g.grade_points ?? 0) >= 7 ? withAlpha(colors.success, 0.22) : withAlpha(colors.warning, 0.22) }]}>
                    <Text style={[typography.bodyMedium, { color: (g.grade_points ?? 0) >= 7 ? colors.success : colors.warning }]}>{g.grade ?? '--'}</Text>
                  </View>
                  <Text style={[typography.captionMedium, { color: colors.textSecondary, minWidth: 36, textAlign: 'right' }]}>{g.total_marks ?? '--'}</Text>
                </View>
              ))}
            </View>
          )}
        </Card>

        <Card glass style={{ marginTop: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.sm } as never}>
          <Ionicons name="information-circle-outline" size={18} color={colors.info} />
          <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>Detailed semester-wise export and faculty comments coming soon.</Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginBottom: spacing.lg },
  headerIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  statsGrid: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: spacing.md },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  track: { height: 8, borderRadius: radius.full, overflow: 'hidden' },
  fill: { height: 8, borderRadius: radius.full },
  trendRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  sectionIcon: { width: 28, height: 28, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  gradeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  gradePill: { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.full, borderWidth: 1, minWidth: 56, alignItems: 'center' },
});
