import { useEffect, useState, useCallback } from 'react';
import {
  FlatList,
  Text,
  View,
  Alert,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { staffApi } from '../../../lib/api';
import { useStaffDoubts } from '../../../hooks/staff';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button, Input } from '../../../components/ui';
import { Badge } from '../../../components/Badge';
import { Avatar } from '../../../components/Avatar';
import { EmptyState } from '../../../components/EmptyState';
import { SegmentedControl } from '../../../components/SegmentedControl';
import { CardSkeleton } from '../../../components/SkeletonLoader';
import { useAppTheme } from '../../../components/theme';
import { withAlpha, spacing, typography } from '../../../components/theme';
import type { Doubt, Answer } from '../../../lib/types';

function getDifficultyColor(difficulty: string, colors: { success: string; warning: string; error: string; textSecondary: string }): string {
  switch (difficulty) {
    case 'easy': return colors.success;
    case 'medium': return colors.warning;
    case 'hard': return colors.error;
    default: return colors.textSecondary;
  }
}

export default function DoubtsScreen() {
  return (
    <RequireRole roles={['faculty']}>
      <DoubtsContent />
    </RequireRole>
  );
}

function DoubtsContent() {
  const { colors } = useAppTheme();
  const [activeTab, setActiveTab] = useState('Pending');

  return (
    <Screen>
      <SegmentedControl
        options={['Pending', 'Resolved']}
        selected={activeTab}
        onSelect={setActiveTab}
        style={{ marginBottom: spacing.lg }}
      />
      {activeTab === 'Pending' ? <PendingTab /> : <ResolvedTab />}
    </Screen>
  );
}

// ---- Pending Tab ----
function PendingTab() {
  const { colors } = useAppTheme();
  const { doubts, loading, refetch } = useStaffDoubts();
  const [answeringId, setAnsweringId] = useState<string | null>(null);
  const [answerText, setAnswerText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const pendingDoubts = doubts.filter((d) => !d.resolved);

  const handleAnswer = async (doubtId: string) => {
    if (!answerText.trim()) {
      Alert.alert('Error', 'Please enter an answer');
      return;
    }
    try {
      setSubmitting(true);
      await staffApi.answerDoubt(doubtId, answerText.trim());
      setAnswerText('');
      setAnsweringId(null);
      refetch();
    } catch {
      Alert.alert('Error', 'Failed to submit answer');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResolve = (doubtId: string) => {
    Alert.alert('Mark Resolved', 'Mark this doubt as resolved?', [
      { text: 'Cancel' },
      {
        text: 'Resolve',
        onPress: async () => {
          try {
            await staffApi.resolveDoubt(doubtId);
            refetch();
          } catch {
            Alert.alert('Error', 'Failed to resolve doubt');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.skeletonList}>
        {[1, 2, 3].map((i) => (
          <Card key={i} style={styles.skeletonCard}>
            <View style={styles.skeletonRow}>
              <View style={[styles.skeletonAvatar, { backgroundColor: colors.skeleton }]} />
              <CardSkeleton style={{ flex: 1 }} />
            </View>
          </Card>
        ))}
      </View>
    );
  }

  return (
    <FlatList
      data={pendingDoubts}
      keyExtractor={(item) => item.id}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => (
        <Card style={styles.doubtCard}>
          <View style={styles.doubtHeader}>
            <View style={styles.authorRow}>
              <Avatar
                name={item.profiles?.full_name || item.profiles?.username}
                size={28}
              />
              <Text style={[typography.captionMedium, { color: colors.textSecondary, marginLeft: spacing.sm }]}>
                {item.profiles?.full_name || item.profiles?.username || 'Anonymous'}
              </Text>
            </View>
            <Badge label={item.difficulty} color={getDifficultyColor(item.difficulty, colors)} />
          </View>
          <Text style={[typography.body, { color: colors.text, marginTop: spacing.sm }]}>
            {item.question}
          </Text>
          <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.xs }]}>
            {new Date(item.created_at).toLocaleDateString()}
          </Text>

          {/* Answer Section */}
          {answeringId === item.id ? (
            <View style={styles.answerSection}>
              <Input
                value={answerText}
                onChangeText={setAnswerText}
                placeholder="Type your answer..."
                multiline
                numberOfLines={3}
                style={{ minHeight: 80, textAlignVertical: 'top' }}
              />
              <View style={styles.answerActions}>
                <Button
                  title="Cancel"
                  variant="ghost"
                  size="sm"
                  onPress={() => {
                    setAnsweringId(null);
                    setAnswerText('');
                  }}
                />
                <Button
                  title="Submit"
                  size="sm"
                  onPress={() => handleAnswer(item.id)}
                  loading={submitting}
                  disabled={!answerText.trim()}
                />
              </View>
            </View>
          ) : (
            <View style={styles.doubtActions}>
              <Button
                title="Answer"
                variant="secondary"
                size="sm"
                icon="chatbubble-outline"
                onPress={() => setAnsweringId(item.id)}
              />
              <Button
                title="Mark Resolved"
                variant="ghost"
                size="sm"
                icon="checkmark-circle-outline"
                onPress={() => handleResolve(item.id)}
              />
            </View>
          )}
        </Card>
      )}
      ListEmptyComponent={
        <EmptyState
          icon="chatbubbles-outline"
          title="No pending doubts"
          message="All caught up! No unresolved doubts."
        />
      }
    />
  );
}

// ---- Resolved Tab ----
function ResolvedTab() {
  const { colors } = useAppTheme();
  const { doubts, loading } = useStaffDoubts();
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, Answer[]>>({});
  const [loadingAnswers, setLoadingAnswers] = useState(false);

  const resolvedDoubts = doubts.filter((d) => d.resolved);

  const toggleAnswers = useCallback(async (doubtId: string) => {
    if (expandedId === doubtId) {
      setExpandedId(null);
      return;
    }
    setExpandedId(doubtId);
    if (!answers[doubtId]) {
      try {
        setLoadingAnswers(true);
        const data = await staffApi.listAnswers(doubtId);
        setAnswers((prev) => ({ ...prev, [doubtId]: data }));
      } catch {
        // silent
      } finally {
        setLoadingAnswers(false);
      }
    }
  }, [expandedId, answers]);

  if (loading) {
    return (
      <View style={styles.skeletonList}>
        {[1, 2, 3].map((i) => (
          <Card key={i} style={styles.skeletonCard}>
            <View style={styles.skeletonRow}>
              <View style={[styles.skeletonAvatar, { backgroundColor: colors.skeleton }]} />
              <CardSkeleton style={{ flex: 1 }} />
            </View>
          </Card>
        ))}
      </View>
    );
  }

  return (
    <FlatList
      data={resolvedDoubts}
      keyExtractor={(item) => item.id}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => {
        const isExpanded = expandedId === item.id;
        const itemAnswers = answers[item.id] || [];
        const bestAnswer = itemAnswers.find((a) => a.is_best);

        return (
          <Card style={styles.doubtCard}>
            <TouchableOpacity onPress={() => toggleAnswers(item.id)} activeOpacity={0.7}>
              <View style={styles.doubtHeader}>
                <View style={styles.authorRow}>
                  <Avatar
                    name={item.profiles?.full_name || item.profiles?.username}
                    size={28}
                  />
                  <Text style={[typography.captionMedium, { color: colors.textSecondary, marginLeft: spacing.sm }]}>
                    {item.profiles?.full_name || item.profiles?.username || 'Anonymous'}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                  <Badge label={item.difficulty} color={getDifficultyColor(item.difficulty, colors)} />
                  <Ionicons
                    name={isExpanded ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={colors.textTertiary}
                  />
                </View>
              </View>
              <Text style={[typography.body, { color: colors.text, marginTop: spacing.sm }]}>
                {item.question}
              </Text>
              <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.xs }]}>
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </TouchableOpacity>

            {/* Best Answer Preview */}
            {bestAnswer && !isExpanded ? (
              <View style={[styles.bestAnswerPreview, { backgroundColor: withAlpha(colors.successLight, 0.3), borderColor: colors.success }]}>
                <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                <Text style={[typography.caption, { color: colors.text, marginLeft: spacing.xs, flex: 1 }]} numberOfLines={2}>
                  {bestAnswer.body}
                </Text>
              </View>
            ) : null}

            {/* Expanded Answers */}
            {isExpanded && (
              <View style={styles.answersSection}>
                {loadingAnswers ? (
                  <CardSkeleton style={{ marginTop: spacing.sm }} />
                ) : itemAnswers.length > 0 ? (
                  itemAnswers.map((a) => (
                    <View
                      key={a.id}
                      style={[
                        styles.answerItem,
                        {
                          backgroundColor: a.is_best ? withAlpha(colors.successLight, 0.2) : colors.background,
                          borderLeftColor: a.is_best ? colors.success : colors.border,
                        },
                      ]}
                    >
                      <View style={styles.answerAuthor}>
                        <Avatar
                          name={a.profiles?.full_name || a.profiles?.username}
                          size={20}
                        />
                        <Text style={[typography.captionMedium, { color: colors.textSecondary, marginLeft: spacing.xs }]}>
                          {a.profiles?.full_name || a.profiles?.username || 'Faculty'}
                        </Text>
                        {a.is_best && <Badge label="Best" color={colors.success} style={{ marginLeft: spacing.sm }} />}
                      </View>
                      <Text style={[typography.body, { color: colors.text, marginTop: spacing.xs }]}>
                        {a.body}
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.sm }]}>
                    No answers yet
                  </Text>
                )}
              </View>
            )}
          </Card>
        );
      }}
      ListEmptyComponent={
        <EmptyState
          icon="checkmark-done-outline"
          title="No resolved doubts"
          message="Resolved doubts will appear here."
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  skeletonList: {
    gap: spacing.md,
  },
  skeletonCard: {
    marginBottom: 0,
  },
  skeletonRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  skeletonAvatar: {
    width: 28,
    height: 28,
    borderRadius: 14,
  },
  listContent: {
    gap: spacing.md,
  },
  doubtCard: {
    gap: spacing.sm,
  },
  doubtHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  doubtActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  answerSection: {
    marginTop: spacing.sm,
  },
  answerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },
  bestAnswerPreview: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.sm,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: spacing.sm,
  },
  answersSection: {
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  answerItem: {
    padding: spacing.md,
    borderRadius: 8,
    borderLeftWidth: 3,
  },
  answerAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
