import { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../components/ui';
import { Chip } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { useAchievements } from '../../hooks/achievements';
import type { AchievementCategory, AchievementRarity } from '../../lib/api/achievements';

const RARITY_COLOR: Record<AchievementRarity, string> = {
  common: '#94A3B8',
  rare: '#0EA5E9',
  epic: '#A855F7',
  legendary: '#F59E0B',
};

const CATEGORY_LABEL: Record<AchievementCategory, string> = {
  streak: 'Streak',
  quiz: 'Quiz',
  attendance: 'Attendance',
  skill: 'Skill',
  placement: 'Placement',
  social: 'Social',
};

const FILTERS: (AchievementCategory | 'all')[] = ['all', 'streak', 'quiz', 'attendance', 'skill', 'placement', 'social'];

function RarityPill({ rarity }: { rarity: AchievementRarity }) {
  const color = RARITY_COLOR[rarity];
  return (
    <View style={[styles.rarityPill, { backgroundColor: withAlpha(color, 0.12), borderColor: withAlpha(color, 0.22) }]}>
      <Text style={[typography.small, { color, textTransform: 'capitalize' } as never]}>{rarity}</Text>
    </View>
  );
}

function ProgressBar({ value, total, color }: { value: number; total: number; color: string }) {
  const pct = total > 0 ? Math.min(1, value / total) : 0;
  return (
    <View style={[styles.track, { backgroundColor: withAlpha(color, 0.12) }]}>
      <View style={[styles.fill, { width: `${Math.round(pct * 100)}%`, backgroundColor: color }]} />
    </View>
  );
}

export default function AchievementsScreen() {
  const { colors } = useAppTheme();
  const { achievements, loading, error, refetch } = useAchievements();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('all');

  const filtered = useMemo(() => {
    if (filter === 'all') return achievements;
    return achievements.filter((a) => a.category === filter);
  }, [achievements, filter]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalPoints = achievements.filter((a) => a.unlocked).reduce((s, a) => s + a.points, 0);

  if (loading) {
    return (
      <Screen>
        <SkeletonLoader height={22} width="50%" />
        <View style={{ marginTop: spacing.lg, gap: spacing.md }}>
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}><SkeletonLoader height={16} width="60%" /><SkeletonLoader height={8} width="90%" style={{ marginTop: spacing.sm }} /></Card>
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
        numColumns={2}
        columnWrapperStyle={{ gap: spacing.md }}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View style={[styles.headerIcon, { backgroundColor: withAlpha(colors.warning, 0.14) }]}>
                <Ionicons name="trophy-outline" size={28} color={colors.warning} />
              </View>
              <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>Achievements</Text>
              <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>
                {unlockedCount} of {achievements.length} unlocked - {totalPoints} pts earned
              </Text>
            </View>
            <View style={styles.statsRow}>
              <Card style={[styles.miniStat, { borderColor: withAlpha(colors.success, 0.18) } as never]}>
                <Text style={[typography.subtitle, { color: colors.success }]}>{unlockedCount}</Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Unlocked</Text>
              </Card>
              <Card style={[styles.miniStat, { borderColor: withAlpha(colors.primary, 0.18) } as never]}>
                <Text style={[typography.subtitle, { color: colors.primary }]}>{achievements.length - unlockedCount}</Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Locked</Text>
              </Card>
              <Card style={[styles.miniStat, { borderColor: withAlpha(colors.warning, 0.18) } as never]}>
                <Text style={[typography.subtitle, { color: colors.warning }]}>{totalPoints}</Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>Points</Text>
              </Card>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, marginBottom: spacing.lg }} style={{ marginBottom: spacing.sm }}>
              {FILTERS.map((f) => (
                <Chip key={f} label={f === 'all' ? 'All' : CATEGORY_LABEL[f]} selected={filter === f} onPress={() => setFilter(f)} />
              ))}
            </ScrollView>
          </>
        }
        renderItem={({ item }) => {
          const rarityColor = RARITY_COLOR[item.rarity];
          const locked = !item.unlocked;
          return (
            <Card style={[styles.card, { flex: 1, opacity: locked ? 0.92 : 1, borderColor: item.unlocked ? withAlpha(rarityColor, 0.28) : colors.border, borderWidth: 1 } as never]}>
              <View style={styles.cardTop}>
                <View style={[styles.iconBox, { backgroundColor: locked ? colors.borderLight : withAlpha(rarityColor, 0.14), borderColor: locked ? colors.border : withAlpha(rarityColor, 0.22) }]}>
                  <Ionicons name={(locked ? 'lock-closed-outline' : item.icon) as never} size={20} color={locked ? colors.textTertiary : rarityColor} />
                </View>
                <RarityPill rarity={item.rarity} />
              </View>
              <Text style={[typography.bodyMedium, { color: locked ? colors.textSecondary : colors.text, marginTop: spacing.sm }]} numberOfLines={1}>{item.title}</Text>
              <Text style={[typography.caption, { color: colors.textTertiary, marginTop: 2 }]} numberOfLines={2}>{item.description}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm }}>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>{CATEGORY_LABEL[item.category]}</Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>•</Text>
                <Text style={[typography.caption, { color: rarityColor }]}>{item.points} pts</Text>
              </View>
              <ProgressBar value={item.progress} total={item.total} color={locked ? colors.textTertiary : rarityColor} />
              <Text style={[typography.small, { color: locked ? colors.textTertiary : rarityColor, marginTop: spacing.xs }]}>
                {item.unlocked ? 'Unlocked' : `${item.progress}/${item.total}`}
                {item.unlocked && item.unlockedAt ? ` - ${new Date(item.unlockedAt).toLocaleDateString()}` : ''}
              </Text>
            </Card>
          );
        }}
        ListEmptyComponent={<EmptyState icon="trophy-outline" title="No achievements" message="No achievements in this category yet" />}
        contentContainerStyle={filtered.length === 0 ? { flex: 1 } : { paddingBottom: spacing.xl, gap: spacing.md }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: spacing.lg },
  headerIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  statsRow: { flexDirection: 'row', gap: spacing.md, marginBottom: spacing.lg },
  miniStat: { flex: 1, alignItems: 'center', paddingVertical: spacing.md, gap: 2, borderWidth: 1 },
  card: { padding: spacing.md, gap: 0 },
  cardTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBox: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  rarityPill: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.full, borderWidth: 1 },
  track: { height: 6, borderRadius: radius.full, overflow: 'hidden', marginTop: spacing.sm },
  fill: { height: 6, borderRadius: radius.full },
});
