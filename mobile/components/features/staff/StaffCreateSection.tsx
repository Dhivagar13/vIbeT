import { useState } from 'react';
import {
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  View,
  Text,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { itemsApi } from '../../../lib/api';
import { useSubjects } from '../../../hooks/subjects';
import { useAuthStore } from '../../../stores/authStore';
import { useAppTheme } from '../../theme';
import { Input, Button, Card } from '../../ui';
import { SectionHeader } from '../../SectionHeader';
import { SegmentedControl } from '../../SegmentedControl';
import { Chip } from '../../Chip';
import { spacing, typography, withAlpha, radius } from '../../theme';
import { styles } from './styles';

const ITEM_TYPES = [
  { value: 'note', label: 'Note', icon: 'document-text-outline' as const },
  { value: 'question_paper', label: 'Question Paper', icon: 'newspaper-outline' as const },
  { value: 'announcement', label: 'Announcement', icon: 'megaphone-outline' as const },
] as const;

interface StaffCreateSectionProps {
  onSuccessNavigate?: () => void;
}

export function StaffCreateSection({ onSuccessNavigate }: StaffCreateSectionProps) {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { subjects } = useSubjects();
  const role = useAuthStore((s) => s.profile?.role);
  const isFacultyOrAdmin = role === 'faculty' || role === 'admin';

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<string>('note');
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Required', 'Please enter a title for this item.');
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
      Alert.alert('Success', 'Item published successfully!');
      if (onSuccessNavigate) {
        onSuccessNavigate();
      } else {
        router.push('/(tabs)');
      }
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to publish item');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <View style={{ marginBottom: spacing.md }}>
          <Text style={[typography.subtitle, { color: colors.text, fontWeight: '700' }]}>
            Create New Item
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
            Publish notes, past exam papers, or official announcements
          </Text>
        </View>

        <Card glass style={{ marginTop: spacing.xs }}>
          <Input
            label="Title"
            value={title}
            onChangeText={setTitle}
            placeholder="e.g., Unit 4 Computer Networks Notes"
            leftIcon="document-text-outline"
          />

          <Input
            label="Description"
            value={description}
            onChangeText={setDescription}
            placeholder="Brief summary or lecture context (optional)"
            leftIcon="information-circle-outline"
            multiline
            numberOfLines={4}
            style={{ textAlignVertical: 'top' }}
          />

          <Text style={[typography.captionMedium, { color: colors.textSecondary, marginBottom: spacing.xs }]}>
            Content Category
          </Text>
          <SegmentedControl
            options={ITEM_TYPES}
            selected={type}
            onSelect={setType}
            style={{ marginBottom: spacing.lg }}
          />

          {subjects.length > 0 && (
            <>
              <SectionHeader title="Associated Subject" style={{ marginBottom: spacing.sm }} />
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
            title="Publish Item"
            size="lg"
            fullWidth
            neumorphic
            onPress={handleSubmit}
            loading={loading}
            icon="checkmark-circle-outline"
            style={{ marginTop: spacing.md }}
          />
        </Card>

        {/* Specialized Academic Course Tools for Faculty */}
        {isFacultyOrAdmin && (
          <View style={{ marginTop: spacing.xxl }}>
            <View style={{ marginBottom: spacing.md }}>
              <Text style={[typography.subtitle, { color: colors.text, fontWeight: '700' }]}>
                Course Management Shortcuts
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                Quick access to create quizzes and coursework
              </Text>
            </View>
            <View style={styles.shortcutRow}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push('/staff/assignments')}
                style={[
                  styles.shortcutCard,
                  {
                    backgroundColor: isDark ? colors.glassDark : colors.glassLight,
                    borderWidth: 1,
                    borderColor: withAlpha(colors.primary, 0.25),
                  },
                ]}
              >
                <View
                  style={[
                    styles.statIconWrap,
                    { backgroundColor: withAlpha(colors.primary, 0.12) },
                  ]}
                >
                  <Ionicons name="clipboard-outline" size={20} color={colors.primary} />
                </View>
                <Text style={[typography.captionMedium, { color: colors.text, fontWeight: '700' }]}>
                  New Assignment
                </Text>
                <Text style={[typography.small, { color: colors.textSecondary, textAlign: 'center' }]}>
                  Create course submission
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => router.push('/(tabs)/staff/quizzes')}
                style={[
                  styles.shortcutCard,
                  {
                    backgroundColor: isDark ? colors.glassDark : colors.glassLight,
                    borderWidth: 1,
                    borderColor: withAlpha(colors.secondary, 0.25),
                  },
                ]}
              >
                <View
                  style={[
                    styles.statIconWrap,
                    { backgroundColor: withAlpha(colors.secondary, 0.12) },
                  ]}
                >
                  <Ionicons name="help-circle-outline" size={20} color={colors.secondary} />
                </View>
                <Text style={[typography.captionMedium, { color: colors.text, fontWeight: '700' }]}>
                  New Quiz
                </Text>
                <Text style={[typography.small, { color: colors.textSecondary, textAlign: 'center' }]}>
                  Draft interactive quiz
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
