import { useState } from 'react';
import { Text, View, StyleSheet, ScrollView, Linking, Alert, TextInput } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAssignmentDetail, useSubmitAssignment, useGradeSubmission } from '../../../hooks/assignments';
import { useAppTheme, spacing, typography, radius, withAlpha } from '../../../components/theme';
import { Screen, Card, Button } from '../../../components/ui';
import { GlassCard } from '../../../components/GlassCard';
import { Badge } from '../../../components/Badge';
import { SectionHeader } from '../../../components/SectionHeader';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { useAuthStore } from '../../../stores/authStore';

export default function AssignmentDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, isDark } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const isFaculty = profile?.role === 'faculty' || profile?.role === 'admin' || profile?.role === 'hod';
  const { assignment, mySubmission, submissions, loading, error, refetch } = useAssignmentDetail(id);
  const { submit, loading: submitting } = useSubmitAssignment();
  const { grade } = useGradeSubmission();
  const [content, setContent] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [grading, setGrading] = useState<Record<string, { marks: string; feedback: string }>>({});

  if (loading) {
    return (
      <Screen>
        <GlassCard style={{ padding: spacing.lg, gap: spacing.md }}>
          <SkeletonLoader height={14} width="30%" borderRadius={radius.full} />
          <SkeletonLoader height={22} width="85%" />
          <SkeletonLoader height={16} width="100%" />
          <SkeletonLoader height={16} width="70%" />
        </GlassCard>
        <GlassCard style={{ padding: spacing.lg, marginTop: spacing.md }}>
          <SkeletonLoader height={16} width="50%" />
          <SkeletonLoader height={72} style={{ marginTop: spacing.md }} borderRadius={radius.md} />
        </GlassCard>
      </Screen>
    );
  }

  if (error || !assignment) {
    return (
      <Screen style={styles.centered}>
        <EmptyState icon="alert-circle-outline" title="Assignment not found" message={error || 'The requested assignment could not be loaded.'} actionLabel="Retry" onAction={refetch} />
      </Screen>
    );
  }

  const isOverdue = assignment.due_date ? new Date(assignment.due_date).getTime() < Date.now() : false;
  const dueLabel = assignment.due_date ? new Date(assignment.due_date).toLocaleString() : 'No due date';

  const openAttachment = async () => {
    if (!assignment.attachment_url) return;
    try {
      const supported = await Linking.canOpenURL(assignment.attachment_url);
      if (supported) await Linking.openURL(assignment.attachment_url);
      else Alert.alert('Cannot open file', assignment.attachment_url);
    } catch {
      Alert.alert('Error', 'Failed to open file');
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() && !fileUrl.trim()) {
      Alert.alert('Empty submission', 'Please enter content or a file URL');
      return;
    }
    try {
      await submit({ assignmentId: assignment.id, content: content.trim() || undefined, fileUrl: fileUrl.trim() || undefined });
      Alert.alert('Submitted', 'Your submission was saved');
      setContent('');
      setFileUrl('');
      refetch();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to submit');
    }
  };

  const handleGrade = async (submissionId: string) => {
    const g = grading[submissionId];
    if (!g || !g.marks.trim()) {
      Alert.alert('Missing marks', 'Enter marks to grade');
      return;
    }
    const marks = parseInt(g.marks, 10);
    if (Number.isNaN(marks) || marks < 0 || marks > assignment.max_marks) {
      Alert.alert('Invalid marks', `Marks must be between 0 and ${assignment.max_marks}`);
      return;
    }
    try {
      await grade(submissionId, marks, g.feedback);
      Alert.alert('Graded', 'Submission graded');
      refetch();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to grade');
    }
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xl, gap: spacing.lg }}>
        <GlassCard style={styles.mainCard}>
          <View style={styles.titleRow}>
            {assignment.subjects ? <Badge label={assignment.subjects.name} color={colors.info} /> : null}
            {isOverdue ? <Badge label="Overdue" color={colors.error} /> : null}
          </View>
          <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm }]}>{assignment.title}</Text>
          {assignment.description ? (
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]}>{assignment.description}</Text>
          ) : null}
          <View style={[styles.divider, { backgroundColor: withAlpha(colors.border, isDark ? 0.6 : 1) }]} />
          <View style={styles.metaColumn}>
            <View style={styles.metaRow}>
              <View style={[styles.metaIconBox, { backgroundColor: withAlpha(isOverdue ? colors.error : colors.info, isDark ? 0.18 : 0.1), borderColor: withAlpha(isOverdue ? colors.error : colors.info, isDark ? 0.22 : 0.16) }]}>
                <Ionicons name={isOverdue ? 'alert-circle-outline' : 'calendar-outline'} size={14} color={isOverdue ? colors.error : colors.info} />
              </View>
              <Text style={[typography.captionMedium, { color: isOverdue ? colors.error : colors.textSecondary }]}>Due: {dueLabel}</Text>
            </View>
            <View style={styles.metaRow}>
              <View style={[styles.metaIconBox, { backgroundColor: withAlpha(colors.warning, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.warning, isDark ? 0.22 : 0.16) }]}>
                <Ionicons name="trophy-outline" size={14} color={colors.warning} />
              </View>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Max marks: {assignment.max_marks}</Text>
            </View>
            {assignment.profiles ? (
              <View style={styles.metaRow}>
                <View style={[styles.metaIconBox, { backgroundColor: withAlpha(colors.primary, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.primary, isDark ? 0.22 : 0.16) }]}>
                  <Ionicons name="person-outline" size={14} color={colors.primary} />
                </View>
                <Text style={[typography.caption, { color: colors.textSecondary }]}>By {assignment.profiles.full_name || assignment.profiles.username}</Text>
              </View>
            ) : null}
          </View>
        </GlassCard>

        {assignment.attachment_url ? (
          <View>
            <SectionHeader title="Attachment" style={{ marginBottom: spacing.sm }} />
            <GlassCard style={{ padding: spacing.lg }}>
              <View style={styles.attachmentLeft}>
                <View style={[styles.fileBadge, { backgroundColor: withAlpha(colors.warning, isDark ? 0.2 : 0.12), borderColor: withAlpha(colors.warning, isDark ? 0.25 : 0.18) }]}>
                  <Ionicons name="document-outline" size={20} color={colors.warning} />
                </View>
                <View style={{ flex: 1, gap: 2 }}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>Attachment</Text>
                  <Text style={[typography.caption, { color: colors.textTertiary }]} numberOfLines={1}>{assignment.attachment_url}</Text>
                </View>
              </View>
              <Button title="Open" size="sm" icon="open-outline" onPress={openAttachment} style={{ marginTop: spacing.md }} />
            </GlassCard>
          </View>
        ) : null}

        {!isFaculty ? (
          <View>
            <SectionHeader title="Submit Assignment" style={{ marginBottom: spacing.sm }} />
            <GlassCard style={{ padding: spacing.lg }}>
              {mySubmission ? (
                <View style={[styles.submissionBanner, { backgroundColor: withAlpha(mySubmission.marks != null ? colors.success : colors.info, isDark ? 0.16 : 0.1), borderColor: withAlpha(mySubmission.marks != null ? colors.success : colors.info, isDark ? 0.24 : 0.18) }]}>
                  <View style={[styles.bannerIcon, { backgroundColor: withAlpha(mySubmission.marks != null ? colors.success : colors.info, isDark ? 0.2 : 0.14) }]}>
                    <Ionicons name={mySubmission.marks != null ? 'checkmark-circle' : 'time-outline'} size={16} color={mySubmission.marks != null ? colors.success : colors.info} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.captionMedium, { color: colors.text }]}>
                      {mySubmission.marks != null ? `Graded: ${mySubmission.marks}/${assignment.max_marks}` : 'Submitted'}
                    </Text>
                    {mySubmission.feedback ? (
                      <Text style={[typography.caption, { color: colors.textSecondary }]}>{mySubmission.feedback}</Text>
                    ) : null}
                    <Text style={[typography.caption, { color: colors.textTertiary, fontSize: 11 }]}>{new Date(mySubmission.submitted_at).toLocaleString()}</Text>
                  </View>
                </View>
              ) : null}
              <Text style={[typography.captionMedium, { color: colors.text, marginTop: spacing.md }]}>Content</Text>
              <TextInput
                value={content}
                onChangeText={setContent}
                placeholder="Enter your submission text..."
                placeholderTextColor={colors.textTertiary}
                multiline
                numberOfLines={4}
                style={[styles.textArea, { borderColor: withAlpha(colors.border, isDark ? 0.8 : 1), color: colors.text, backgroundColor: withAlpha(colors.surface, isDark ? 0.6 : 0.95) }]}
              />
              <Text style={[typography.captionMedium, { color: colors.text, marginTop: spacing.md }]}>File URL (optional)</Text>
              <TextInput
                value={fileUrl}
                onChangeText={setFileUrl}
                placeholder="https://..."
                placeholderTextColor={colors.textTertiary}
                autoCapitalize="none"
                style={[styles.input, { borderColor: withAlpha(colors.border, isDark ? 0.8 : 1), color: colors.text, backgroundColor: withAlpha(colors.surface, isDark ? 0.6 : 0.95) }]}
              />
              <Button title={mySubmission ? 'Resubmit' : 'Submit'} loading={submitting} onPress={handleSubmit} style={{ marginTop: spacing.lg }} />
            </GlassCard>
          </View>
        ) : (
          <View>
            <SectionHeader title={`Submissions (${submissions.length})`} style={{ marginBottom: spacing.sm }} />
            <GlassCard style={{ padding: spacing.lg }}>
              {submissions.length === 0 ? (
                <EmptyState icon="file-tray-outline" title="No submissions yet" message="Student submissions will appear here once they submit." />
              ) : (
                <View style={{ gap: spacing.md }}>
                  {submissions.map((sub) => (
                    <View key={sub.id} style={[styles.submissionItem, { backgroundColor: withAlpha(colors.surface, isDark ? 0.5 : 0.92), borderColor: withAlpha(colors.border, isDark ? 0.6 : 1) }]}>
                      <View style={styles.subHeader}>
                        <Text style={[typography.captionMedium, { color: colors.text }]} numberOfLines={1}>{sub.profiles?.full_name || sub.profiles?.username || sub.student_id.slice(0, 8)}</Text>
                        <View style={[styles.datePill, { backgroundColor: withAlpha(colors.textTertiary, isDark ? 0.14 : 0.08), borderColor: withAlpha(colors.border, isDark ? 0.5 : 1) }]}>
                          <Text style={[typography.small, { color: colors.textTertiary, fontSize: 10 }]}>{new Date(sub.submitted_at).toLocaleDateString()}</Text>
                        </View>
                      </View>
                      {sub.content ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.xs }]}>{sub.content}</Text> : null}
                      {sub.file_url ? (
                        <Text style={[typography.caption, { color: colors.info, marginTop: spacing.xs }]} numberOfLines={1}>{sub.file_url}</Text>
                      ) : null}
                      {sub.marks != null ? (
                        <View style={[styles.gradedBadge, { backgroundColor: withAlpha(colors.success, isDark ? 0.16 : 0.1), borderColor: withAlpha(colors.success, isDark ? 0.22 : 0.16) }]}>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                            <Ionicons name="checkmark-circle" size={14} color={colors.success} />
                            <Text style={[typography.captionMedium, { color: colors.success }]}>{sub.marks}/{assignment.max_marks}</Text>
                          </View>
                          {sub.feedback ? <Text style={[typography.caption, { color: colors.textSecondary }]}>{sub.feedback}</Text> : null}
                        </View>
                      ) : (
                        <View style={{ marginTop: spacing.sm, gap: spacing.sm }}>
                          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                            <TextInput
                              value={grading[sub.id]?.marks ?? ''}
                              onChangeText={(v) => setGrading((prev) => ({ ...prev, [sub.id]: { marks: v, feedback: prev[sub.id]?.feedback ?? '' } }))}
                              placeholder="Marks"
                              placeholderTextColor={colors.textTertiary}
                              keyboardType="numeric"
                              style={[styles.miniInput, { borderColor: withAlpha(colors.border, isDark ? 0.8 : 1), color: colors.text, backgroundColor: withAlpha(colors.surface, isDark ? 0.5 : 0.95), flex: 1 }]}
                            />
                            <TextInput
                              value={grading[sub.id]?.feedback ?? ''}
                              onChangeText={(v) => setGrading((prev) => ({ ...prev, [sub.id]: { marks: prev[sub.id]?.marks ?? '', feedback: v } }))}
                              placeholder="Feedback"
                              placeholderTextColor={colors.textTertiary}
                              style={[styles.miniInput, { borderColor: withAlpha(colors.border, isDark ? 0.8 : 1), color: colors.text, backgroundColor: withAlpha(colors.surface, isDark ? 0.5 : 0.95), flex: 2 }]}
                            />
                          </View>
                          <Button title="Grade" size="sm" onPress={() => handleGrade(sub.id)} />
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </GlassCard>
          </View>
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center', flex: 1 },
  mainCard: { padding: spacing.lg, gap: spacing.xs },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap' },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.md },
  metaColumn: { gap: spacing.sm, marginTop: spacing.xs },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  metaIconBox: { width: 28, height: 28, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  attachmentLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  fileBadge: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  textArea: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, minHeight: 96, textAlignVertical: 'top', marginTop: spacing.xs, ...typography.body },
  input: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, marginTop: spacing.xs, ...typography.body },
  submissionBanner: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, padding: spacing.md, borderRadius: radius.md, borderWidth: 1, marginTop: spacing.xs },
  bannerIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  submissionItem: { borderWidth: 1, borderRadius: radius.md, padding: spacing.md, gap: spacing.xs },
  subHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm },
  datePill: { paddingHorizontal: spacing.sm, paddingVertical: 2, borderRadius: radius.full, borderWidth: 1 },
  gradedBadge: { marginTop: spacing.sm, padding: spacing.sm, borderRadius: radius.md, gap: 4, borderWidth: 1 },
  miniInput: { borderWidth: 1, borderRadius: radius.md, padding: spacing.sm, ...typography.caption },
});
