import { useEffect, useState, useCallback, useRef } from 'react';
import { Text, View, ScrollView, Alert, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useQuizDetail, useQuizAttempt } from '../../hooks/quiz';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme } from '../../components/theme';
import { Screen, Card, Button } from '../../components/ui';
import { Badge } from '../../components/Badge';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { EmptyState } from '../../components/EmptyState';
import { spacing, typography, radius } from '../../components/theme';
import type { QuizQuestion } from '../../lib/types';

// ---- Types ----
type ScreenState = 'loading' | 'active' | 'results' | 'empty';

interface QuizResults {
  score: number;
  total: number;
  correctCount: number;
  incorrectCount: number;
  skippedCount: number;
  timeTakenSec: number;
}

// ---- Helpers ----
function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatTimeTaken(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}m ${s}s`;
}

// ---- Main Component ----
export default function QuizScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const user = useAuthStore((s) => s.user);

  // Quiz data
  const { quiz, error } = useQuizDetail(id);
  const { submitting, submitQuiz } = useQuizAttempt({ quizId: id ?? '', userId: user?.id ?? '' });

  // Screen state
  const [screenState, setScreenState] = useState<ScreenState>('loading');

  // Active quiz state
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [showReview, setShowReview] = useState(false);

  // Results state
  const [results, setResults] = useState<QuizResults | null>(null);

  // Timer ref
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const startTimeRef = useRef<number>(Date.now());

  // Activate quiz once loaded
  useEffect(() => {
    if (!quiz) return;

    if (quiz.questions.length === 0) {
      setScreenState('empty');
      return;
    }

    const durationSecs = (quiz.duration_mins ?? 30) * 60;
    setTimeLeft(durationSecs);
    startTimeRef.current = Date.now();
    setScreenState('active');
  }, [quiz]);

  // Handle load failure
  useEffect(() => {
    if (error && !quiz) {
      Alert.alert('Error', 'Failed to load quiz');
      router.back();
    }
  }, [error, quiz, router]);

  // Timer
  useEffect(() => {
    if (screenState !== 'active') return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [screenState]);

  const handleSelectAnswer = useCallback((questionIndex: number, optionIndex: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionIndex]: optionIndex }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!quiz || !user) return;

    if (timerRef.current) clearInterval(timerRef.current);

    const elapsedSec = Math.round((Date.now() - startTimeRef.current) / 1000);

    const result = await submitQuiz(selectedAnswers);
    if (!result) return;

    const answeredCount = Object.keys(selectedAnswers).length;
    setResults({
      score: result.scorePct,
      total: result.total,
      correctCount: result.correctCount,
      incorrectCount: answeredCount - result.correctCount,
      skippedCount: result.total - answeredCount,
      timeTakenSec: elapsedSec,
    });
    setScreenState('results');
  }, [quiz, user, submitQuiz, selectedAnswers]);

  // Auto-submit when timer hits zero
  useEffect(() => {
    if (screenState === 'active' && timeLeft === 0 && quiz) {
      handleSubmit();
    }
  }, [timeLeft, screenState, quiz, handleSubmit]);

  const handleNext = () => {
    if (quiz && currentIndex < quiz.questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // ---- Loading State ----
  if (screenState === 'loading') {
    return (
      <Screen>
        <Card>
          <SkeletonLoader height={20} width="40%" />
          <SkeletonLoader height={12} width="100%" style={{ marginTop: spacing.md }} />
          <SkeletonLoader height={14} width="60%" style={{ marginTop: spacing.lg }} />
        </Card>
        <Card style={{ marginTop: spacing.md }}>
          <SkeletonLoader height={24} width="80%" />
          <SkeletonLoader height={16} width="100%" style={{ marginTop: spacing.md }} />
          <SkeletonLoader height={16} width="90%" style={{ marginTop: spacing.sm }} />
        </Card>
        <View style={styles.optionSkeletonRow}>
          <SkeletonLoader height={48} width="48%" borderRadius={radius.md} />
          <SkeletonLoader height={48} width="48%" borderRadius={radius.md} />
        </View>
        <View style={styles.optionSkeletonRow}>
          <SkeletonLoader height={48} width="48%" borderRadius={radius.md} />
          <SkeletonLoader height={48} width="48%" borderRadius={radius.md} />
        </View>
      </Screen>
    );
  }

  // ---- Results State ----
  if (screenState === 'results' && results) {
    return (
      <Screen>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Card style={styles.resultsCard}>
            <View style={styles.resultsIconWrap}>
              <Ionicons
                name="checkmark-circle"
                size={64}
                color={results.score >= 50 ? colors.success : colors.error}
              />
            </View>

            <Text style={[typography.heading, { color: colors.text, textAlign: 'center', marginTop: spacing.md }]}>
              {quiz?.title}
            </Text>

            <Text style={[typography.title, { color: colors.text, textAlign: 'center', marginTop: spacing.lg }]}>
              {results.score}%
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
              {results.correctCount}/{results.total} correct
            </Text>

            <View style={[styles.divider, { backgroundColor: colors.divider, marginVertical: spacing.xl }]} />

            <View style={styles.statsRow}>
              <View style={styles.statItem}>
                <Ionicons name="checkmark-circle-outline" size={20} color={colors.success} />
                <Text style={[typography.bodyMedium, { color: colors.text, marginTop: spacing.xs }]}>
                  {results.correctCount}
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>Correct</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="close-circle-outline" size={20} color={colors.error} />
                <Text style={[typography.bodyMedium, { color: colors.text, marginTop: spacing.xs }]}>
                  {results.incorrectCount}
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>Incorrect</Text>
              </View>
              <View style={styles.statItem}>
                <Ionicons name="ellipse-outline" size={20} color={colors.warning} />
                <Text style={[typography.bodyMedium, { color: colors.text, marginTop: spacing.xs }]}>
                  {results.skippedCount}
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>Skipped</Text>
              </View>
            </View>

            <View style={[styles.divider, { backgroundColor: colors.divider, marginVertical: spacing.xl }]} />

            <View style={styles.timeRow}>
              <Ionicons name="time-outline" size={16} color={colors.textTertiary} />
              <Text style={[typography.body, { color: colors.textSecondary, marginLeft: spacing.xs }]}>
                Time taken: {formatTimeTaken(results.timeTakenSec)}
              </Text>
            </View>
          </Card>

          {/* Review Answers */}
          {showReview && quiz && (
            <View style={{ marginTop: spacing.md }}>
              <Text style={[typography.subtitle, { color: colors.text, marginBottom: spacing.md }]}>
                Answer Review
              </Text>
              {quiz.questions.map((q: QuizQuestion, i: number) => {
                const selected = selectedAnswers[i];
                const isCorrect = selected === q.correct;
                const wasSkipped = selected === undefined;

                return (
                  <Card
                    key={i}
                    style={StyleSheet.flatten([
                      styles.reviewCard,
                      {
                        borderColor: wasSkipped
                          ? colors.warning
                          : isCorrect
                          ? colors.success
                          : colors.error,
                      },
                    ])}
                  >
                    <View style={styles.reviewHeader}>
                      <Text style={[typography.captionMedium, { color: colors.primary }]}>
                        Q{i + 1}
                      </Text>
                      <Badge
                        label={wasSkipped ? 'Skipped' : isCorrect ? 'Correct' : 'Wrong'}
                        color={wasSkipped ? colors.warning : isCorrect ? colors.success : colors.error}
                      />
                    </View>
                    <Text style={[typography.body, { color: colors.text, marginTop: spacing.sm }]}>
                      {q.question}
                    </Text>
                    {q.options.map((opt: string, oIdx: number) => {
                      const isCorrectOption = oIdx === q.correct;
                      const isSelectedOption = oIdx === selected;

                      return (
                        <View
                          key={oIdx}
                          style={[
                            styles.reviewOption,
                            {
                              backgroundColor: isCorrectOption
                                ? colors.successLight
                                : isSelectedOption && !isCorrectOption
                                ? colors.errorLight
                                : 'transparent',
                              borderColor: isCorrectOption
                                ? colors.success
                                : isSelectedOption
                                ? colors.error
                                : colors.border,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              typography.body,
                              {
                                color: isCorrectOption
                                  ? colors.success
                                  : isSelectedOption
                                  ? colors.error
                                  : colors.textSecondary,
                              },
                            ]}
                          >
                            {opt}
                            {isCorrectOption ? '  (correct)' : ''}
                            {isSelectedOption && !isCorrectOption ? '  (your answer)' : ''}
                          </Text>
                        </View>
                      );
                    })}
                  </Card>
                );
              })}
            </View>
          )}

          <View style={styles.resultsActions}>
            <Button
              title={showReview ? 'Hide Review' : 'Review Answers'}
              variant="secondary"
              icon={showReview ? 'chevron-up' : 'document-text-outline'}
              onPress={() => setShowReview(!showReview)}
              style={{ flex: 1 }}
            />
            <Button
              title="Back to Quizzes"
              icon="arrow-back"
              onPress={() => router.replace('/(tabs)/learn')}
              style={{ flex: 1 }}
              loading={submitting}
            />
          </View>
        </ScrollView>
      </Screen>
    );
  }

  // ---- Empty State (no questions) ----
  if (screenState === 'empty') {
    return (
      <Screen>
        <EmptyState
          icon="help-circle-outline"
          title="No questions in this quiz"
          actionLabel="Back to Quizzes"
          onAction={() => router.replace('/(tabs)/learn')}
        />
      </Screen>
    );
  }

  // ---- Active Quiz State ----
  if (!quiz) return null;

  const currentQuestion = quiz.questions[currentIndex];
  const totalQuestions = quiz.questions.length;
  const progress = totalQuestions > 0 ? (currentIndex + 1) / totalQuestions : 0;
  const isLowTime = timeLeft <= 60;
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Timer + Progress Header */}
        <Card style={styles.headerCard}>
          <View style={styles.timerRow}>
            <Ionicons
              name="time-outline"
              size={18}
              color={isLowTime ? colors.error : colors.textSecondary}
            />
            <Text
              style={[
                typography.bodyMedium,
                {
                  color: isLowTime ? colors.error : colors.text,
                  marginLeft: spacing.xs,
                },
              ]}
            >
              {formatTime(timeLeft)}
            </Text>
            <View style={{ flex: 1 }} />
            <Badge
              label={`${currentIndex + 1}/${totalQuestions}`}
              color={colors.primary}
            />
          </View>

          {/* Progress bar */}
          <View style={[styles.progressTrack, { backgroundColor: colors.borderLight }]}>
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.primary,
                  width: `${progress * 100}%`,
                },
              ]}
            />
          </View>
        </Card>

        {/* Question Card */}
        <Card style={styles.questionCard}>
          <Text style={[typography.captionMedium, { color: colors.primary }]}>
            Question {currentIndex + 1}
          </Text>
          <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.sm }]}>
            {currentQuestion.question}
          </Text>
        </Card>

        {/* Answer Options */}
        {currentQuestion.options.map((option: string, oIdx: number) => {
          const isSelected = selectedAnswers[currentIndex] === oIdx;
          const optionLabel = String.fromCharCode(65 + oIdx); // A, B, C, D

          return (
            <Card
              key={oIdx}
              style={StyleSheet.flatten([
                styles.optionCard,
                {
                  borderColor: isSelected ? colors.primary : colors.border,
                  backgroundColor: isSelected
                    ? colors.primaryTint
                    : colors.surface,
                },
              ])}
              onPress={() => handleSelectAnswer(currentIndex, oIdx)}
            >
              <View style={styles.optionRow}>
                <View
                  style={[
                    styles.radio,
                    {
                      borderColor: isSelected ? colors.primary : colors.border,
                      backgroundColor: isSelected ? colors.primary : 'transparent',
                    },
                  ]}
                >
                  {isSelected && (
                    <Ionicons name="checkmark" size={12} color={colors.textInverse} />
                  )}
                </View>
                <Text style={[typography.captionMedium, { color: colors.textTertiary, marginRight: spacing.sm }]}>
                  {optionLabel}.
                </Text>
                <Text
                  style={[
                    typography.body,
                    { color: isSelected ? colors.primary : colors.text, flex: 1 },
                  ]}
                >
                  {option}
                </Text>
              </View>
            </Card>
          );
        })}

        {/* Navigation */}
        <View style={styles.navRow}>
          <Button
            title="Previous"
            variant="secondary"
            icon="chevron-back"
            onPress={handlePrevious}
            disabled={currentIndex === 0}
            size="sm"
            style={{ flex: 1 }}
          />

          {currentIndex === totalQuestions - 1 ? (
            <Button
              title="Submit"
              icon="checkmark-circle-outline"
              onPress={handleSubmit}
              size="sm"
              style={{ flex: 1 }}
              disabled={answeredCount === 0}
            />
          ) : (
            <Button
              title="Next"
              icon="chevron-forward"
              onPress={handleNext}
              size="sm"
              style={{ flex: 1 }}
            />
          )}
        </View>

        {/* Question Navigator Dots */}
        <Card style={styles.dotNavigator}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dotRow}>
            {quiz.questions.map((_: QuizQuestion, i: number) => {
              const isCurrent = i === currentIndex;
              const isAnswered = selectedAnswers[i] !== undefined;

              return (
                <View
                  key={i}
                  style={[
                    styles.dot,
                    {
                      backgroundColor: isCurrent
                        ? colors.primary
                        : isAnswered
                        ? colors.primaryLight
                        : colors.border,
                    },
                  ]}
                />
              );
            })}
          </ScrollView>
        </Card>
      </ScrollView>
    </Screen>
  );
}

// ---- Styles ----
const styles = StyleSheet.create({
  // Loading
  optionSkeletonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },

  // Header
  headerCard: {
    marginBottom: spacing.md,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },

  // Question
  questionCard: {
    marginBottom: spacing.md,
  },

  // Options
  optionCard: {
    marginBottom: spacing.sm,
    borderWidth: 1,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: spacing.sm,
  },

  // Navigation
  navRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.sm,
  },

  // Dots
  dotNavigator: {
    marginTop: spacing.md,
    paddingVertical: spacing.sm,
  },
  dotRow: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },

  // Results
  resultsCard: {
    alignItems: 'center',
  },
  resultsIconWrap: {
    marginTop: spacing.lg,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignSelf: 'stretch',
  },
  statItem: {
    alignItems: 'center',
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  resultsActions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },

  // Review
  reviewCard: {
    marginBottom: spacing.md,
    borderWidth: 1,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  reviewOption: {
    marginTop: spacing.sm,
    padding: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1,
  },
});
