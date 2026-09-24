import { useEffect, useState, useCallback } from 'react';
import { FlatList, Text, View, Alert, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { assignmentsApi, type AssignmentWithMeta, type SubmissionWithMeta } from '../../lib/api/assignments';
import { useSubjects } from '../../hooks/subjects';
import { useAuthStore } from '../../stores/authStore';
import { RequireRole } from '../../components/RequireRole';
import { Screen, Card, Button, Input } from '../../components/ui';
import { Badge } from '../../components/Badge';
import { EmptyState } from '../../components/EmptyState';
import { SectionHeader } from '../../components/SectionHeader';
import { CardSkeleton } from '../../components/SkeletonLoader';
import { useAppTheme } from '../../components/theme';
import { spacing, typography, withAlpha } from '../../components/theme';

export default function FacultyAssignmentsManage() {
  return (
    <RequireRole roles={['faculty']}>
      <AssignmentsContent />
    </RequireRole>
  );
}

function AssignmentsContent() {
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const { subjects } = useSubjects();
  const [assignments, setAssignments] = useState<AssignmentWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [dueDate, setDueDate] = useState('');
  const [maxMarks, setMaxMarks] = useState('100');
  const [attachment, setAttachment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [submissionsMap, setSubmissionsMap] = useState<Record<string, SubmissionWithMeta[]>>({});
  const [subsLoading, setSubsLoading] = useState<string | null>(null);

  const fetchAssignments = useCallback(async () => {
    try {
      setLoading(true);
      const data = await assignmentsApi.listAssignments();
      const uid = profile?.id;
      const filtered = uid ? data.filter((a) => a.created_by === uid) : data;
      setAssignments(filtered);
    } catch {
      setAssignments([]);
    } finally {
      setLoading(false);
    }
  }, [profile?.id]);

  useEffect(() => {
    fetchAssignments();
  }, [fetchAssignments]);

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    const marks = parseInt(maxMarks, 10);
    if (!marks || marks <= 0) {
      Alert.alert('Error', 'Max marks must be a positive number');
      return;
    }
    let due: string | null = null;
    if (dueDate.trim()) {
      const parsed = new Date(dueDate.trim());
      if (isNaN(parsed.getTime())) {
        Alert.alert('Error', 'Due date must be YYYY-MM-DD');
        return;
      }
      due = parsed.toISOString();
    }
    try {
      setSubmitting(true);
      await assignmentsApi.createAssignment({
        title: title.trim(),
        description: description.trim() || undefined,
        subject_id: subjectId,
        due_date: due,
        max_marks: marks,
        attachment_url: attachment.trim() || undefined,
      });
      setTitle('');
      setDescription('');
      setSubjectId(null);
      setDueDate('');
      setMaxMarks('100');
      setAttachment('');
      setShowNew(false);
      fetchAssignments();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to create assignment');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Assignment', 'Delete this assignment?', [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await assignmentsApi.deleteAssignment(id);
            fetchAssignments();
          } catch {
            Alert.alert('Error', 'Failed to delete');
          }
        },
      },
    ]);
  };

  const toggleSubmissions = async (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);
    if (submissionsMap[id]) return;
    try {
      setSubsLoading(id);
      const subs = await assignmentsApi.listSubmissions(id);
      setSubmissionsMap((prev) => ({ ...prev, [id]: subs }));
    } catch {
      setSubmissionsMap((prev) => ({ ...prev, [id]: [] }));
    } finally {
      setSubsLoading(null);
    }
  };

  if (loading) {
    return (
      <Screen>
        <SectionHeader title="My Assignments" />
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
        data={assignments}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <TouchableOpacity
              style={[styles.newToggle, { backgroundColor: showNew ? withAlpha(colors.primaryLight, 0.2) : colors.surface, borderColor: colors.border }]}
              onPress={() => setShowNew(!showNew)}
              activeOpacity={0.7}
            >
              <Ionicons name={showNew ? 'remove-circle-outline' : 'add-circle-outline'} size={20} color={colors.primary} />
              <Text style={[typography.bodyMedium, { color: colors.primary, marginLeft: spacing.sm }]}>
                {showNew ? 'Cancel' : 'New Assignment'}
              </Text>
            </TouchableOpacity>
            {showNew && (
              <Card style={styles.formCard}>
                <Input label="Title" value={title} onChangeText={setTitle} placeholder="Assignment title" />
                <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>Subject</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.lg }}>
                  <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                    {subjects.map((s) => (
                      <TouchableOpacity
                        key={s.id}
                        style={[styles.subjectChip, { backgroundColor: subjectId === s.id ? colors.primary : colors.surface, borderColor: subjectId === s.id ? colors.primary : colors.border }]}
                        onPress={() => setSubjectId(subjectId === s.id ? null : s.id)}
                      >
                        <Text style={[typography.captionMedium, { color: subjectId === s.id ? colors.textInverse : colors.text }]}>{s.name}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </ScrollView>
                <Input label="Due Date (YYYY-MM-DD)" value={dueDate} onChangeText={setDueDate} placeholder="2026-09-15" />
                <Input label="Max Marks" value={maxMarks} onChangeText={setMaxMarks} placeholder="100" keyboardType="numeric" />
                <Input label="Description" value={description} onChangeText={setDescription} placeholder="Details (optional)" multiline numberOfLines={3} style={{ minHeight: 80, textAlignVertical: 'top' }} />
                <Input label="Attachment URL" value={attachment} onChangeText={setAttachment} placeholder="https://... (optional)" autoCapitalize="none" />
                <Button title="Create Assignment" onPress={handleCreate} loading={submitting} disabled={!title.trim()} style={{ marginTop: spacing.sm }} />
              </Card>
            )}
            <SectionHeader title={`My Assignments (${assignments.length})`} />
          </>
        }
        renderItem={({ item }) => {
          const isExpanded = expandedId === item.id;
          const subs = submissionsMap[item.id] ?? [];
          const isOverdue = item.due_date ? new Date(item.due_date).getTime() < Date.now() : false;
          return (
            <Card style={[styles.itemCard, isOverdue ? { borderLeftWidth: 3, borderLeftColor: colors.error } : {}]}>
              <View style={styles.itemHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs }}>
                    {item.subjects ? <Badge label={item.subjects.name} color={colors.info} /> : null}
                    <Text style={[typography.caption, { color: colors.textTertiary }]}>{item.max_marks} marks</Text>
                    {item.due_date ? <Text style={[typography.caption, { color: isOverdue ? colors.error : colors.warning }]}>{new Date(item.due_date).toLocaleDateString()}</Text> : <Text style={[typography.caption, { color: colors.textTertiary }]}>No due date</Text>}
                  </View>
                </View>
                <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
                  <Ionicons name="trash-outline" size={18} color={colors.error} />
                </TouchableOpacity>
              </View>
              {item.description ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]} numberOfLines={2}>{item.description}</Text> : null}
              {item.attachment_url ? (
                <View style={[styles.attachRow, { backgroundColor: colors.surfaceElevated, borderColor: colors.borderLight }]}>
                  <Ionicons name="attach-outline" size={14} color={colors.success} />
                  <Text style={[typography.caption, { color: colors.success, flex: 1 }]} numberOfLines={1}>{item.attachment_url}</Text>
                </View>
              ) : null}
              <View style={styles.actionsRow}>
                <Button title={isExpanded ? 'Hide Submissions' : `Submissions${subs.length ? ` (${subs.length})` : ''}`} variant="secondary" size="sm" icon={isExpanded ? 'chevron-up' : 'chevron-down'} onPress={() => toggleSubmissions(item.id)} />
                <Text style={[typography.caption, { color: colors.textTertiary }]}>{new Date(item.created_at).toLocaleDateString()}</Text>
              </View>
              {isExpanded && (
                <View style={[styles.subsBox, { borderColor: colors.border, backgroundColor: colors.background }]}>
                  {subsLoading === item.id ? (
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>Loading submissions...</Text>
                  ) : subs.length === 0 ? (
                    <Text style={[typography.caption, { color: colors.textTertiary }]}>No submissions yet.</Text>
                  ) : (
                    <View style={{ gap: spacing.sm }}>
                      {subs.map((s) => (
                        <View key={s.id} style={[styles.subRow, { borderColor: colors.borderLight, backgroundColor: colors.surface }]}>
                          <View style={{ flex: 1 }}>
                            <Text style={[typography.captionMedium, { color: colors.text }]} numberOfLines={1}>{s.profiles?.full_name || s.profiles?.username || s.student_id.slice(0, 8)}</Text>
                            <Text style={[typography.caption, { color: colors.textTertiary }]}>{new Date(s.submitted_at).toLocaleString()}</Text>
                            {s.content ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]} numberOfLines={2}>{s.content}</Text> : null}
                          </View>
                          <View style={{ alignItems: 'flex-end', gap: 4 }}>
                            {s.marks != null ? <Badge label={`${s.marks} marks`} color={colors.success} /> : <Badge label="Pending" color={colors.warning} />}
                            {s.file_url ? <Ionicons name="document-attach-outline" size={16} color={colors.info} /> : null}
                          </View>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}
            </Card>
          );
        }}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<EmptyState icon="clipboard-outline" title="No assignments yet" message="Create your first assignment for students." />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  skeletonList: { gap: spacing.md },
  skeletonCard: { marginBottom: 0 },
  listContent: { gap: spacing.md, paddingBottom: spacing.xxl },
  newToggle: { flexDirection: 'row', alignItems: 'center', padding: spacing.lg, borderRadius: 12, borderWidth: 1, marginBottom: spacing.md },
  formCard: { marginBottom: spacing.md },
  subjectChip: { paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2, borderRadius: 20, borderWidth: 1 },
  itemCard: { gap: spacing.sm },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: spacing.md },
  deleteBtn: { padding: spacing.sm },
  attachRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, borderWidth: 1, borderRadius: 8, padding: spacing.sm, marginTop: spacing.xs },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
  subsBox: { borderWidth: 1, borderRadius: 12, padding: spacing.md, marginTop: spacing.md },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderRadius: 10, padding: spacing.md },
});
