import { View, FlatList, Text, TextInput, TouchableOpacity, Alert, ScrollView } from 'react-native';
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
import type { Profile, Subject } from '../../../lib/types';

// ---- Types ----
interface StudentMark {
  student_id: string;
  student_name: string;
  roll_number: string | null;
  marks_obtained: string;
  existing_mark_id: string | null;
}

// ---- Constants ----
const IAT_OPTIONS = [
  { label: 'IAT 1', value: 1 },
  { label: 'IAT 2', value: 2 },
  { label: 'IAT 3', value: 3 },
];

const DEFAULT_MAX_MARKS = 100;

// ---- Main Component ----
export default function MarksEntryScreen() {
  const { colors } = useAppTheme();

  // Data state
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Profile[]>([]);
  const [studentMarks, setStudentMarks] = useState<StudentMark[]>([]);

  // Selection state
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [selectedIAT, setSelectedIAT] = useState<number | null>(null);
  const [maxMarks, setMaxMarks] = useState(String(DEFAULT_MAX_MARKS));

  // Loading state
  const [loadingSubjects, setLoadingSubjects] = useState(true);
  const [loadingStudents, setLoadingStudents] = useState(true);
  const [saving, setSaving] = useState(false);

  // Existing marks for pre-fill
  const { marks: existingMarks, loading: loadingMarks } = useIATMarks(
    selectedSubject,
    selectedIAT,
  );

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

  // ---- Load students on mount ----
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoadingStudents(true);
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .eq('role', 'student')
          .order('full_name');
        if (error) throw error;
        if (!cancelled) setStudents((data as Profile[]) || []);
      } catch (e: any) {
        console.error('Failed to load students:', e);
      } finally {
        if (!cancelled) setLoadingStudents(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // ---- Pre-fill marks when existing marks load ----
  useEffect(() => {
    if (loadingMarks) return;

    setStudentMarks((prev) => {
      const marksMap = new Map<string, { marks_obtained: number; id: string }>();
      for (const mark of existingMarks) {
        marksMap.set(mark.student_id, {
          marks_obtained: mark.marks_obtained ?? 0,
          id: mark.id,
        });
      }

      // Only rebuild if students are loaded
      if (students.length === 0) return prev;

      return students.map((student) => {
        const existing = marksMap.get(student.id);
        const prevEntry = prev.find((p) => p.student_id === student.id);
        return {
          student_id: student.id,
          student_name: student.full_name || student.username || 'Unknown',
          roll_number: student.roll_number || null,
          marks_obtained: existing
            ? String(existing.marks_obtained)
            : prevEntry?.marks_obtained || '',
          existing_mark_id: existing?.id || null,
        };
      });
    });
  }, [existingMarks, loadingMarks, students]);

  // ---- Initialize student marks when students load ----
  useEffect(() => {
    if (students.length === 0 || studentMarks.length > 0) return;
    setStudentMarks(
      students.map((student) => ({
        student_id: student.id,
        student_name: student.full_name || student.username || 'Unknown',
        roll_number: student.roll_number || null,
        marks_obtained: '',
        existing_mark_id: null,
      })),
    );
  }, [students]);

  // ---- Handle marks input change ----
  const handleMarkChange = useCallback((studentId: string, value: string) => {
    // Allow only numbers and decimal point
    const cleaned = value.replace(/[^0-9.]/g, '');
    // Prevent multiple decimal points
    const parts = cleaned.split('.');
    const sanitized = parts.length > 2 ? parts[0] + '.' + parts.slice(1).join('') : cleaned;

    setStudentMarks((prev) =>
      prev.map((item) =>
        item.student_id === studentId
          ? { ...item, marks_obtained: sanitized }
          : item,
      ),
    );
  }, []);

  // ---- Validate and save ----
  const handleSave = useCallback(async () => {
    if (!selectedSubject || !selectedIAT) {
      Alert.alert('Missing Selection', 'Please select a subject and IAT number.');
      return;
    }

    const parsedMaxMarks = parseFloat(maxMarks);
    if (isNaN(parsedMaxMarks) || parsedMaxMarks <= 0) {
      Alert.alert('Invalid Max Marks', 'Max marks must be a positive number.');
      return;
    }

    // Build marks array - only include students with entered marks
    const marksToSave: { student_id: string; marks_obtained: number; max_marks: number }[] = [];
    const validationErrors: string[] = [];

    for (const entry of studentMarks) {
      if (entry.marks_obtained === '' || entry.marks_obtained === undefined) continue;

      const marks = parseFloat(entry.marks_obtained);
      if (isNaN(marks)) {
        validationErrors.push(`${entry.student_name}: invalid marks value`);
        continue;
      }
      if (marks < 0) {
        validationErrors.push(`${entry.student_name}: marks cannot be negative`);
        continue;
      }
      if (marks > parsedMaxMarks) {
        validationErrors.push(
          `${entry.student_name}: marks (${marks}) exceed max (${parsedMaxMarks})`,
        );
        continue;
      }

      marksToSave.push({
        student_id: entry.student_id,
        marks_obtained: marks,
        max_marks: parsedMaxMarks,
      });
    }

    if (validationErrors.length > 0) {
      Alert.alert('Validation Error', validationErrors.join('\n'));
      return;
    }

    if (marksToSave.length === 0) {
      Alert.alert('No Marks', 'Please enter marks for at least one student.');
      return;
    }

    Alert.alert(
      'Confirm Save',
      `Save marks for ${marksToSave.length} student(s)?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Save',
          onPress: async () => {
            try {
              setSaving(true);
              await gradesApi.bulkPostIATMarks(
                selectedSubject,
                selectedIAT,
                marksToSave,
              );
              Alert.alert('Success', `Marks saved for ${marksToSave.length} student(s).`);
            } catch (e: any) {
              Alert.alert('Error', e.message || 'Failed to save marks. Please try again.');
            } finally {
              setSaving(false);
            }
          },
        },
      ],
    );
  }, [selectedSubject, selectedIAT, maxMarks, studentMarks]);

  // ---- Computed values ----
  const canSave = selectedSubject !== null && selectedIAT !== null && !saving;
  const filledCount = studentMarks.filter((m) => m.marks_obtained !== '').length;

  // ---- Loading skeleton ----
  if (loadingSubjects || loadingStudents) {
    return (
      <Screen>
        <ScrollView showsVerticalScrollIndicator={false}>
          <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.xl }]}>
            IAT Marks Entry
          </Text>
          <View style={{ gap: spacing.md }}>
            {[1, 2, 3, 4, 5].map((i) => (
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
          message="No subjects are available for marks entry."
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.xl }]}>
          IAT Marks Entry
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

        {/* Max Marks Input */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginBottom: spacing.xl }}>
          <Text style={[typography.bodyMedium, { color: colors.text }]}>
            Max Marks:
          </Text>
          <TextInput
            value={maxMarks}
            onChangeText={setMaxMarks}
            keyboardType="numeric"
            style={{
              borderWidth: 1,
              borderColor: colors.border,
              borderRadius: radius.md,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.xs,
              minWidth: 60,
              textAlign: 'center',
              color: colors.text,
              backgroundColor: colors.surface,
              ...typography.bodyMedium,
            }}
            placeholderTextColor={colors.textTertiary}
          />
          {selectedSubject && selectedIAT && (
            <Badge
              label={`${filledCount} / ${students.length} entered`}
              color={colors.info}
            />
          )}
        </View>

        {/* Student Marks List */}
        {selectedSubject && selectedIAT ? (
          loadingMarks ? (
            <View style={{ gap: spacing.md }}>
              {[1, 2, 3, 4, 5].map((i) => (
                <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
                  <SkeletonLoader width={120} height={16} />
                  <SkeletonLoader width={60} height={36} borderRadius={radius.md} />
                </View>
              ))}
            </View>
          ) : studentMarks.length === 0 ? (
            <EmptyState
              icon="people-outline"
              title="No Students Found"
              message="No students are enrolled."
            />
          ) : (
            <>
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
              </View>

              <FlatList
                data={studentMarks}
                keyExtractor={(item) => item.student_id}
                scrollEnabled={false}
                renderItem={({ item, index }) => {
                  const marks = parseFloat(item.marks_obtained);
                  const exceedsMax = !isNaN(marks) && marks > parseFloat(maxMarks);
                  const isNegative = !isNaN(marks) && marks < 0;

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
                      {/* Student Info */}
                      <View style={{ flex: 1 }}>
                        <Text
                          style={[typography.body, { color: colors.text }]}
                          numberOfLines={1}
                        >
                          {item.student_name}
                        </Text>
                        {item.roll_number && (
                          <Text
                            style={[typography.caption, { color: colors.textTertiary }]}
                          >
                            {item.roll_number}
                          </Text>
                        )}
                      </View>

                      {/* Marks Input */}
                      <TextInput
                        value={item.marks_obtained}
                        onChangeText={(value) => handleMarkChange(item.student_id, value)}
                        keyboardType="numeric"
                        placeholder="--"
                        placeholderTextColor={colors.textTertiary}
                        style={{
                          width: 70,
                          borderWidth: 1,
                          borderColor: exceedsMax || isNegative
                            ? colors.error
                            : item.marks_obtained
                              ? colors.primary
                              : colors.border,
                          borderRadius: radius.sm,
                          paddingHorizontal: spacing.sm,
                          paddingVertical: spacing.xs,
                          textAlign: 'center',
                          color: exceedsMax || isNegative ? colors.error : colors.text,
                          backgroundColor: colors.surface,
                          ...typography.body,
                        }}
                      />
                    </View>
                  );
                }}
              />
            </>
          )
        ) : (
          <EmptyState
            icon="pencil-outline"
            title="Select Subject & IAT"
            message="Choose a subject and IAT number above to enter marks."
          />
        )}

        {/* Save Button */}
        {selectedSubject && selectedIAT && studentMarks.length > 0 && (
          <TouchableOpacity
            onPress={handleSave}
            disabled={!canSave}
            style={{
              marginTop: spacing.xxl,
              marginBottom: spacing.huge,
              paddingVertical: spacing.md + 2,
              borderRadius: radius.md,
              backgroundColor: canSave ? colors.primary : colors.textTertiary,
              alignItems: 'center',
              opacity: saving ? 0.7 : 1,
            }}
          >
            <Text
              style={[
                typography.bodyMedium,
                { color: colors.textInverse },
              ]}
            >
              {saving ? 'Saving...' : `Save Marks (${filledCount} students)`}
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </Screen>
  );
}
