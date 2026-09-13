import { View, FlatList, Text, RefreshControl, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../ui';
import { Badge } from '../../Badge';
import { GlassCard } from '../../GlassCard';
import { EmptyState } from '../../EmptyState';
import { CardSkeleton } from '../../SkeletonLoader';
import { useAppTheme, typography, spacing } from '../../theme';
import { useQuizzes } from '../../../hooks/quiz';
import { styles } from './styles';

export function LearnQuizzesSection() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { quizzes, loading, refetch } = useQuizzes();

  if (loading) {
    return (
      <View style={{ gap: spacing.sm }}>
        {[1, 2, 3].map((i) => (
          <Card key={i} style={{ padding: spacing.md }}>
            <CardSkeleton />
          </Card>
        ))}
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {quizzes.length === 0 ? (
        <EmptyState
          icon="help-circle-outline"
          title="No quizzes yet"
          message="Quizzes will appear here when posted by faculty"
        />
      ) : (
        <FlatList
          data={quizzes}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refetch} />}
          contentContainerStyle={{ paddingBottom: 110 }}
          renderItem={({ item }) => (
            <Pressable onPress={() => router.push(`/quiz/${item.id}` as Href)}>
              <GlassCard style={{ padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs }}>
                  <Text style={[typography.body, { fontWeight: '600', color: colors.text, flex: 1 }]} numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Badge label={`${item.questions?.length || 0} Q`} color={colors.primary} />
                </View>
                {item.description && (
                  <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={2}>
                    {item.description}
                  </Text>
                )}
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.sm }}>
                  {item.subjects?.name && (
                    <Text style={[typography.caption, { color: colors.info }]}>{item.subjects.name}</Text>
                  )}
                  {item.duration_mins && (
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Ionicons name="time-outline" size={12} color={colors.textTertiary} />
                      <Text style={[typography.caption, { color: colors.textTertiary }]}>{item.duration_mins} min</Text>
                    </View>
                  )}
                </View>
              </GlassCard>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}