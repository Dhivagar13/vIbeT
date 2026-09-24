import { useMemo } from 'react';
import { FlatList, Text, View, StyleSheet, Pressable, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { hrefs } from '../../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../../components/ui';
import { Badge } from '../../../components/Badge';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../../components/theme';
import { useAuthStore } from '../../../stores/authStore';
import { useSkillResults } from '../../../hooks/skills';

function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function SkillResultsScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { results, loading, error, refetch } = useSkillResults(user?.id);

  const stats = useMemo(() => {
    if (results.length === 0) return { avg: 0, best: 0, count: 0 };
    const avg = Math.round(results.reduce((a, r) => a + r.score, 0) / results.length);
    const best = Math.max(...results.map((r) => r.score));
    return { avg, best, count: results.length };
  }, [results]);

  if (loading) {
    return (
      <Screen>
        <SkeletonLoader height={22} width="40%" />
        <View style={{ marginTop: spacing.md, gap: spacing.md }}>
          {[1, 2, 3].map((i) => (
            <Card key={i}><SkeletonLoader height={14} width="60%" /><SkeletonLoader height={10} width="30%" style={{ marginTop: spacing.sm }} /></Card>
          ))}
        </View>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md }]}>{error}</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={results}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
        ListHeaderComponent={
          <>
            <Text style={[typography.heading, { color: colors.text }]}>Results</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg }]}>Your assessment history and performance</Text>
            <View style={styles.statsRow}>
              <Card style={styles.statCard}>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Attempts</Text>
                <Text style={[typography.heading, { color: colors.text }]}>{stats.count}</Text>
              </Card>
              <Card style={styles.statCard}>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Avg Score</Text>
                <Text style={[typography.heading, { color: colors.primary }]}>{stats.avg}%</Text>
              </Card>
              <Card style={styles.statCard}>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Best</Text>
                <Text style={[typography.heading, { color: colors.success }]}>{stats.best}%</Text>
              </Card>
            </View>
          </>
        }
        renderItem={({ item }) => {
          const color = item.score >= 70 ? colors.success : item.score >= 40 ? colors.warning : colors.error;
          return (
            <Pressable onPress={() => router.push(hrefs.resultDetail(item.id))}>
              <Card style={styles.card}>
                <View style={styles.row}>
                  <View style={[styles.scoreBox, { backgroundColor: withAlpha(color, 0.12), borderColor: withAlpha(color, 0.22) }]}>
                    <Text style={[typography.subtitle, { color }]}>{item.score}%</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{item.skill_assessments?.title ?? 'Assessment'}</Text>
                    <Text style={[typography.caption, { color: colors.textTertiary }]}>{formatDate(item.completed_at)} - {item.answers.length} questions</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                </View>
                <View style={styles.metaRow}>
                  <Badge label={item.skill_assessments?.level ?? 'Assessment'} color={color} />
                  <View style={[styles.barTrack, { backgroundColor: colors.borderLight }]}>
                    <View style={[styles.barFill, { backgroundColor: color, width: `${item.score}%` }]} />
                  </View>
                </View>
              </Card>
            </Pressable>
          );
        }}
        ListEmptyComponent={<EmptyState icon="analytics-outline" title="No results yet" message="Complete an assessment to see your results here" actionLabel="Browse Assessments" onAction={() => router.push(hrefs.assessments())} />}
        contentContainerStyle={results.length === 0 ? { flex: 1 } : { paddingBottom: spacing.xl, gap: spacing.md }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  statsRow: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  statCard: { flex: 1, alignItems: 'center', paddingVertical: spacing.md },
  card: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  scoreBox: { width: 56, height: 56, borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.sm },
  barTrack: { flex: 1, height: 6, borderRadius: radius.full, overflow: 'hidden' },
  barFill: { height: 6, borderRadius: radius.full },
});
