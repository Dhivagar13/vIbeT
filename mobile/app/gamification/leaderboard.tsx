import { View, Text, StyleSheet, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { hrefs } from '../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Button } from '../../components/ui';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { Avatar } from '../../components/Avatar';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';
import { useLeaderboard } from '../../hooks/gamification';

const RANK_COLOR: Record<number, string> = {
  1: '#F59E0B',
  2: '#94A3B8',
  3: '#D97706',
};

const RANK_ICON: Record<number, keyof typeof Ionicons.glyphMap> = {
  1: 'trophy',
  2: 'medal',
  3: 'ribbon',
};

function RankBadge({ rank }: { rank: number }) {
  const { colors } = useAppTheme();
  const color = RANK_COLOR[rank] ?? colors.textTertiary;
  const icon = RANK_ICON[rank] ?? 'podium-outline';
  return (
    <View style={{ ...styles.rankBadge, backgroundColor: withAlpha(color, 0.14), borderColor: withAlpha(color, 0.24) } as never}>
      <Ionicons name={icon} size={14} color={color} />
      <Text style={[typography.small, { color }]}>#{rank}</Text>
    </View>
  );
}

export default function LeaderboardScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { entries, loading, error, refetch } = useLeaderboard();

  if (loading) {
    return (
      <Screen>
        <SkeletonLoader height={22} width="50%" />
        <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <Card key={i}><SkeletonLoader height={16} width="60%" /></Card>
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
        data={entries}
        keyExtractor={(item) => item.user_id}
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
        ListHeaderComponent={
          <>
            <View style={styles.header}>
              <View style={{ ...styles.headerIcon, backgroundColor: withAlpha(colors.warning, 0.14) } as never}>
                <Ionicons name="trophy-outline" size={28} color={colors.warning} />
              </View>
              <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>Leaderboard</Text>
              <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>
                Ranked by average quiz score
              </Text>
              <Button title="View Achievements" variant="secondary" size="sm" icon="trophy-outline" style={{ marginTop: spacing.md }} onPress={() => router.push(hrefs.achievements())} />
            </View>
          </>
        }
        renderItem={({ item, index }) => {
          const rank = index + 1;
          const isTop = rank <= 3;
          return (
            <Card style={{ ...styles.entryCard, ...(isTop ? { borderColor: RANK_COLOR[rank], borderWidth: 1.5 } : {}) } as never}>
              <RankBadge rank={rank} />
              <Avatar uri={item.avatar_url} name={item.display_name} size={40} />
              <View style={{ flex: 1, marginLeft: spacing.md }}>
                <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{item.display_name}</Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>{item.attempts} attempts</Text>
              </View>
              <View style={styles.scoreBox}>
                <Text style={[typography.subtitle, { color: isTop ? RANK_COLOR[rank] : colors.text }]}>{item.avg_score}%</Text>
                <Text style={[typography.small, { color: colors.textTertiary }]}>avg</Text>
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={<EmptyState icon="podium-outline" title="No rankings yet" message="Complete quizzes to appear on the leaderboard" />}
        contentContainerStyle={entries.length === 0 ? { flex: 1 } : { paddingBottom: spacing.xl, gap: spacing.sm }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  header: { alignItems: 'center', marginBottom: spacing.lg },
  headerIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  entryCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md },
  rankBadge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  scoreBox: { alignItems: 'center', minWidth: 56 },
});
