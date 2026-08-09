import { useState, useEffect } from 'react';
import { Alert, ScrollView, KeyboardAvoidingView, Platform, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { itemsApi } from '../../lib/api';
import { supabase } from '../../lib/supabase';
import { useAppTheme } from '../../app/_layout';
import { Screen, Input, Button, Card } from '../../components/ui';
import { SectionHeader } from '../../components/SectionHeader';
import { SegmentedControl } from '../../components/SegmentedControl';
import { Chip } from '../../components/Chip';
import { spacing } from '../../components/theme';

const ITEM_TYPES = ['note', 'question_paper', 'announcement'] as const;

interface Subject {
  id: string;
  name: string;
}

export default function CreateScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<string>('note');
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await supabase
          .from('subjects')
          .select('id, name')
          .order('name');
        if (data) setSubjects(data);
      } catch {
        // Subjects table may not exist yet; fall back to empty list
      }
    })();
  }, []);

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    setLoading(true);
    try {
      await itemsApi.create({
        title: title.trim(),
        description: description.trim() || undefined,
        type,
        subject_id: subjectId ?? undefined,
      });
      setTitle('');
      setDescription('');
      setType('note');
      setSubjectId(null);
      Alert.alert('Success', 'Item created!');
      router.push('/');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to create');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Screen>
          <SectionHeader title="Create New" />

          <Card glass>
            <Input
              label="Title"
              value={title}
              onChangeText={setTitle}
              placeholder="Enter title"
              leftIcon="document-text-outline"
            />

            <Input
              label="Description"
              value={description}
              onChangeText={setDescription}
              placeholder="Enter description (optional)"
              leftIcon="information-circle-outline"
              multiline
              numberOfLines={4}
              style={{ textAlignVertical: 'top' }}
            />

            <SegmentedControl
              options={[...ITEM_TYPES]}
              selected={type}
              onSelect={setType}
              style={{ marginBottom: spacing.lg }}
            />

            {subjects.length > 0 && (
              <>
                <SectionHeader title="Subject" style={{ marginBottom: spacing.sm }} />
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipScroll}
                >
                  {subjects.map((s) => (
                    <Chip
                      key={s.id}
                      label={s.name}
                      selected={subjectId === s.id}
                      onPress={() => setSubjectId(subjectId === s.id ? null : s.id)}
                    />
                  ))}
                </ScrollView>
              </>
            )}

            <Button
              title="Create Item" neumorphic
              onPress={handleSubmit}
              loading={loading}
              icon="add-circle"
              style={{ marginTop: spacing.lg }}
            />
          </Card>
        </Screen>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  chipScroll: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
});
