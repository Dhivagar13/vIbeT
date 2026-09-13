import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFacultyReports } from '../../hooks/faculty';
import { RequireRole } from '../../components/RequireRole';
import { Screen, Card, Button } from '../../components/ui';
import { useAppTheme } from '../../components/theme';
import { spacing, typography } from '../../components/theme';

export default function FacultyReportsScreen() {
  return (
    <RequireRole roles={['faculty']}>
      <FacultyReportsContent />
    </RequireRole>
  );
}

function FacultyReportsContent() {
  const { colors } = useAppTheme();
  const { data, loading, error, refetch } = useFacultyReports();

  if (loading) {
    return (
      <Screen style={styles.centered}>
        <Text style={[typography.body, { color: colors.textSecondary }]}>Loading reports...</Text>
      </Screen>
    );
  }

  if (error || !data) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>{error ?? 'Failed to load'}</Text>
        <Button title="Retry" variant="secondary" size="sm" onPress={refetch} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  const resolved = data.doubtsTotal - data.doubtsPending;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing.lg, paddingBottom: spacing.xxl }}>
        <View style={styles.grid}>
          <Card style={styles.statCard}>
            <View style={[styles.iconWrap, { backgroundColor: colors.primary + '18' }]}>
              <Ionicons name="trophy-outline" size={20} color={colors.primary} />
            </View>
            <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm }]}>{data.totalAttempts}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>Quiz Attempts</Text>
          </Card>
          <Card style={styles.statCard}>
            <View style={[styles.iconWrap, { backgroundColor: colors.success + '18' }]}>
              <Ionicons name="chatbubbles-outline" size={20} color={colors.success} />
            </View>
            <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm }]}>{data.doubtsTotal}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>Total Doubts</Text>
          </Card>
          <Card style={styles.statCard}>
            <View style={[styles.iconWrap, { backgroundColor: colors.warning + '18' }]}>
              <Ionicons name="hourglass-outline" size={20} color={colors.warning} />
            </View>
            <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm }]}>{data.doubtsPending}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>Pending Doubts</Text>
          </Card>
          <Card style={styles.statCard}>
            <View style={[styles.iconWrap, { backgroundColor: colors.info + '18' }]}>
              <Ionicons name="checkmark-circle-outline" size={20} color={colors.info} />
            </View>
            <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm }]}>{resolved}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>Resolved Doubts</Text>
          </Card>
        </View>

        <Card>
          <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>Marks Distribution</Text>
          <View style={styles.kvRow}>
            <Text style={[typography.body, { color: colors.textSecondary }]}>Avg IAT Marks</Text>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>{data.iatAvg != null ? data.iatAvg.toFixed(1) : '-'}</Text>
          </View>
          <View style={styles.barTrack}>
            <View style={[styles.barFill, { backgroundColor: colors.primary, width: data.iatAvg != null ? `${Math.min(100, (data.iatAvg / 20) * 100)}%` : '0%' }]} />
          </View>
        </Card>

        <Card>
          <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.md }]}>Attempts by Quiz</Text>
          {data.attemptsByQuiz.length === 0 ? (
            <Text style={[typography.caption, { color: colors.textTertiary }]}>No attempts yet.</Text>
          ) : (
            <View style={{ gap: spacing.sm }}>
              {data.attemptsByQuiz.slice(0, 10).map((a) => (
                <View key={a.quizId} style={[styles.attemptRow, { borderColor: colors.border }]}>
                  <Text style={[typography.captionMedium, { color: colors.text, flex: 1 }]} numberOfLines={1}>{a.quizId}</Text>
                  <Text style={[typography.bodyMedium, { color: colors.primary }]}>{a.count}</Text>
                </View>
              ))}
            </View>
          )}
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  statCard: { width: '47%', alignItems: 'center', paddingVertical: spacing.lg },
  iconWrap: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  kvRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  barTrack: { height: 8, borderRadius: 4, backgroundColor: '#E5E7EB', marginTop: spacing.sm, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 4 },
  attemptRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderRadius: 10, padding: spacing.md },
});
