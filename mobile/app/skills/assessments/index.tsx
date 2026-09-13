import { useMemo, useState } from 'react';
import { FlatList, Text, View, StyleSheet, Pressable, RefreshControl } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { hrefs } from '../../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../../components/ui';
import { Chip } from '../../../components/Chip';
import { Badge } from '../../../components/Badge';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../../components/theme';
import { useSkillAssessments } from '../../../hooks/skills';

const LEVEL_COLOR: Record<string, string> = {
  Beginner: '#10B981',
  Intermediate: '#F59E0B',
  Advanced: '#EF4444',
};

export default function AssessmentsListScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { skillId } = useLocalSearchParams<{ skillId?: string }>();
  const { assessments, loading, error, refetch } = useSkillAssessments(skillId);
  const [filter, setFilter] = useState('All');

  const levels = useMemo(() => {
    const ls = Array.from(new Set(assessments.map((a) => a.level)));
    return ['All', ...ls];
  }, [assessments]);

  const filtered = useMemo(() => {
    if (filter === 'All') return assessments;
    return assessments.filter((a) => a.level === filter);
  }, [assessments, filter]);

  if (loading) {
    return (
      <Screen>
        <SkeletonLoader height={22} width="50%" />
        <View style={{ marginTop: spacing.md, gap: spacing.md }}>
          {[1, 2, 3].map((i) => (
            <Card key={i}><SkeletonLoader height={16} width="70%" /><SkeletonLoader height={12} width="40%" style={{ marginTop: spacing.sm }} /></Card>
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
        data={filtered}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
        ListHeaderComponent={
          <>
            <Text style={[typography.heading, { color: colors.text }]}>Assessments</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg }]}>
              {skillId ? 'Filtered by skill' : 'Pick an assessment to start'} - {filtered.length} available
            </Text>
            <FlatList
              data={levels}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(c) => c}
              contentContainerStyle={{ gap: spacing.sm, marginBottom: spacing.lg }}
              renderItem={({ item }) => (
                <Chip label={item} selected={filter === item} onPress={() => setFilter(item)} />
              )}
            />
          </>
        }
        renderItem={({ item }) => {
          const color = LEVEL_COLOR[item.level] ?? colors.primary;
          return (
            <Pressable onPress={() => router.push(hrefs.assessmentDetail(item.id))}>
              <Card style={styles.card}>
                <View style={styles.row}>
                  <View style={[styles.iconBox, { backgroundColor: withAlpha(color, 0.12) }]}>
                    <Ionicons name="clipboard-outline" size={18} color={color} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
                    <Text style={[typography.caption, { color: colors.textTertiary }]} numberOfLines={1}>{item.skills?.name ?? 'General'} - {item.questions.length} questions</Text>
                  </View>
                  <Badge label={item.level} color={color} />
                </View>
                {item.description ? (
                  <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]} numberOfLines={2}>{item.description}</Text>
                ) : null}
                <View style={styles.metaRow}>
                  <View style={styles.metaItem}>
                    <Ionicons name="time-outline" size={14} color={colors.textTertiary} />
                    <Text style={[typography.caption, { color: colors.textTertiary }]}>{item.duration_mins} min</Text>
                  </View>
                  <View style={styles.metaItem}>
                    <Ionicons name="help-circle-outline" size={14} color={colors.textTertiary} />
                    <Text style={[typography.caption, { color: colors.textTertiary }]}>{item.questions.length} Qs</Text>
                  </View>
                  <View style={[styles.startPill, { backgroundColor: colors.primary }]}>
                    <Text style={[typography.small, { color: colors.textInverse }]}>Start</Text>
                    <Ionicons name="chevron-forward" size={12} color={colors.textInverse} />
                  </View>
                </View>
              </Card>
            </Pressable>
          );
        }}
        ListEmptyComponent={<EmptyState icon="clipboard-outline" title="No assessments" message="No assessments match this filter" />}
        contentContainerStyle={filtered.length === 0 ? { flex: 1 } : { paddingBottom: spacing.xl, gap: spacing.md }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  card: { gap: spacing.xs },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.md },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  startPill: { marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 2, paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.full },
});
