import { View, Text, StyleSheet, FlatList, RefreshControl, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../components/ui';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { useAnalytics } from '../../hooks/analytics';

function StatCard({ label, value, icon, color }: { label: string; value: string; icon: keyof typeof Ionicons.glyphMap; color: string }) {
  const { colors } = useAppTheme();
  return (
    <Card style={{ ...styles.statCard, flex: 1 } as never}>
      <View style={{ ...styles.statIcon, backgroundColor: withAlpha(color, 0.12) } as never}>
        <Ionicons name={icon} size={18} color={color} />
      </View>
      <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.sm }]}>{value}</Text>
      <Text style={[typography.caption, { color: colors.textTertiary }]}>{label}</Text>
    </Card>
  );
}

export default function AnalyticsScreen() {
  const { colors } = useAppTheme();
  const { attempts, loading, error, refetch } = useAnalytics();

  const avgScore = attempts.length > 0 ? Math.round(attempts.reduce((s, a) => s + (a.score ?? 0), 0) / attempts.length) : 0;
  const bestScore = attempts.length > 0 ? Math.max(...attempts.map((a) => a.score ?? 0)) : 0;

  if (loading) {
    return (
      <Screen>
        <View style={styles.statsRow}>
          {[1, 2, 3].map((i) => (
            <Card key={i} style={{ flex: 1 }}><SkeletonLoader height={20} width="50%" /><SkeletonLoader height={14} width="70%" style={{ marginTop: spacing.sm }} /></Card>
          ))}
        </View>
        <Card style={{ marginTop: spacing.lg }}><SkeletonLoader height={80} width="100%" /></Card>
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
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <View style={styles.header}>
          <View style={{ ...styles.headerIcon, backgroundColor: withAlpha(colors.info, 0.12) } as never}>
            <Ionicons name="analytics-outline" size={28} color={colors.info} />
          </View>
          <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>Analytics</Text>
          <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>
            Your quiz performance at a glance
          </Text>
        </View>

        <View style={styles.statsRow}>
          <StatCard label="Attempts" value={String(attempts.length)} icon="repeat-outline" color={colors.primary} />
          <StatCard label="Avg Score" value={`${avgScore}%`} icon="trending-up-outline" color={colors.success} />
          <StatCard label="Best" value={`${bestScore}%`} icon="trophy-outline" color={colors.warning} />
        </View>

        {attempts.length === 0 ? (
          <Card style={{ marginTop: spacing.lg }}>
            <EmptyState icon="bar-chart-outline" title="No attempts yet" message="Take a quiz to see analytics here" />
          </Card>
        ) : (
          <>
            <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.lg, marginBottom: spacing.md }]}>Recent Attempts</Text>
            <View style={{ gap: spacing.sm }}>
              {attempts.slice(0, 10).map((a) => (
                <Card key={a.id} style={styles.attemptCard}>
                  <View style={styles.attemptRow}>
                    <View style={{ flex: 1 }}>
                      <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{a.quiz_title}</Text>
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>{new Date(a.created_at).toLocaleDateString()}</Text>
                    </View>
                    <View style={{ ...styles.scorePill, backgroundColor: (a.score ?? 0) >= 70 ? withAlpha(colors.success, 0.14) : withAlpha(colors.warning, 0.14), borderColor: (a.score ?? 0) >= 70 ? withAlpha(colors.success, 0.22) : withAlpha(colors.warning, 0.22) } as never}>
                      <Text style={[typography.bodyMedium, { color: (a.score ?? 0) >= 70 ? colors.success : colors.warning }]}>{a.score ?? 0}%</Text>
                    </View>
                  </View>
                  <View style={{ ...styles.track, backgroundColor: colors.borderLight, marginTop: spacing.sm } as never}>
                    <View style={{ ...styles.fill, width: `${Math.min(100, a.score ?? 0)}%`, backgroundColor: (a.score ?? 0) >= 70 ? colors.success : colors.warning } as never} />
                  </View>
                </Card>
              ))}
            </View>
          </>
        )}

        <Card glass style={{ marginTop: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.sm } as never}>
          <Ionicons name="information-circle-outline" size={18} color={colors.info} />
          <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>
            Detailed breakdowns by subject and time range coming soon.
          </Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: spacing.lg },
  headerIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.md },
  statCard: { alignItems: 'center', paddingVertical: spacing.md },
  statIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  attemptCard: { gap: spacing.xs },
  attemptRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  scorePill: { paddingHorizontal: spacing.md, paddingVertical: 6, borderRadius: radius.full, borderWidth: 1, minWidth: 64, alignItems: 'center' },
  track: { height: 6, borderRadius: radius.full, overflow: 'hidden' },
  fill: { height: 6, borderRadius: radius.full },
});
