import { useEffect, useState, useCallback } from 'react';
import { FlatList, Text, View, Alert, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { notesApi, type NoteWithMeta } from '../../lib/api/academic';
import { useSubjects } from '../../hooks/subjects';
import { RequireRole } from '../../components/RequireRole';
import { Screen, Card, Button, Input } from '../../components/ui';
import { Badge } from '../../components/Badge';
import { EmptyState } from '../../components/EmptyState';
import { SectionHeader } from '../../components/SectionHeader';
import { CardSkeleton } from '../../components/SkeletonLoader';
import { useAppTheme } from '../../components/theme';
import { spacing, typography, withAlpha } from '../../components/theme';

export default function FacultyNotesManage() {
  return (
    <RequireRole roles={['faculty']}>
      <NotesContent />
    </RequireRole>
  );
}

function NotesContent() {
  const { colors } = useAppTheme();
  const { subjects } = useSubjects();
  const [notes, setNotes] = useState<NoteWithMeta[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [fileUrl, setFileUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      const data = await notesApi.listMyNotes();
      setNotes(data);
    } catch {
      setNotes([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setCategory('');
    setSubjectId(null);
    setFileUrl('');
    setEditingId(null);
    setShowForm(false);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    try {
      setSubmitting(true);
      if (editingId) {
        await notesApi.updateNote(editingId, {
          title: title.trim(),
          description: description.trim() || null,
          category: category.trim() || null,
          subject_id: subjectId,
          file_url: fileUrl.trim() || null,
        });
      } else {
        await notesApi.createNote({
          title: title.trim(),
          description: description.trim() || undefined,
          category: category.trim() || undefined,
          subject_id: subjectId,
          file_url: fileUrl.trim() || undefined,
        });
      }
      resetForm();
      fetchNotes();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to save note');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (note: NoteWithMeta) => {
    setEditingId(note.id);
    setTitle(note.title);
    setDescription(note.description ?? '');
    setCategory(note.category ?? '');
    setSubjectId(note.subject_id);
    setFileUrl(note.file_url ?? '');
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Note', 'Delete this note?', [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await notesApi.deleteNote(id);
            fetchNotes();
          } catch {
            Alert.alert('Error', 'Failed to delete note');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <Screen>
        <SectionHeader title="My Notes" />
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
        data={notes}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <TouchableOpacity
              style={[styles.newToggle, { backgroundColor: showForm ? withAlpha(colors.primaryLight, 0.2) : colors.surface, borderColor: colors.border }]}
              onPress={() => (showForm ? resetForm() : setShowForm(true))}
              activeOpacity={0.7}
            >
              <Ionicons name={showForm ? 'remove-circle-outline' : 'add-circle-outline'} size={20} color={colors.primary} />
              <Text style={[typography.bodyMedium, { color: colors.primary, marginLeft: spacing.sm }]}>{showForm ? (editingId ? 'Cancel Edit' : 'Cancel') : 'New Note'}</Text>
            </TouchableOpacity>
            {showForm && (
              <Card style={styles.formCard}>
                <Input label="Title" value={title} onChangeText={setTitle} placeholder="Note title" />
                <Input label="Description" value={description} onChangeText={setDescription} placeholder="Description (optional)" multiline numberOfLines={3} style={{ minHeight: 80, textAlignVertical: 'top' }} />
                <Input label="Category" value={category} onChangeText={setCategory} placeholder="e.g. Lecture, Lab (optional)" />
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
                <Input label="File URL" value={fileUrl} onChangeText={setFileUrl} placeholder="https://... (optional)" autoCapitalize="none" />
                <Button title={editingId ? 'Update Note' : 'Create Note'} onPress={handleSave} loading={submitting} disabled={!title.trim()} style={{ marginTop: spacing.sm }} />
              </Card>
            )}
            <SectionHeader title={`My Notes (${notes.length})`} />
          </>
        }
        renderItem={({ item }) => (
          <Card style={styles.itemCard}>
            <View style={styles.itemHeader}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs }}>
                  {item.category ? <Badge label={item.category} color={colors.info} /> : null}
                  {item.subjects ? <Badge label={item.subjects.name} color={colors.success} /> : null}
                </View>
              </View>
              <View style={styles.itemActions}>
                <TouchableOpacity onPress={() => handleEdit(item)} style={styles.iconBtn}>
                  <Ionicons name="create-outline" size={18} color={colors.primary} />
                </TouchableOpacity>
                <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.iconBtn}>
                  <Ionicons name="trash-outline" size={18} color={colors.error} />
                </TouchableOpacity>
              </View>
            </View>
            {item.description ? <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]} numberOfLines={2}>{item.description}</Text> : null}
            {item.file_url ? (
              <View style={[styles.fileRow, { borderColor: colors.borderLight, backgroundColor: colors.background }]}>
                <Ionicons name="link-outline" size={14} color={colors.info} />
                <Text style={[typography.caption, { color: colors.info, flex: 1 }]} numberOfLines={1}>{item.file_url}</Text>
              </View>
            ) : null}
            <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.xs }]}>{new Date(item.created_at).toLocaleDateString()}</Text>
          </Card>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={<EmptyState icon="document-text-outline" title="No notes yet" message="Create your first note to share with students." />}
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
  itemActions: { flexDirection: 'row', gap: spacing.sm },
  iconBtn: { padding: spacing.xs },
  fileRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, borderWidth: 1, borderRadius: 8, padding: spacing.sm, marginTop: spacing.sm },
});
