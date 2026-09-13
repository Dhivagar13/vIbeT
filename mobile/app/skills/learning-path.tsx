import { useMemo } from 'react';
import { FlatList, Text, View, StyleSheet, Pressable, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { hrefs } from '../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../components/ui';
import { Badge } from '../../components/Badge';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { useAuthStore } from '../../stores/authStore';
import { useSkills, useSkillResults } from '../../hooks/skills';

type Level = 'Beginner' | 'Intermediate' | 'Advanced';
const ORDER: Record<Level, number> = { Beginner: 0, Intermediate: 1, Advanced: 2 };
const NEXT_LEVEL: Record<Level, Level | null> = { Beginner: 'Intermediate', Intermediate: 'Advanced', Advanced: null };
const LEVEL_COLOR: Record<string, string> = { Beginner: '#10B981', Intermediate: '#F59E0B', Advanced: '#7C3AED' };

interface Recommendation {
  skillId: string;
  skillName: string;
  category: string | null;
  currentLevel: Level;
  nextLevel: Level | null;
  avgScore: number | null;
  attempts: number;
  recommendation: string;
}

export default function LearningPathScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const { skills, loading: skillsLoading, refetch: refetchSkills } = useSkills();
  const { results, loading: resultsLoading, refetch: refetchResults } = useSkillResults(user?.id);

  const loading = skillsLoading || resultsLoading;

  const recommendations: Recommendation[] = useMemo(() => {
    const byAssessment = new Map<string, { scores: number[]; count: number }>();
    const skillScoreMap = new Map<string, number[]>();

    for (const r of results) {
      const skillId = r.skill_assessments?.skill_id ?? null;
      if (skillId) {
        const arr = skillScoreMap.get(skillId) ?? [];
        arr.push(r.score);
        skillScoreMap.set(skillId, arr);
      }
    }

    return skills.map((s) => {
      const level = (s.level as Level) ?? 'Beginner';
      const scores = skillScoreMap.get(s.id) ?? [];
      const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
      const attempts = scores.length;
      const next = NEXT_LEVEL[level];
      let rec = '';
      if (attempts === 0) rec = `Start with a ${level} assessment to benchmark your level`;
      else if (avgScore !== null && avgScore >= 80 && next) rec = `You have mastered ${level}. Ready for ${next} challenges`;
      else if (avgScore !== null && avgScore >= 50) rec = `Solid progress. Complete 2 more assessments to unlock ${next ?? 'mastery'}`;
      else if (avgScore !== null && avgScore < 50) rec = `Focus on fundamentals. Review recommended resources and retake`;
      else rec = `Keep practicing to build confidence`;
      return {
        skillId: s.id,
        skillName: s.name,
        category: s.category,
        currentLevel: level,
        nextLevel: next,
        avgScore,
        attempts,
        recommendation: rec,
      };
    }).sort((a, b) => {
      if (a.attempts === 0 && b.attempts !== 0) return -1;
      if (b.attempts === 0 && a.attempts !== 0) return 1;
      return ORDER[a.currentLevel] - ORDER[b.currentLevel];
    });
  }, [skills, results]);

  const handleRefresh = () => {
    refetchSkills();
    refetchResults();
  };

  if (loading) {
    return (
      <Screen>
        <SkeletonLoader height={22} width="50%" />
        <View style={{ marginTop: spacing.md, gap: spacing.md }}>
          {[1, 2, 3].map((i) => (
            <Card key={i}><SkeletonLoader height={16} width="60%" /><SkeletonLoader height={12} width="90%" style={{ marginTop: spacing.sm }} /></Card>
          ))}
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={recommendations}
        keyExtractor={(item) => item.skillId}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={handleRefresh} />}
        ListHeaderComponent={
          <>
            <Text style={[typography.heading, { color: colors.text }]}>Learning Path</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg }]}>
              Personalized recommendations based on your skill levels and assessment history
            </Text>
          </>
        }
        renderItem={({ item }) => {
          const color = LEVEL_COLOR[item.currentLevel] ?? colors.primary;
          const progress = item.avgScore !== null ? item.avgScore / 100 : 0;
          return (
            <Card style={styles.card}>
              <View style={styles.header}>
                <View style={[styles.iconBox, { backgroundColor: withAlpha(color, 0.12) }]}>
                  <Ionicons name={item.category === 'Soft Skills' ? 'people-outline' : 'code-slash-outline'} size={18} color={color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]}>{item.skillName}</Text>
                  <Text style={[typography.caption, { color: colors.textTertiary }]}>{item.category ?? 'General'} - {item.attempts} attempts{item.avgScore !== null ? ` - ${item.avgScore}% avg` : ''}</Text>
                </View>
                <Badge label={item.currentLevel} color={color} />
              </View>

              <View style={[styles.track, { backgroundColor: colors.borderLight, marginTop: spacing.md }]}>
                <View style={[styles.fill, { backgroundColor: color, width: `${Math.round(progress * 100)}%` }]} />
              </View>
              {item.nextLevel ? (
                <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.xs }]}>Next milestone: {item.nextLevel}</Text>
              ) : (
                <Text style={[typography.caption, { color: colors.success, marginTop: spacing.xs }]}>Mastery reached</Text>
              )}

              <View style={[styles.recBox, { backgroundColor: withAlpha(color, 0.08), borderColor: withAlpha(color, 0.18) }]}>
                <Ionicons name="bulb-outline" size={16} color={color} />
                <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>{item.recommendation}</Text>
              </View>

              <View style={styles.actions}>
                <Pressable style={[styles.actionBtn, { backgroundColor: colors.primary }]} onPress={() => router.push(hrefs.assessmentsForSkill(item.skillId))}>
                  <Text style={[typography.captionMedium, { color: colors.textInverse }]}>Practice</Text>
                  <Ionicons name="arrow-forward" size={14} color={colors.textInverse} />
                </Pressable>
                <Pressable style={[styles.actionBtn, { backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }]} onPress={() => router.push(hrefs.projectsForSkill(item.skillId))}>
                  <Text style={[typography.captionMedium, { color: colors.text }]}>Projects</Text>
                  <Ionicons name="construct-outline" size={14} color={colors.text} />
                </Pressable>
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={<EmptyState icon="map-outline" title="No skills" message="Skills will appear once configured" />}
        contentContainerStyle={recommendations.length === 0 ? { flex: 1 } : { paddingBottom: spacing.xl, gap: spacing.md }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.xs },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  track: { height: 6, borderRadius: radius.full, overflow: 'hidden' },
  fill: { height: 6, borderRadius: radius.full },
  recBox: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, marginTop: spacing.md, padding: spacing.md, borderRadius: radius.md, borderWidth: 1 },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  actionBtn: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: spacing.sm, borderRadius: radius.md },
});
