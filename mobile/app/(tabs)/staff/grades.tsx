import { View, FlatList, Text, TouchableOpacity, Alert, ScrollView } from 'react-native';
import { useState, useEffect, useCallback } from 'react';
import { Screen } from '../../../components/ui';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { Badge } from '../../../components/Badge';
import { useAppTheme } from '../../_layout';
import { typography, spacing, radius } from '../../../components/theme';
import { useIATMarks } from '../../../hooks/grades';
import { gradesApi } from '../../../lib/api';
import { supabase } from '../../../lib/supabase';
import type { Subject } from '../../../lib/types';

// ---- Constants ----
const IAT_OPTIONS = [
  { label: 'IAT 1', value: 1 },
  { label: 'IAT 2', value: 2 },
  { label: 'IAT 3', value: 3 },
];

const SEMESTER_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8];

// ---- Main Component ----
export default function GradePublishScreen() {
  const { colors } = useAppTheme();

  // Data state
  const [subjects, setSubjects] = useState<Subject[]>([]);

  // Selection state
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedIAT, setSelectedIAT] = useState<number | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<number | null>(null);

  // Loading state
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [publishing, setPublishing] = useState(false);

  // Existing marks for selected subject/IAT
  const { marks, loading: loadingMarks } = useIATMarks(selectedSubject, selectedIAT);

  // ---- Load subjects on mount ----
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoadingSubjects(true);
        const { data, error } = await supabase
          .from('subjects')
          .select('*')
          .order('name');
        if (error) throw error;
        if (!cancelled) setSubjects((data as Subject[]) || []);
      } catch (e: any) {
        console.error('Failed to load subjects:', e);
      } finally {
        if (!cancelled) setLoadingSubjects(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // ---- Publish handler ----
  const handlePublish = useCallback(() => {
    if (!selectedSubject || !selectedSemester) {
      Alert.alert('Missing Selection', 'Please select a subject and semester before publishing.');
      return;
    }

    const subjectName = subjects.find((s) => s.id === selectedSubject)?.name || selectedSubject;
    const iatLabel = selectedIAT ? `IAT ${selectedIAT}` : 'all IATs';

    Alert.alert(
      'Confirm Publish',
      `Publish grades for "${subjectName}" (${iatLabel})?\n\nThis will calculate and publish semester grades for all students with marks recorded.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Publish',
          style: 'destructive',
          onPress: async () => {
            try {
              setPublishing(true);
              await gradesApi.publishGrades(selectedSubject, selectedSemester);
              Alert.alert(
                'Success',
                `Grades published for "${subjectName}". Students can now view their grades.`,
              );
            } catch (e: any) {
              Alert.alert('Publish Failed', e.message || 'Failed to publish grades. Please try again.');
            } finally {
              setPublishing(false);
            }
          },
        },
      ],
    );
  }, [selectedSubject, selectedSemester, selectedIAT, subjects]);

  // ---- Computed ----
  const canPublish = selectedSubject !== null && selectedSemester !== null && !publishing;
  const selectedSubjectName = subjects.find((s) => s.id === selectedSubject)?.name;

  // ---- Loading skeleton ----
  if (loadingSubjects) {
    return (
      <Screen>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.xl }]}>
            Grade Publishing
          </Text>
          <View style={{ gap: spacing.md }}>
            {[1, 2, 3].map((i) => (
              <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                <SkeletonLoader width={140} height={18} />
                <SkeletonLoader width={80} height={36} borderRadius={radius.md} />
              </View>
            ))}
          </View>
        </ScrollView>
      </Screen>
    );
  }

  // ---- Empty state ----
  if (subjects.length === 0) {
    return (
      <Screen>
        <EmptyState
          icon="school-outline"
          title="No Subjects Found"
          message="No subjects are available for grade publishing."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.xl }]}>
          Grade Publishing
        </Text>

        {/* Subject Selector */}
        <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>
          Subject
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: spacing.lg }}
          contentContainerStyle={{ gap: spacing.sm }}
        >
          {subjects.map((subject) => {
            const isSelected = selectedSubject === subject.id;
            return (
              <TouchableOpacity
                key={subject.id}
                onPress={() => setSelectedSubject(subject.id)}
                style={{
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.full,
                  backgroundColor: isSelected ? colors.primary : colors.surface,
                  borderWidth: 1,
                  borderColor: isSelected ? colors.primary : colors.border,
                }}
              >
                <Text
                  style={[
                    typography.captionMedium,
                    { color: isSelected ? colors.textInverse : colors.text },
                  ]}
                >
                  {subject.code ? `${subject.code} - ${subject.name}` : subject.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* IAT Number Selector */}
        <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>
          IAT Number
        </Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg }}>
          {IAT_OPTIONS.map((option) => {
            const isSelected = selectedIAT === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                onPress={() => setSelectedIAT(option.value)}
                style={{
                  flex: 1,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.md,
                  backgroundColor: isSelected ? colors.primary : colors.surface,
                  borderWidth: 1,
                  borderColor: isSelected ? colors.primary : colors.border,
                  alignItems: 'center',
                }}
              >
                <Text
                  style={[
                    typography.captionMedium,
                    { color: isSelected ? colors.textInverse : colors.text },
                  ]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Semester Selector */}
        <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>
          Semester (for publishing)
        </Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginBottom: spacing.xl }}
          contentContainerStyle={{ gap: spacing.sm }}
        >
          {SEMESTER_OPTIONS.map((sem) => {
            const isSelected = selectedSemester === sem;
            return (
              <TouchableOpacity
                key={sem}
                onPress={() => setSelectedSemester(sem)}
                style={{
                  paddingHorizontal: spacing.md,
                  paddingVertical: spacing.sm,
                  borderRadius: radius.md,
                  backgroundColor: isSelected ? colors.primary : colors.surface,
                  borderWidth: 1,
                  borderColor: isSelected ? colors.primary : colors.border,
                  alignItems: 'center',
                  minWidth: 44,
                }}
              >
                <Text
                  style={[
                    typography.captionMedium,
                    { color: isSelected ? colors.textInverse : colors.text },
                  ]}
                >
                  {sem}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Marks Summary */}
        {selectedSubject && selectedIAT ? (
          loadingMarks ? (
            <View style={{ gap: spacing.md }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                  <SkeletonLoader width={120} height={16} />
                  <SkeletonLoader width={60} height={16} />
                </View>
              ))}
            </View>
          ) : marks.length === 0 ? (
            <EmptyState
              icon="document-text-outline"
              title="No Marks Found"
              message={`No marks recorded for ${selectedSubjectName || 'this subject'} IAT ${selectedIAT}.`}
            />
          ) : (
            <>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: spacing.md,
                }}
              >
                <Text style={[typography.bodyMedium, { color: colors.textSecondary }]}>
                  Marks Summary
                </Text>
                <Badge label={`${marks.length} students`} color={colors.info} />
              </View>

              {/* Column Header */}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingBottom: spacing.sm,
                  borderBottomWidth: 1,
                  borderBottomColor: colors.border,
                  marginBottom: spacing.sm,
                }}
              >
                <Text
                  style={[
                    typography.captionMedium,
                    { color: colors.textSecondary, flex: 1 },
                  ]}
                >
                  Student
                </Text>
                <Text
                  style={[
                    typography.captionMedium,
                    { color: colors.textSecondary, width: 70, textAlign: 'center' },
                  ]}
                >
                  Marks
                </Text>
                <Text
                  style={[
                    typography.captionMedium,
                    { color: colors.textSecondary, width: 70, textAlign: 'center' },
                  ]}
                >
                  Max
                </Text>
              </View>

              <FlatList
                data={marks}
                keyExtractor={(item) => item.id}
                scrollEnabled={false}
                renderItem={({ item, index }) => {
                  const studentName = item.profiles?.full_name || 'Unknown';
                  const marksObtained = item.marks_obtained ?? 0;

                  return (
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        paddingVertical: spacing.sm,
                        borderBottomWidth: 1,
                        borderBottomColor: colors.borderLight,
                        backgroundColor: index % 2 === 0 ? 'transparent' : colors.borderLight + '30',
                      }}
                    >
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[typography.body, { color: colors.text }]}
                          numberOfLines={1}
                        >
                          {studentName}
                        </Text>
                      </View>
                      <Text
                        style={[
                          typography.body,
                          { color: colors.text, width: 70, textAlign: 'center' },
                        ]}
                      >
                        {marksObtained}
                      </Text>
                      <Text
                        style={[
                          typography.body,
                          { color: colors.textSecondary, width: 70, textAlign: 'center' },
                        ]}
                      >
                        {item.max_marks}
                      </Text>
                    </View>
                  );
                }}
              />
            </>
          )
        ) : (
          <EmptyState
            icon="eye-outline"
            title="Select Subject & IAT"
            message="Choose a subject and IAT number above to view marks."
          />
        )}

        {/* Publish Button */}
        {selectedSubject && selectedSemester && (
          <TouchableOpacity
            onPress={handlePublish}
            disabled={!canPublish}
            style={{
              marginTop: spacing.xxl,
              marginBottom: spacing.huge,
              paddingVertical: spacing.md + 2,
              borderRadius: radius.md,
              backgroundColor: canPublish ? colors.success : colors.textTertiary,
              alignItems: 'center',
              opacity: publishing ? 0.7 : 1,
            }}
          >
            <Text
              style={[
                typography.bodyMedium,
                { color: colors.textInverse },
              ]}
            >
              {publishing ? 'Publishing...' : `Publish Grades for Semester ${selectedSemester}`}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </Screen>
  );
}
