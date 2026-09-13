import { useEffect, useState } from 'react';
import { Text, View, StyleSheet, ScrollView, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { hrefs } from '../../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Button } from '../../../components/ui';
import { Badge } from '../../../components/Badge';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius } from '../../../components/theme';
import { skillsApi } from '../../../lib/api/skills';
import type { SkillResult } from '../../../lib/types';

export default function SkillResultDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const [result, setResult] = useState<SkillResult | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let mounted = true;
    (async () => {
      try {
        const data = await skillsApi.getResultById(id);
        if (mounted) setResult(data);
      } catch (e) {
        const msg = e instanceof Error ? e.message : 'Failed to load result';
        Alert.alert('Error', msg);
        router.back();
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [id, router]);

  if (loading) {
    return (
      <Screen>
        <Card><SkeletonLoader height={20} width="50%" /><SkeletonLoader height={14} width="30%" style={{ marginTop: spacing.md }} /></Card>
        <Card style={{ marginTop: spacing.md }}><SkeletonLoader height={16} width="90%" /></Card>
      </Screen>
    );
  }

  if (!result) return null;

  const correctCount = result.answers.filter((a) => a.is_correct).length;
  const total = result.answers.length;
  const skipped = result.answers.filter((a) => a.selected === null).length;
  const incorrect = total - correctCount - skipped;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Card style={styles.hero}>
          <View style={[styles.scoreRing, { borderColor: result.score >= 70 ? colors.success : result.score >= 40 ? colors.warning : colors.error }]}>
            <Text style={[typography.title, { color: colors.text }]}>{result.score}%</Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>{correctCount}/{total} correct</Text>
          </View>
          <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.md, textAlign: 'center' }]}>{result.skill_assessments?.title ?? 'Assessment'}</Text>
          <Text style={[typography.caption, { color: colors.textTertiary, textAlign: 'center' }]}>{new Date(result.completed_at).toLocaleString('en-IN')}</Text>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="checkmark-circle" size={20} color={colors.success} />
              <Text style={[typography.bodyMedium, { color: colors.text }]}>{correctCount}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Correct</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="close-circle" size={20} color={colors.error} />
              <Text style={[typography.bodyMedium, { color: colors.text }]}>{incorrect}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Wrong</Text>
            </View>
            <View style={styles.statItem}>
              <Ionicons name="ellipse-outline" size={20} color={colors.warning} />
              <Text style={[typography.bodyMedium, { color: colors.text }]}>{skipped}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Skipped</Text>
            </View>
          </View>
        </Card>

        <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.lg, marginBottom: spacing.md }]}>Breakdown</Text>
        {result.answers.map((a, idx) => {
          const color = a.selected === null ? colors.warning : a.is_correct ? colors.success : colors.error;
          const label = a.selected === null ? 'Skipped' : a.is_correct ? 'Correct' : 'Wrong';
          return (
            <Card key={idx} style={StyleSheet.flatten([styles.breakCard, { borderColor: color, borderWidth: 1 }])}>
              <View style={styles.breakHeader}>
                <Text style={[typography.captionMedium, { color: colors.primary }]}>Q{idx + 1}</Text>
                <Badge label={label} color={color} />
              </View>
              <View style={styles.answerRow}>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Your answer:</Text>
                <Text style={[typography.captionMedium, { color: a.is_correct ? colors.success : a.selected === null ? colors.textTertiary : colors.error }]}>
                  {a.selected === null ? ' - ' : String.fromCharCode(65 + a.selected)}
                </Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}> | Correct:</Text>
                <Text style={[typography.captionMedium, { color: colors.success }]}>{String.fromCharCode(65 + a.correct)}</Text>
              </View>
            </Card>
          );
        })}

        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg, marginBottom: spacing.xl }}>
          <Button title="All Results" variant="secondary" onPress={() => router.replace(hrefs.results())} style={{ flex: 1 }} />
          <Button title="Retake" icon="refresh" onPress={() => router.replace(hrefs.assessmentDetail(result.assessment_id))} style={{ flex: 1 }} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: spacing.xl },
  scoreRing: { width: 96, height: 96, borderRadius: 48, borderWidth: 3, alignItems: 'center', justifyContent: 'center' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', alignSelf: 'stretch', marginTop: spacing.lg },
  statItem: { alignItems: 'center', gap: 4 },
  breakCard: { marginBottom: spacing.sm },
  breakHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  answerRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: spacing.sm },
});
