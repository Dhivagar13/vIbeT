import { useMemo, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Button } from '../../components/ui';
import { Chip } from '../../components/Chip';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';

type Role = 'sde' | 'data' | 'pm' | 'design' | 'hr';
type Step = 'browse' | 'mock';

interface Question {
  id: string;
  role: Role;
  question: string;
  tip?: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const ROLE_LABEL: Record<Role, string> = {
  sde: 'SDE',
  data: 'Data',
  pm: 'Product',
  design: 'Design',
  hr: 'HR',
};

const QUESTIONS: Question[] = [
  { id: 'q1', role: 'sde', question: 'Explain how a hash map handles collisions.', tip: 'Cover chaining vs open addressing and load factor.', difficulty: 'medium' },
  { id: 'q2', role: 'sde', question: 'Design a rate limiter for an API gateway.', tip: 'Mention token bucket vs sliding window and storage.', difficulty: 'hard' },
  { id: 'q3', role: 'sde', question: 'What is the difference between process and thread?', difficulty: 'easy' },
  { id: 'q4', role: 'data', question: 'When would you choose precision over recall?', tip: 'Use a medical or fraud example.', difficulty: 'medium' },
  { id: 'q5', role: 'data', question: 'Explain bias-variance tradeoff simply.', difficulty: 'easy' },
  { id: 'q6', role: 'pm', question: 'How would you prioritize features for a campus app?', tip: 'Use RICE or MoSCoW with a user example.', difficulty: 'medium' },
  { id: 'q7', role: 'pm', question: 'A key metric dropped 15% overnight - how do you debug?', difficulty: 'hard' },
  { id: 'q8', role: 'design', question: 'Walk through your process for a new attendance flow.', difficulty: 'medium' },
  { id: 'q9', role: 'hr', question: 'Tell me about a time you resolved a conflict in a team.', tip: 'Use STAR and end with a learning.', difficulty: 'easy' },
  { id: 'q10', role: 'hr', question: 'Where do you see yourself in 3 years?', difficulty: 'easy' },
];

const TIPS = [
  { title: 'STAR for behavioral', body: 'Situation - Task - Action - Result. Keep each answer under 90 seconds.', icon: 'star-outline' as const },
  { title: 'Think aloud for technical', body: 'State assumptions, clarify constraints, then code or diagram.', icon: 'bulb-outline' as const },
  { title: 'Close with a question', body: 'Ask about team, stack or mentorship to show curiosity.', icon: 'chatbubble-outline' as const },
];

const DIFF_COLOR: Record<Question['difficulty'], string> = {
  easy: '#10B981',
  medium: '#F59E0B',
  hard: '#EF4444',
};

export default function InterviewPrepScreen() {
  const { colors } = useAppTheme();
  const [role, setRole] = useState<Role>('sde');
  const [step, setStep] = useState<Step>('browse');
  const [mockIdx, setMockIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const filtered = useMemo(() => QUESTIONS.filter((q) => q.role === role), [role]);
  const mockQ = filtered[mockIdx % Math.max(1, filtered.length)];

  const startMock = () => {
    setMockIdx(0);
    setRevealed(false);
    setStep('mock');
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <View style={styles.header}>
          <View style={[styles.headerIcon, { backgroundColor: withAlpha(colors.success, 0.12) }]}>
            <Ionicons name="chatbubbles-outline" size={28} color={colors.success} />
          </View>
          <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>Interview Prep</Text>
          <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>Role-specific questions, tips and mock flow</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm, marginBottom: spacing.lg }} style={{ flexGrow: 0 }}>
          {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
            <Chip key={r} label={ROLE_LABEL[r]} selected={role === r} onPress={() => { setRole(r); setStep('browse'); }} />
          ))}
        </ScrollView>

        {step === 'browse' ? (
          <>
            <Card style={styles.mockCard}>
              <View style={styles.mockRow}>
                <View style={[styles.mockIcon, { backgroundColor: withAlpha(colors.primary, 0.12) }]}>
                  <Ionicons name="videocam-outline" size={20} color={colors.primary} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]}>Mock Interview</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>{filtered.length} questions for {ROLE_LABEL[role]} - timed practice</Text>
                </View>
              </View>
              <Button title="Start Mock" size="sm" style={{ marginTop: spacing.md }} onPress={startMock} />
            </Card>

            <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.lg, marginBottom: spacing.md }]}>Questions - {ROLE_LABEL[role]}</Text>
            <View style={{ gap: spacing.md }}>
              {filtered.map((q, idx) => (
                <Card key={q.id} style={styles.qCard}>
                  <View style={styles.qTop}>
                    <Text style={[typography.captionMedium, { color: colors.textTertiary }]}>Q{idx + 1}</Text>
                    <View style={[styles.diffPill, { backgroundColor: withAlpha(DIFF_COLOR[q.difficulty], 0.12), borderColor: withAlpha(DIFF_COLOR[q.difficulty], 0.22) }]}>
                      <Text style={[typography.small, { color: DIFF_COLOR[q.difficulty], textTransform: 'capitalize' } as never]}>{q.difficulty}</Text>
                    </View>
                  </View>
                  <Text style={[typography.bodyMedium, { color: colors.text, marginTop: spacing.sm }]}>{q.question}</Text>
                  {q.tip ? (
                    <View style={[styles.tipBox, { backgroundColor: withAlpha(colors.info, 0.08), borderColor: withAlpha(colors.info, 0.16) }]}>
                      <Ionicons name="bulb-outline" size={14} color={colors.info} />
                      <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>{q.tip}</Text>
                    </View>
                  ) : null}
                </Card>
              ))}
            </View>

            <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.lg, marginBottom: spacing.md }]}>Tips</Text>
            <View style={{ gap: spacing.md }}>
              {TIPS.map((t) => (
                <Card key={t.title} style={styles.tipCard}>
                  <View style={[styles.tipIcon, { backgroundColor: withAlpha(colors.warning, 0.14) }]}>
                    <Ionicons name={t.icon} size={18} color={colors.warning} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]}>{t.title}</Text>
                    <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>{t.body}</Text>
                  </View>
                </Card>
              ))}
            </View>
          </>
        ) : (
          <>
            <Card style={styles.mockStage}>
              <View style={styles.stageTop}>
                <Text style={[typography.captionMedium, { color: colors.textTertiary }]}>Question {mockIdx + 1} of {filtered.length}</Text>
                <Pressable onPress={() => setStep('browse')} style={[styles.exitPill, { backgroundColor: colors.borderLight, borderColor: colors.border }]}>
                  <Text style={[typography.small, { color: colors.textSecondary }]}>Exit</Text>
                </Pressable>
              </View>
              <View style={[styles.progressTrack, { backgroundColor: colors.borderLight }]}>
                <View style={[styles.progressFill, { width: `${((mockIdx + 1) / Math.max(1, filtered.length)) * 100}%`, backgroundColor: colors.primary }]} />
              </View>
              <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.lg, lineHeight: 24 }]}>{mockQ?.question ?? 'No question'}</Text>
              <Pressable onPress={() => setRevealed((v) => !v)} style={[styles.revealBtn, { backgroundColor: withAlpha(colors.info, 0.1), borderColor: withAlpha(colors.info, 0.18) }]}>
                <Ionicons name={revealed ? 'eye-off-outline' : 'eye-outline'} size={16} color={colors.info} />
                <Text style={[typography.captionMedium, { color: colors.info }]}>{revealed ? 'Hide tip' : 'Reveal tip'}</Text>
              </Pressable>
              {revealed && mockQ?.tip ? (
                <View style={[styles.tipBox, { backgroundColor: withAlpha(colors.info, 0.08), borderColor: withAlpha(colors.info, 0.16), marginTop: spacing.md }]}>
                  <Ionicons name="bulb-outline" size={16} color={colors.info} />
                  <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>{mockQ.tip}</Text>
                </View>
              ) : null}
              <View style={styles.mockActions}>
                <Button title="Previous" variant="secondary" size="sm" disabled={mockIdx === 0} style={{ flex: 1 }} onPress={() => { setMockIdx((i) => Math.max(0, i - 1)); setRevealed(false); }} />
                <Button title={mockIdx >= filtered.length - 1 ? 'Finish' : 'Next'} size="sm" style={{ flex: 1 }} onPress={() => {
                  if (mockIdx >= filtered.length - 1) {
                    Alert.alert('Mock Complete', `You reviewed ${filtered.length} questions for ${ROLE_LABEL[role]}. Keep practicing.`);
                    setStep('browse');
                  } else {
                    setMockIdx((i) => i + 1);
                    setRevealed(false);
                  }
                }} />
              </View>
            </Card>
            <Card glass style={{ marginTop: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm } as never}>
              <Ionicons name="information-circle-outline" size={18} color={colors.info} />
              <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>Timed scoring and AI feedback coming soon.</Text>
            </Card>
          </>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginBottom: spacing.lg },
  headerIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  mockCard: { gap: spacing.xs },
  mockRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  mockIcon: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  qCard: { gap: spacing.xs },
  qTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  diffPill: { paddingHorizontal: spacing.sm, paddingVertical: 3, borderRadius: radius.full, borderWidth: 1 },
  tipBox: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm, padding: spacing.sm, borderRadius: radius.md, borderWidth: 1, marginTop: spacing.sm },
  tipCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  tipIcon: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  mockStage: { gap: 0 },
  stageTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  exitPill: { paddingHorizontal: spacing.md, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  progressTrack: { height: 6, borderRadius: radius.full, overflow: 'hidden', marginTop: spacing.sm },
  progressFill: { height: 6, borderRadius: radius.full },
  revealBtn: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, alignSelf: 'flex-start', paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.full, borderWidth: 1, marginTop: spacing.lg },
  mockActions: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
});
