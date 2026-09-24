import { useMemo, useState } from 'react';
import { FlatList, Text, View, StyleSheet, RefreshControl, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { hrefs } from '../../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../../components/ui';
import { Chip } from '../../../components/Chip';
import { Badge } from '../../../components/Badge';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../../components/theme';
import { useSkillProjects } from '../../../hooks/skills';

const DIFF_COLOR: Record<string, string> = {
  Beginner: '#10B981',
  Intermediate: '#F59E0B',
  Advanced: '#EF4444',
};

export default function SkillProjectsScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { skillId } = useLocalSearchParams<{ skillId?: string }>();
  const { projects, loading, error, refetch } = useSkillProjects(skillId);
  const [filter, setFilter] = useState('All');

  const diffs = useMemo(() => {
    const d = Array.from(new Set(projects.map((p) => p.difficulty)));
    return ['All', ...d];
  }, [projects]);

  const filtered = useMemo(() => {
    if (filter === 'All') return projects;
    return projects.filter((p) => p.difficulty === filter);
  }, [projects, filter]);

  if (loading) {
    return (
      <Screen>
        <SkeletonLoader height={22} width="45%" />
        <View style={{ marginTop: spacing.md, gap: spacing.md }}>
          {[1, 2, 3].map((i) => (
            <Card key={i}><SkeletonLoader height={16} width="65%" /><SkeletonLoader height={12} width="50%" style={{ marginTop: spacing.sm }} /></Card>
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
            <Text style={[typography.heading, { color: colors.text }]}>Projects</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg }]}>
              Hands-on projects to apply your skills - {filtered.length} available
            </Text>
            <FlatList
              data={diffs}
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
          const color = DIFF_COLOR[item.difficulty] ?? colors.primary;
          return (
            <Pressable onPress={() => router.push(hrefs.projectDetail(item.id))}>
              <Card style={styles.card}>
              <View style={styles.row}>
                <View style={[styles.iconBox, { backgroundColor: withAlpha(color, 0.12) }]}>
                  <Ionicons name="construct-outline" size={18} color={color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
                  <Text style={[typography.caption, { color: colors.textTertiary }]} numberOfLines={1}>{item.skills?.name ?? 'General'} - {item.estimated_hours}h estimate</Text>
                </View>
                <Badge label={item.difficulty} color={color} />
              </View>
              {item.description ? (
                <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]} numberOfLines={3}>{item.description}</Text>
              ) : null}
              <View style={styles.tagRow}>
                {item.tags.map((tag) => (
                  <View key={tag} style={[styles.tag, { backgroundColor: colors.borderLight, borderColor: colors.border }]}>
                    <Text style={[typography.small, { color: colors.textSecondary }]}>{tag}</Text>
                  </View>
                ))}
                <View style={styles.metaItem}>
                  <Ionicons name="time-outline" size={14} color={colors.textTertiary} />
                  <Text style={[typography.caption, { color: colors.textTertiary }]}>{item.estimated_hours} hrs</Text>
                </View>
              </View>
              </Card>
            </Pressable>
          );
        }}
        ListEmptyComponent={<EmptyState icon="construct-outline" title="No projects" message="Projects will appear once configured" />}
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
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md, alignItems: 'center' },
  tag: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4, marginLeft: 'auto' },
});
