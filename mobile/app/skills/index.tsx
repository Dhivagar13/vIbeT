import { useMemo, useState, useEffect } from 'react';
import { FlatList, Text, View, StyleSheet, RefreshControl, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { useSharedValue, useAnimatedStyle, withDelay, withTiming, interpolate } from 'react-native-reanimated';
import { Screen } from '../../components/ui';
import { GlassCard } from '../../components/GlassCard';
import { Chip } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { SectionHeader } from '../../components/SectionHeader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { useSkills } from '../../hooks/skills';
import type { SkillRecord } from '../../lib/api/skills';

const LEVEL_COLOR: Record<string, string> = {
  Beginner: '#0EA5E9',
  Intermediate: '#F59E0B',
  Advanced: '#10B981',
};

const LEVEL_PROGRESS: Record<string, number> = {
  Beginner: 0.3,
  Intermediate: 0.62,
  Advanced: 0.9,
};

function AnimatedEntry({ index, children }: { index: number; children: React.ReactNode }) {
  const enter = useSharedValue(0);
  useEffect(() => {
    enter.value = withDelay(index * 65, withTiming(1, { duration: 380 }));
  }, []);
  const style = useAnimatedStyle(() => ({
    opacity: enter.value,
    transform: [{ translateY: interpolate(enter.value, [0, 1], [12, 0]) }, { scale: interpolate(enter.value, [0, 1], [0.98, 1]) }],
  }));
  return <Animated.View style={style}>{children}</Animated.View>;
}

function SkillCard({ skill, index }: { skill: SkillRecord; index: number }) {
  const { colors, isDark } = useAppTheme();
  const router = useRouter();
  const level = skill.level ?? 'Beginner';
  const progress = LEVEL_PROGRESS[level] ?? 0.3;
  const color = LEVEL_COLOR[level] ?? colors.primary;

  return (
    <AnimatedEntry index={index}>
      <Pressable onPress={() => router.push(`/skills/assessments?skillId=${skill.id}` as never)} style={({ pressed }) => ({ opacity: pressed ? 0.96 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] })}>
        <GlassCard style={styles.skillCard}>
          <View style={styles.skillHeader}>
            <View style={[styles.iconBox, { backgroundColor: withAlpha(color, isDark ? 0.2 : 0.12), borderColor: withAlpha(color, isDark ? 0.28 : 0.18), borderWidth: 1 }]}>
              <Ionicons name={skill.category === 'Soft Skills' ? 'people-outline' : 'code-slash-outline'} size={18} color={color} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{skill.name}</Text>
              <Text style={[typography.caption, { color: colors.textTertiary }]}>{skill.category ?? 'General'}</Text>
            </View>
            <View style={[styles.levelPill, { backgroundColor: withAlpha(color, isDark ? 0.2 : 0.12), borderColor: withAlpha(color, isDark ? 0.28 : 0.2) }]}>
              <Text style={[typography.small, { color, fontSize: 11 }]}>{level}</Text>
            </View>
          </View>
          {skill.description ? (
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]} numberOfLines={2}>
              {skill.description}
            </Text>
          ) : null}
          <View style={[styles.track, { backgroundColor: withAlpha(colors.border, isDark ? 1 : 0.9), marginTop: spacing.md }]}>
            <View style={[styles.fill, { width: `${Math.round(progress * 100)}%`, backgroundColor: color }]} />
          </View>
          <View style={styles.proficiencyRow}>
            <Text style={[typography.small, { color: colors.textTertiary, fontSize: 11 }]}>{Math.round(progress * 100)}% proficiency</Text>
            <Ionicons name="chevron-forward" size={12} color={colors.textTertiary} />
          </View>
        </GlassCard>
      </Pressable>
    </AnimatedEntry>
  );
}

function QuickAction({ icon, label, onPress, index }: { icon: keyof typeof Ionicons.glyphMap; label: string; onPress: () => void; index: number }) {
  const { colors, isDark } = useAppTheme();
  return (
    <AnimatedEntry index={index}>
      <Pressable onPress={onPress} style={({ pressed }) => [{ opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] }]}>
        <GlassCard style={styles.actionCard}>
          <View style={[styles.actionIcon, { backgroundColor: withAlpha(colors.primary, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.primary, 0.16), borderWidth: 1 }]}>
            <Ionicons name={icon} size={18} color={colors.primary} />
          </View>
          <Text style={[typography.captionMedium, { color: colors.text, textAlign: 'center' }]}>{label}</Text>
        </GlassCard>
      </Pressable>
    </AnimatedEntry>
  );
}

export default function SkillsScreen() {
  const { colors, isDark } = useAppTheme();
  const router = useRouter();
  const { skills, loading, error, refetch } = useSkills();
  const [filter, setFilter] = useState('All');

  const categories = useMemo(() => {
    const cats = Array.from(new Set(skills.map((s) => s.category ?? 'General')));
    return ['All', ...cats];
  }, [skills]);

  const filtered = useMemo(() => {
    if (filter === 'All') return skills;
    return skills.filter((s) => (s.category ?? 'General') === filter);
  }, [skills, filter]);

  if (loading) {
    return (
      <Screen>
        <SkeletonLoader height={26} width="40%" borderRadius={radius.sm} />
        <SkeletonLoader height={12} width="70%" borderRadius={radius.sm} style={{ marginTop: spacing.xs }} />
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.lg }}>
          {[1, 2, 3, 4].map((i) => (
            <SkeletonLoader key={i} height={52} width={86} borderRadius={radius.lg} style={{ flex: 1 }} />
          ))}
        </View>
        <View style={{ marginTop: spacing.lg, flexDirection: 'row', gap: spacing.sm }}>
          {[1, 2, 3].map((i) => <SkeletonLoader key={i} width={72} height={32} borderRadius={radius.full} />)}
        </View>
        <View style={{ marginTop: spacing.md, gap: spacing.md }}>
          {[1, 2, 3].map((i) => (
            <GlassCard key={i} style={{ padding: spacing.lg, gap: spacing.sm }}>
              <SkeletonLoader height={14} width="60%" borderRadius={radius.sm} /><SkeletonLoader height={12} width="90%" borderRadius={radius.sm} style={{ marginTop: spacing.sm }} />
              <SkeletonLoader height={6} width="100%" borderRadius={radius.full} style={{ marginTop: spacing.md }} />
            </GlassCard>
          ))}
        </View>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen style={styles.centered}>
        <GlassCard style={{ padding: spacing.xl, alignItems: 'center', gap: spacing.md, width: '100%' }}>
          <View style={[styles.errorIcon, { backgroundColor: withAlpha(colors.error, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.error, 0.18), borderWidth: 1 }]}>
            <Ionicons name="alert-circle-outline" size={32} color={colors.error} />
          </View>
          <Text style={[typography.bodyMedium, { color: colors.error, textAlign: 'center' }]}>{error}</Text>
          <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>Pull to retry or check your connection</Text>
        </GlassCard>
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} tintColor={colors.primary} colors={[colors.primary]} />}
        ListHeaderComponent={
          <>
            <View style={styles.headerRow}>
              <Text style={[typography.heading, { color: colors.text }]}>Skills</Text>
              <View style={[styles.countPill, { backgroundColor: withAlpha(colors.primary, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.primary, isDark ? 0.28 : 0.16) }]}>
                <Text style={[typography.small, { color: colors.primary, fontSize: 11 }]}>{filtered.length} skills</Text>
              </View>
            </View>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs, marginBottom: spacing.lg }]}>
              Track your growth across technical and soft skills
            </Text>
            <SectionHeader title="Quick Access" />
            <View style={styles.quickGrid}>
              <QuickAction index={0} icon="clipboard-outline" label="Assessments" onPress={() => router.push('/skills/assessments' as never)} />
              <QuickAction index={1} icon="analytics-outline" label="Results" onPress={() => router.push('/skills/results' as never)} />
              <QuickAction index={2} icon="map-outline" label="Learning Path" onPress={() => router.push('/skills/learning-path' as never)} />
              <QuickAction index={3} icon="construct-outline" label="Projects" onPress={() => router.push('/skills/projects' as never)} />
            </View>
            <SectionHeader title="Categories" />
            <FlatList
              data={categories}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(c) => c}
              contentContainerStyle={{ gap: spacing.sm, marginBottom: spacing.lg, paddingRight: spacing.lg }}
              renderItem={({ item }) => (
                <Chip label={item} selected={filter === item} onPress={() => setFilter(item)} />
              )}
            />
            <SectionHeader title={filter === 'All' ? 'All Skills' : filter} />
          </>
        }
        renderItem={({ item, index }) => <SkillCard skill={item} index={index} />}
        ListEmptyComponent={<GlassCard style={{ padding: spacing.lg, marginTop: spacing.sm }}><EmptyState icon="construct-outline" title="No skills" message="Skills will appear once configured" /></GlassCard>}
        contentContainerStyle={filtered.length === 0 ? { flex: 1 } : { paddingBottom: spacing.xl, gap: spacing.md }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  countPill: { paddingHorizontal: spacing.md, paddingVertical: 5, borderRadius: radius.full, borderWidth: 1 },
  errorIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  skillCard: { padding: spacing.lg, gap: spacing.xs, borderRadius: radius.xl },
  skillHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  iconBox: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  levelPill: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  track: { height: 6, borderRadius: radius.full, overflow: 'hidden' },
  fill: { height: 6, borderRadius: radius.full },
  proficiencyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.xs },
  quickGrid: { flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg },
  actionCard: { flex: 1, alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md, paddingHorizontal: spacing.sm, borderRadius: radius.xl },
  actionIcon: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
});
