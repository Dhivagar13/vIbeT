import { useEffect, useState, useCallback } from 'react';
import {
  FlatList,
  Text,
  View,
  Alert,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { staffApi } from '../../../lib/api';
import { useQuizAttempts } from '../../../hooks/staff';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button, Input } from '../../../components/ui';
import { Badge } from '../../../components/Badge';
import { EmptyState } from '../../../components/EmptyState';
import { SectionHeader } from '../../../components/SectionHeader';
import { CardSkeleton } from '../../../components/SkeletonLoader';
import { useAppTheme } from '../../_layout';
import { spacing, typography, radius } from '../../../components/theme';
import type { Quiz, QuizQuestion } from '../../../lib/types';

export default function QuizzesScreen() {
  return (
    <RequireRole roles={['faculty']}>
      <QuizzesContent />
    </RequireRole>
  );
}

function QuizzesContent() {
  const { colors } = useAppTheme();
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);

  // New quiz form state
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('');
  const [questions, setQuestions] = useState<QuizQuestion[]>([
    { question: '', options: ['', '', '', ''], correct: 0 },
  ]);
  const [submitting, setSubmitting] = useState(false);

  // Attempts modal
  const [selectedQuizId, setSelectedQuizId] = useState<string | null>(null);
  const [showAttempts, setShowAttempts] = useState(false);

  const fetchQuizzes = useCallback(async () => {
    try {
      setLoading(true);
      const data = await staffApi.listMyQuizzes();
      setQuizzes(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchQuizzes();
  }, [fetchQuizzes]);

  const addQuestion = () => {
    setQuestions([...questions, { question: '', options: ['', '', '', ''], correct: 0 }]);
  };

  const updateQuestion = (index: number, field: keyof QuizQuestion, value: string | number) => {
    const updated = [...questions];
    if (field === 'question') {
      updated[index] = { ...updated[index], question: value as string };
    } else if (field === 'correct') {
      updated[index] = { ...updated[index], correct: value as number };
    }
    setQuestions(updated);
  };

  const updateOption = (qIndex: number, oIndex: number, value: string) => {
    const updated = [...questions];
    const options = [...updated[qIndex].options];
    options[oIndex] = value;
    updated[qIndex] = { ...updated[qIndex], options };
    setQuestions(updated);
  };

  const removeQuestion = (index: number) => {
    if (questions.length <= 1) return;
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const handleSaveQuiz = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    const validQuestions = questions.filter((q) => q.question.trim() && q.options.every((o) => o.trim()));
    if (validQuestions.length === 0) {
      Alert.alert('Error', 'Add at least one question with all options filled');
      return;
    }
    try {
      setSubmitting(true);
      await staffApi.createQuiz({
        title: title.trim(),
        description: description.trim() || undefined,
        duration_mins: duration ? parseInt(duration, 10) : undefined,
        questions: validQuestions,
      });
      setTitle('');
      setDescription('');
      setDuration('');
      setQuestions([{ question: '', options: ['', '', '', ''], correct: 0 }]);
      setShowNew(false);
      fetchQuizzes();
    } catch {
      Alert.alert('Error', 'Failed to save quiz');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Quiz', 'Are you sure you want to delete this quiz?', [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await staffApi.deleteQuiz(id);
            fetchQuizzes();
          } catch {
            Alert.alert('Error', 'Failed to delete quiz');
          }
        },
      },
    ]);
  };

  const openAttempts = (quizId: string) => {
    setSelectedQuizId(quizId);
    setShowAttempts(true);
  };

  if (loading) {
    return (
      <Screen>
        <SectionHeader title="My Quizzes" />
        <View style={styles.skeletonList}>
          {[1, 2, 3].map((i) => (
            <Card key={i} style={styles.skeletonCard}>
              <CardSkeleton />
            </Card>
          ))}
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={quizzes}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* New Quiz Toggle */}
            <TouchableOpacity
              style={[styles.newToggle, { backgroundColor: showNew ? colors.primaryLight + '20' : colors.surface, borderColor: colors.border }]}
              onPress={() => setShowNew(!showNew)}
              activeOpacity={0.7}
            >
              <Ionicons name={showNew ? 'remove-circle-outline' : 'add-circle-outline'} size={20} color={colors.primary} />
              <Text style={[typography.bodyMedium, { color: colors.primary, marginLeft: spacing.sm }]}>
                {showNew ? 'Cancel' : 'New Quiz'}
              </Text>
            </TouchableOpacity>

            {/* New Quiz Form */}
            {showNew && (
              <Card style={styles.formCard}>
                <Input
                  label="Title"
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Quiz title"
                />
                <Input
                  label="Description"
                  value={description}
                  onChangeText={setDescription}
                  placeholder="Description (optional)"
                  multiline
                  numberOfLines={2}
                  style={{ minHeight: 60, textAlignVertical: 'top' }}
                />
                <Input
                  label="Duration (minutes)"
                  value={duration}
                  onChangeText={setDuration}
                  placeholder="e.g. 30"
                  keyboardType="numeric"
                />

                {/* Questions Section */}
                <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.lg, marginBottom: spacing.md }]}>
                  Questions ({questions.length})
                </Text>
                {questions.map((q, qIndex) => (
                  <Card key={qIndex} style={{ marginBottom: spacing.md, borderWidth: 1, borderColor: colors.borderLight }}>
                    <View style={styles.questionHeader}>
                      <Text style={[typography.captionMedium, { color: colors.primary }]}>
                        Q{qIndex + 1}
                      </Text>
                      {questions.length > 1 && (
                        <TouchableOpacity onPress={() => removeQuestion(qIndex)}>
                          <Ionicons name="close-circle" size={20} color={colors.error} />
                        </TouchableOpacity>
                      )}
                    </View>
                    <Input
                      value={q.question}
                      onChangeText={(v) => updateQuestion(qIndex, 'question', v)}
                      placeholder="Question text"
                    />
                    {q.options.map((opt, oIndex) => (
                      <View key={oIndex} style={styles.optionRow}>
                        <TouchableOpacity
                          style={[
                            styles.correctRadio,
                            {
                              backgroundColor: q.correct === oIndex ? colors.success : colors.surface,
                              borderColor: q.correct === oIndex ? colors.success : colors.border,
                            },
                          ]}
                          onPress={() => updateQuestion(qIndex, 'correct', oIndex)}
                        >
                          {q.correct === oIndex && (
                            <Ionicons name="checkmark" size={12} color={colors.textInverse} />
                          )}
                        </TouchableOpacity>
                        <Input
                          value={opt}
                          onChangeText={(v) => updateOption(qIndex, oIndex, v)}
                          placeholder={`Option ${oIndex + 1}`}
                          style={{ flex: 1, marginBottom: 0 }}
                        />
                      </View>
                    ))}
                  </Card>
                ))}
                <Button
                  title="Add Question"
                  variant="secondary"
                  size="sm"
                  icon="add"
                  onPress={addQuestion}
                  style={{ marginTop: spacing.sm }}
                />
                <Button
                  title="Save Quiz"
                  onPress={handleSaveQuiz}
                  loading={submitting}
                  disabled={!title.trim()}
                  style={{ marginTop: spacing.md }}
                />
              </Card>
            )}

            <SectionHeader title={`My Quizzes (${quizzes.length})`} />
          </>
        }
        renderItem={({ item }) => (
          <Card style={styles.quizCard}>
            <View style={styles.quizHeader}>
              <Text style={[typography.bodyMedium, { color: colors.text, flex: 1 }]} numberOfLines={1}>
                {item.title}
              </Text>
              <Badge label={`${item.questions.length} Q`} color={colors.primary} />
            </View>
            {item.description ? (
              <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]} numberOfLines={2}>
                {item.description}
              </Text>
            ) : null}
            <View style={styles.quizMeta}>
              {item.duration_mins ? (
                <View style={styles.metaItem}>
                  <Ionicons name="time-outline" size={14} color={colors.textTertiary} />
                  <Text style={[typography.caption, { color: colors.textTertiary, marginLeft: spacing.xs }]}>
                    {item.duration_mins} min
                  </Text>
                </View>
              ) : null}
              <Text style={[typography.caption, { color: colors.textTertiary }]}>
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.quizActions}>
              <Button
                title="View Attempts"
                variant="secondary"
                size="sm"
                icon="stats-chart-outline"
                onPress={() => openAttempts(item.id)}
              />
              <Button
                title="Delete"
                variant="ghost"
                size="sm"
                icon="trash-outline"
                onPress={() => handleDelete(item.id)}
              />
            </View>
          </Card>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            icon="help-circle-outline"
            title="No quizzes yet"
            message="Create your first quiz for students."
          />
        }
      />

      {/* Attempts Modal */}
      <AttemptsModal
        visible={showAttempts}
        quizId={selectedQuizId}
        onClose={() => {
          setShowAttempts(false);
          setSelectedQuizId(null);
        }}
      />
    </Screen>
  );
}

// ---- Attempts Modal ----
function AttemptsModal({
  visible,
  quizId,
  onClose,
}: {
  visible: boolean;
  quizId: string | null;
  onClose: () => void;
}) {
  const { colors } = useAppTheme();
  const { attempts, loading } = useQuizAttempts(quizId || undefined);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
          <Text style={[typography.subtitle, { color: colors.text }]}>Quiz Attempts</Text>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
        {loading ? (
          <View style={styles.skeletonList}>
            {[1, 2, 3].map((i) => (
              <Card key={i} style={styles.skeletonCard}>
                <CardSkeleton />
              </Card>
            ))}
          </View>
        ) : (
          <FlatList
            data={attempts}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <Card style={styles.attemptCard}>
                <View style={styles.attemptRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
                      {item.user_name || item.user_email}
                    </Text>
                    <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                      {new Date(item.created_at).toLocaleDateString()}
                    </Text>
                  </View>
                  <Badge
                    label={item.score != null ? `${item.score}%` : 'N/A'}
                    color={item.score != null && item.score >= 50 ? colors.success : colors.error}
                  />
                </View>
              </Card>
            )}
            ListEmptyComponent={
              <EmptyState
                icon="stats-chart-outline"
                title="No attempts yet"
                message="Students haven't taken this quiz yet."
              />
            }
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  skeletonList: {
    gap: spacing.md,
  },
  skeletonCard: {
    marginBottom: 0,
  },
  listContent: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  newToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  formCard: {
    marginBottom: spacing.md,
  },
  questionCard: {
    marginBottom: spacing.md,
    borderWidth: 1,
  },
  questionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  correctRadio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quizCard: {
    gap: spacing.sm,
  },
  quizHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  quizMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginTop: spacing.xs,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  quizActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  modalContainer: {
    flex: 1,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.lg,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
  attemptCard: {
    marginBottom: 0,
  },
  attemptRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
});
