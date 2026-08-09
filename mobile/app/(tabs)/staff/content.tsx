import { useEffect, useState, useCallback } from 'react';
import {
  FlatList,
  Text,
  View,
  Alert,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { staffApi } from '../../../lib/api';
import { supabase } from '../../../lib/supabase';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button, Input } from '../../../components/ui';
import { Badge } from '../../../components/Badge';
import { EmptyState } from '../../../components/EmptyState';
import { SectionHeader } from '../../../components/SectionHeader';
import { SegmentedControl } from '../../../components/SegmentedControl';
import { CardSkeleton } from '../../../components/SkeletonLoader';
import { useAppTheme } from '../../_layout';
import { spacing, typography } from '../../../components/theme';
import type { Note, QuestionPaper, Subject } from '../../../lib/types';

const EXAM_TYPES = ['University', 'Model', 'Internal'];

export default function ContentScreen() {
  return (
    <RequireRole roles={['faculty']}>
      <ContentBody />
    </RequireRole>
  );
}

function ContentBody() {
  const { colors } = useAppTheme();
  const [activeTab, setActiveTab] = useState('Notes');

  return (
    <Screen>
      <SegmentedControl
        options={['Notes', 'Papers']}
        selected={activeTab}
        onSelect={setActiveTab}
        style={{ marginBottom: spacing.lg }}
      />
      {activeTab === 'Notes' ? <NotesTab /> : <PapersTab />}
    </Screen>
  );
}

// ---- Notes Tab ----
function NotesTab() {
  const { colors } = useAppTheme();
  const [notes, setNotes] = useState<Note[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchNotes = useCallback(async () => {
    try {
      setLoading(true);
      const data = await staffApi.listMyNotes();
      setNotes(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSubjects = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('subjects').select('*');
      if (error) throw error;
      setSubjects(data || []);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    fetchNotes();
    fetchSubjects();
  }, [fetchNotes, fetchSubjects]);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    try {
      setSubmitting(true);
      await staffApi.createNote({
        title: title.trim(),
        description: description.trim() || undefined,
        category: category.trim() || undefined,
        subject_id: selectedSubjectId || undefined,
      });
      setTitle('');
      setDescription('');
      setCategory('');
      setSelectedSubjectId(null);
      setShowNew(false);
      fetchNotes();
    } catch {
      Alert.alert('Error', 'Failed to save note');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Note', 'Are you sure you want to delete this note?', [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await staffApi.deleteNote(id);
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
      <View style={styles.skeletonList}>
        {[1, 2, 3].map((i) => (
          <Card key={i} style={styles.skeletonCard}>
            <CardSkeleton />
          </Card>
        ))}
      </View>
    );
  }

  return (
    <FlatList
      data={notes}
      keyExtractor={(item) => item.id}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <>
          {/* New Note Toggle */}
          <TouchableOpacity
            style={[styles.newToggle, { backgroundColor: showNew ? colors.primaryLight + '20' : colors.surface, borderColor: colors.border }]}
            onPress={() => setShowNew(!showNew)}
            activeOpacity={0.7}
          >
            <Ionicons name={showNew ? 'remove-circle-outline' : 'add-circle-outline'} size={20} color={colors.primary} />
            <Text style={[typography.bodyMedium, { color: colors.primary, marginLeft: spacing.sm }]}>
              {showNew ? 'Cancel' : 'New Note'}
            </Text>
          </TouchableOpacity>

          {/* New Note Form */}
          {showNew && (
            <Card style={styles.formCard}>
              <Input
                label="Title"
                value={title}
                onChangeText={setTitle}
                placeholder="Note title"
              />
              <Input
                label="Description"
                value={description}
                onChangeText={setDescription}
                placeholder="Description (optional)"
                multiline
                numberOfLines={3}
                style={{ minHeight: 80, textAlignVertical: 'top' }}
              />
              <Input
                label="Category"
                value={category}
                onChangeText={setCategory}
                placeholder="e.g. Tutorial, Lab (optional)"
              />
              <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>
                Subject
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.lg }}>
                <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                  {subjects.map((s) => (
                    <TouchableOpacity
                      key={s.id}
                      style={[
                        styles.subjectChip,
                        {
                          backgroundColor: selectedSubjectId === s.id ? colors.primary : colors.surface,
                          borderColor: selectedSubjectId === s.id ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => setSelectedSubjectId(selectedSubjectId === s.id ? null : s.id)}
                    >
                      <Text
                        style={[
                          typography.captionMedium,
                          { color: selectedSubjectId === s.id ? colors.textInverse : colors.text },
                        ]}
                      >
                        {s.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
              <Button
                title="Save Note"
                onPress={handleSave}
                loading={submitting}
                disabled={!title.trim()}
              />
            </Card>
          )}

          <SectionHeader title={`My Notes (${notes.length})`} />
        </>
      }
      renderItem={({ item }) => (
        <Card style={styles.itemCard}>
          <View style={styles.itemHeader}>
            <Text style={[typography.bodyMedium, { color: colors.text, flex: 1 }]} numberOfLines={1}>
              {item.title}
            </Text>
            {item.category && <Badge label={item.category} color={colors.info} />}
          </View>
          {item.description ? (
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]} numberOfLines={2}>
              {item.description}
            </Text>
          ) : null}
          <View style={styles.itemFooter}>
            <Text style={[typography.caption, { color: colors.textTertiary }]}>
              {new Date(item.created_at).toLocaleDateString()}
            </Text>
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
          icon="document-text-outline"
          title="No notes yet"
          message="Create your first note to share with students."
        />
      }
    />
  );
}

// ---- Papers Tab ----
function PapersTab() {
  const { colors } = useAppTheme();
  const [papers, setPapers] = useState<QuestionPaper[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [year, setYear] = useState('');
  const [examType, setExamType] = useState('University');
  const [university, setUniversity] = useState('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchPapers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await staffApi.listMyPapers();
      setPapers(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSubjects = useCallback(async () => {
    try {
      const { data, error } = await supabase.from('subjects').select('*');
      if (error) throw error;
      setSubjects(data || []);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    fetchPapers();
    fetchSubjects();
  }, [fetchPapers, fetchSubjects]);

  const handleSave = async () => {
    const yearNum = parseInt(year, 10);
    if (!yearNum || yearNum < 1900 || yearNum > 2100) {
      Alert.alert('Error', 'Please enter a valid year');
      return;
    }
    try {
      setSubmitting(true);
      await staffApi.createPaper({
        year: yearNum,
        exam_type: examType,
        university: university.trim() || undefined,
        subject_id: selectedSubjectId || undefined,
      });
      setYear('');
      setExamType('University');
      setUniversity('');
      setSelectedSubjectId(null);
      setShowNew(false);
      fetchPapers();
    } catch {
      Alert.alert('Error', 'Failed to save paper');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Paper', 'Are you sure you want to delete this paper?', [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await staffApi.deletePaper(id);
            fetchPapers();
          } catch {
            Alert.alert('Error', 'Failed to delete paper');
          }
        },
      },
    ]);
  };

  const getExamTypeBadgeColor = (type: string) => {
    switch (type) {
      case 'University': return colors.primary;
      case 'Model': return colors.warning;
      case 'Internal': return colors.success;
      default: return colors.textSecondary;
    }
  };

  if (loading) {
    return (
      <View style={styles.skeletonList}>
        {[1, 2, 3].map((i) => (
          <Card key={i} style={styles.skeletonCard}>
            <CardSkeleton />
          </Card>
        ))}
      </View>
    );
  }

  return (
    <FlatList
      data={papers}
      keyExtractor={(item) => item.id}
      showsVerticalScrollIndicator={false}
      ListHeaderComponent={
        <>
          {/* New Paper Toggle */}
          <TouchableOpacity
            style={[styles.newToggle, { backgroundColor: showNew ? colors.primaryLight + '20' : colors.surface, borderColor: colors.border }]}
            onPress={() => setShowNew(!showNew)}
            activeOpacity={0.7}
          >
            <Ionicons name={showNew ? 'remove-circle-outline' : 'add-circle-outline'} size={20} color={colors.primary} />
            <Text style={[typography.bodyMedium, { color: colors.primary, marginLeft: spacing.sm }]}>
              {showNew ? 'Cancel' : 'New Paper'}
            </Text>
          </TouchableOpacity>

          {/* New Paper Form */}
          {showNew && (
            <Card style={styles.formCard}>
              <Input
                label="Year"
                value={year}
                onChangeText={setYear}
                placeholder="e.g. 2024"
                keyboardType="numeric"
                maxLength={4}
              />
              <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>
                Exam Type
              </Text>
              <SegmentedControl
                options={EXAM_TYPES}
                selected={examType}
                onSelect={setExamType}
                style={{ marginBottom: spacing.lg }}
              />
              <Input
                label="University"
                value={university}
                onChangeText={setUniversity}
                placeholder="University name (optional)"
              />
              <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>
                Subject
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.lg }}>
                <View style={{ flexDirection: 'row', gap: spacing.sm }}>
                  {subjects.map((s) => (
                    <TouchableOpacity
                      key={s.id}
                      style={[
                        styles.subjectChip,
                        {
                          backgroundColor: selectedSubjectId === s.id ? colors.primary : colors.surface,
                          borderColor: selectedSubjectId === s.id ? colors.primary : colors.border,
                        },
                      ]}
                      onPress={() => setSelectedSubjectId(selectedSubjectId === s.id ? null : s.id)}
                    >
                      <Text
                        style={[
                          typography.captionMedium,
                          { color: selectedSubjectId === s.id ? colors.textInverse : colors.text },
                        ]}
                      >
                        {s.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>
              <Button
                title="Save Paper"
                onPress={handleSave}
                loading={submitting}
                disabled={!year.trim()}
              />
            </Card>
          )}

          <SectionHeader title={`My Papers (${papers.length})`} />
        </>
      }
      renderItem={({ item }) => (
        <Card style={styles.itemCard}>
          <View style={styles.itemHeader}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>
              Year {item.year}
            </Text>
            <Badge label={item.exam_type} color={getExamTypeBadgeColor(item.exam_type)} />
          </View>
          {item.university ? (
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]} numberOfLines={1}>
              {item.university}
            </Text>
          ) : null}
          <View style={styles.itemFooter}>
            <Text style={[typography.caption, { color: colors.textTertiary }]}>
              {new Date(item.created_at).toLocaleDateString()}
            </Text>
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
          icon="school-outline"
          title="No papers yet"
          message="Upload your first question paper."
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
  listContent: {
    gap: spacing.md,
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
  subjectChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: 20,
    borderWidth: 1,
  },
  itemCard: {
    gap: spacing.sm,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  itemFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
});
