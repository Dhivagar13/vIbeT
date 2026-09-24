import { useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { hrefs } from '../../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Button } from '../../../components/ui';
import { Badge } from '../../../components/Badge';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { EmptyState } from '../../../components/EmptyState';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../../components/theme';
import { useSkillProjects } from '../../../hooks/skills';

const DIFF_COLOR: Record<string, string> = {
  Beginner: '#10B981',
  Intermediate: '#F59E0B',
  Advanced: '#EF4444',
};

export default function SkillProjectDetailScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { projects, loading, refetch } = useSkillProjects();

  const project = useMemo(() => projects.find((p) => p.id === id), [projects, id]);

  if (loading) {
    return (
      <Screen>
        <SkeletonLoader height={22} width="60%" />
        <SkeletonLoader height={14} width="90%" style={{ marginTop: spacing.md }} />
        <Card style={{ marginTop: spacing.lg }}><SkeletonLoader height={80} width="100%" /></Card>
      </Screen>
    );
  }

  if (!project) {
    return (
      <Screen style={styles.centered}>
        <EmptyState icon="construct-outline" title="Project not found" message="This project may have been removed" actionLabel="Go Back" onAction={() => router.back()} />
      </Screen>
    );
  }

  const diffColor = DIFF_COLOR[project.difficulty] ?? colors.primary;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />} contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <View style={styles.header}>
          <View style={[styles.iconBox, { backgroundColor: withAlpha(diffColor, 0.14) }]}>
            <Ionicons name="construct-outline" size={28} color={diffColor} />
          </View>
          <Text style={[typography.heading, { color: colors.text, textAlign: 'center', marginTop: spacing.md }]}>{project.title}</Text>
          <View style={styles.metaRow}>
            <Badge label={project.difficulty} color={diffColor} />
            <View style={[styles.timePill, { backgroundColor: colors.borderLight, borderColor: colors.border }]}>
              <Ionicons name="time-outline" size={12} color={colors.textTertiary} />
              <Text style={[typography.small, { color: colors.textTertiary }]}>{project.estimated_hours} hrs</Text>
            </View>
            {project.skills?.name ? (
              <View style={[styles.skillPill, { backgroundColor: withAlpha(colors.primary, 0.1), borderColor: withAlpha(colors.primary, 0.16) }]}>
                <Text style={[typography.small, { color: colors.primary }]}>{project.skills.name}</Text>
              </View>
            ) : null}
          </View>
          {project.skills?.category ? <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.xs }]}>{project.skills.category}</Text> : null}
        </View>

        {project.description ? (
          <Card>
            <Text style={[typography.captionMedium, { color: colors.text }]}>About</Text>
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm, lineHeight: 22 }]}>{project.description}</Text>
          </Card>
        ) : null}

        <Card style={{ marginTop: spacing.md }}>
          <Text style={[typography.captionMedium, { color: colors.text }]}>Details</Text>
          <View style={styles.detailGrid}>
            <View style={[styles.detailItem, { backgroundColor: withAlpha(diffColor, 0.08), borderColor: withAlpha(diffColor, 0.16) }]}>
              <Ionicons name="speedometer-outline" size={18} color={diffColor} />
              <Text style={[typography.captionMedium, { color: colors.text }]}>Difficulty</Text>
              <Text style={[typography.small, { color: diffColor }]}>{project.difficulty}</Text>
            </View>
            <View style={[styles.detailItem, { backgroundColor: withAlpha(colors.info, 0.08), borderColor: withAlpha(colors.info, 0.16) }]}>
              <Ionicons name="hourglass-outline" size={18} color={colors.info} />
              <Text style={[typography.captionMedium, { color: colors.text }]}>Estimate</Text>
              <Text style={[typography.small, { color: colors.info }]}>{project.estimated_hours} hours</Text>
            </View>
            <View style={[styles.detailItem, { backgroundColor: withAlpha(colors.success, 0.08), borderColor: withAlpha(colors.success, 0.16) }]}>
              <Ionicons name="pricetags-outline" size={18} color={colors.success} />
              <Text style={[typography.captionMedium, { color: colors.text }]}>Tags</Text>
              <Text style={[typography.small, { color: colors.success }]}>{project.tags.length} tags</Text>
            </View>
          </View>
        </Card>

        {project.tags.length > 0 ? (
          <Card style={{ marginTop: spacing.md }}>
            <Text style={[typography.captionMedium, { color: colors.text, marginBottom: spacing.sm }]}>Tags</Text>
            <View style={styles.tagRow}>
              {project.tags.map((tag) => (
                <View key={tag} style={[styles.tag, { backgroundColor: colors.borderLight, borderColor: colors.border }]}>
                  <Text style={[typography.small, { color: colors.textSecondary }]}>{tag}</Text>
                </View>
              ))}
            </View>
          </Card>
        ) : null}

        <Card style={{ marginTop: spacing.md }}>
          <View style={styles.assessRow}>
            <View style={[styles.assessIcon, { backgroundColor: withAlpha(colors.primary, 0.12) }]}>
              <Ionicons name="clipboard-outline" size={20} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyMedium, { color: colors.text }]}>Related Assessments</Text>
              <Text style={[typography.caption, { color: colors.textTertiary }]}>Test your knowledge before you build</Text>
            </View>
          </View>
          <Button
            title="Browse Assessments"
            variant="secondary"
            size="sm"
            style={{ marginTop: spacing.md }}
            onPress={() => router.push(project.skill_id ? hrefs.assessmentsForSkill(project.skill_id) : hrefs.assessments())}
          />
        </Card>

        <View style={styles.actions}>
          <Button title="Start Project" icon="play-outline" onPress={() => router.push(hrefs.skills())} />
          <Button title="Back to Projects" variant="ghost" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: spacing.lg },
  iconBox: { width: 72, height: 72, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md, flexWrap: 'wrap', justifyContent: 'center' },
  timePill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  skillPill: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  detailGrid: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  detailItem: { flex: 1, alignItems: 'center', gap: 4, paddingVertical: spacing.md, borderRadius: radius.lg, borderWidth: 1 },
  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tag: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  assessRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  assessIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  actions: { gap: spacing.sm, marginTop: spacing.lg },
});
