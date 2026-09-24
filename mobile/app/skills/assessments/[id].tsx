import { useCallback, useEffect, useRef, useState } from 'react';
import { Text, View, StyleSheet, ScrollView, Alert, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { hrefs } from '../../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Button } from '../../../components/ui';
import { Badge } from '../../../components/Badge';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { EmptyState } from '../../../components/EmptyState';
import { useAppTheme, typography, spacing, radius } from '../../../components/theme';
import { useSkillAssessmentDetail, useSubmitSkillAssessment } from '../../../hooks/skills';
import type { SkillAssessmentQuestion } from '../../../lib/types';

type ActiveState = 'loading' | 'active' | 'review' | 'submitted';

function formatTime(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export default function AssessmentActiveScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { colors } = useAppTheme();
  const { assessment, loading, error } = useSkillAssessmentDetail(id);
  const { submit, submitting } = useSubmitSkillAssessment();

  const [state, setState] = useState<ActiveState>('loading');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [resultScore, setResultScore] = useState<number | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (!assessment) return;
    if (assessment.questions.length === 0) {
      setState('review');
      return;
    }
    setTimeLeft((assessment.duration_mins ?? 15) * 60);
    setState('active');
  }, [assessment]);

  useEffect(() => {
    if (state !== 'active') return;
    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [state]);

  const handleSelect = useCallback((qIdx: number, oIdx: number) => {
    setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }));
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!assessment || !id) return;
    if (timerRef.current) clearInterval(timerRef.current);
    const result = await submit(id, answers);
    if (!result) {
      Alert.alert('Submission failed', 'Try again');
      setState('active');
      return;
    }
    setResultScore(result.score);
    setState('submitted');
  }, [assessment, id, answers, submit]);

  useEffect(() => {
    if (state === 'active' && timeLeft === 0 && assessment) {
      handleSubmit();
    }
  }, [timeLeft, state, assessment, handleSubmit]);

  useEffect(() => {
    if (error && !assessment) {
      Alert.alert('Error', error);
      router.back();
    }
  }, [error, assessment, router]);

  if (loading || state === 'loading') {
    return (
      <Screen>
        <Card><SkeletonLoader height={20} width="60%" /><SkeletonLoader height={12} width="40%" style={{ marginTop: spacing.md }} /></Card>
        <Card style={{ marginTop: spacing.md }}><SkeletonLoader height={18} width="90%" /><SkeletonLoader height={44} width="100%" style={{ marginTop: spacing.md }} /></Card>
      </Screen>
    );
  }

  if (!assessment) {
    return (
      <Screen><EmptyState icon="alert-circle-outline" title="Not found" message="Assessment not found" actionLabel="Go back" onAction={() => router.back()} /></Screen>
    );
  }

  if (assessment.questions.length === 0) {
    return (
      <Screen><EmptyState icon="help-circle-outline" title="No questions" message="This assessment has no questions yet" actionLabel="Back" onAction={() => router.back()} /></Screen>
    );
  }

  if (state === 'submitted' && resultScore !== null) {
    return (
      <Screen>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Card style={styles.resultCard}>
            <Ionicons name={resultScore >= 50 ? 'trophy' : 'refresh-circle'} size={64} color={resultScore >= 50 ? colors.success : colors.warning} />
            <Text style={[typography.heading, { color: colors.text, marginTop: spacing.md, textAlign: 'center' }]}>{resultScore >= 50 ? 'Well done!' : 'Keep practicing'}</Text>
            <Text style={[typography.title, { color: colors.text, textAlign: 'center', marginTop: spacing.sm }]}>{resultScore}%</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>{Object.values(answers).filter((v) => v !== undefined).length}/{assessment.questions.length} answered</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xl, alignSelf: 'stretch' }}>
              <Button title="View Results" icon="analytics-outline" onPress={() => router.replace(hrefs.results())} style={{ flex: 1 }} />
              <Button title="Done" variant="secondary" onPress={() => router.replace(hrefs.skills())} style={{ flex: 1 }} />
            </View>
          </Card>
        </ScrollView>
      </Screen>
    );
  }

  const currentQuestion: SkillAssessmentQuestion = assessment.questions[currentIndex];
  const total = assessment.questions.length;
  const progress = total ? (currentIndex + 1) / total : 0;
  const answeredCount = Object.keys(answers).length;
  const isLowTime = timeLeft <= 60;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Card style={{ marginBottom: spacing.md }}>
          <View style={styles.timerRow}>
            <Ionicons name="time-outline" size={18} color={isLowTime ? colors.error : colors.textSecondary} />
            <Text style={[typography.bodyMedium, { color: isLowTime ? colors.error : colors.text, marginLeft: spacing.xs }]}>{formatTime(timeLeft)}</Text>
            <View style={{ flex: 1 }} />
            <Badge label={`${currentIndex + 1}/${total}`} color={colors.primary} />
          </View>
          <View style={[styles.track, { backgroundColor: colors.borderLight }]}>
            <View style={[styles.fill, { backgroundColor: colors.primary, width: `${progress * 100}%` }]} />
          </View>
          <View style={styles.dotRow}>
            {assessment.questions.map((_, i) => {
              const isCurrent = i === currentIndex;
              const isAnswered = answers[i] !== undefined;
              return (
                <View key={i} style={[styles.dot, { backgroundColor: isCurrent ? colors.primary : isAnswered ? colors.primaryLight : colors.border }]} />
              );
            })}
          </View>
        </Card>

        <Card style={{ marginBottom: spacing.md }}>
          <Text style={[typography.captionMedium, { color: colors.primary }]}>Question {currentIndex + 1}</Text>
          <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.sm }]}>{currentQuestion.question}</Text>
        </Card>

        {currentQuestion.options.map((opt, oIdx) => {
          const isSelected = answers[currentIndex] === oIdx;
          const label = String.fromCharCode(65 + oIdx);
          return (
            <Pressable key={oIdx} onPress={() => handleSelect(currentIndex, oIdx)}>
              <Card style={StyleSheet.flatten([styles.optionCard, { borderColor: isSelected ? colors.primary : colors.border, backgroundColor: isSelected ? colors.primaryTint : colors.surface }])}>
                <View style={styles.optionRow}>
                  <View style={[styles.radio, { borderColor: isSelected ? colors.primary : colors.border, backgroundColor: isSelected ? colors.primary : 'transparent' }]}>
                    {isSelected ? <Ionicons name="checkmark" size={12} color={colors.textInverse} /> : null}
                  </View>
                  <Text style={[typography.captionMedium, { color: colors.textTertiary, marginRight: spacing.sm }]}>{label}.</Text>
                  <Text style={[typography.body, { color: isSelected ? colors.primary : colors.text, flex: 1 }]}>{opt}</Text>
                </View>
              </Card>
            </Pressable>
          );
        })}

        <View style={styles.navRow}>
          <Button title="Previous" variant="secondary" icon="chevron-back" onPress={() => setCurrentIndex((c) => Math.max(0, c - 1))} disabled={currentIndex === 0} size="sm" style={{ flex: 1 }} />
          {currentIndex === total - 1 ? (
            <Button title="Submit" icon="checkmark-circle-outline" onPress={handleSubmit} size="sm" style={{ flex: 1 }} disabled={answeredCount === 0} loading={submitting} />
          ) : (
            <Button title="Next" icon="chevron-forward" onPress={() => setCurrentIndex((c) => Math.min(total - 1, c + 1))} size="sm" style={{ flex: 1 }} />
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  timerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  track: { height: 4, borderRadius: 2, overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 2 },
  dotRow: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.sm, flexWrap: 'wrap' },
  dot: { width: 10, height: 10, borderRadius: 5 },
  optionCard: { marginBottom: spacing.sm, borderWidth: 1 },
  optionRow: { flexDirection: 'row', alignItems: 'center' },
  radio: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, justifyContent: 'center', alignItems: 'center', marginRight: spacing.sm },
  navRow: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.md },
  resultCard: { alignItems: 'center', paddingVertical: spacing.xl },
});
