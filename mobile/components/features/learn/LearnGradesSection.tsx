import { useState, useMemo } from 'react';
import { View, FlatList, Text, ScrollView, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card } from '../../ui';
import { Chip } from '../../Chip';
import { EmptyState } from '../../EmptyState';
import { CardSkeleton } from '../../SkeletonLoader';
import { LiquidGlassView } from '../../LiquidGlassView';
import { useAppTheme, typography, spacing, radius } from '../../theme';
import { useStudentGrades, useCGPA } from '../../../hooks/grades';
import { useAuthStore } from '../../../stores/authStore';
import type { SemesterGrade } from '../../../lib/types';
import { styles } from './styles';

export function LearnGradesSection() {
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const studentId = profile?.id ?? null;
  const { grades, loading: gradesLoading, refresh } = useStudentGrades(studentId ?? undefined);
  const { cgpa, loading: cgpaLoading } = useCGPA(studentId);
  const [selectedSemester, setSelectedSemester] = useState(profile?.semester ?? 1);

  const semesters = useMemo(() => [...new Set(grades.map((g) => g.semester))].sort(), [grades]);
  const filteredGrades = useMemo(() => grades.filter((g) => g.semester === selectedSemester), [grades, selectedSemester]);
  const latestCGPA = cgpa.length > 0 ? cgpa[cgpa.length - 1] : null;
  const loading = gradesLoading || cgpaLoading;

  if (loading) {
    return (
      <View style={{ gap: spacing.sm }}>
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} style={{ padding: spacing.md }}>
            <CardSkeleton />
          </Card>
        ))}
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* CGPA Card */}
      {latestCGPA && (
        <LiquidGlassView style={{ ...styles.cgpaCard, borderColor: colors.border }}>
          <Ionicons name="school-outline" size={32} color={colors.primary} />
          <Text style={[typography.heading, { color: colors.primary, marginTop: spacing.sm }]}>
            {latestCGPA.cgpa?.toFixed(2) ?? '-'}
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>Cumulative GPA</Text>
          <View style={styles.cgpaRow}>
            <View style={styles.cgpaStat}>
              <Text style={[typography.subtitle, { color: colors.text }]}>
                {latestCGPA.sgpa?.toFixed(2) ?? '-'}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>SGPA</Text>
            </View>
            <View style={styles.cgpaStat}>
              <Text style={[typography.subtitle, { color: colors.text }]}>
                {latestCGPA.total_credits ?? '-'}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Credits</Text>
            </View>
          </View>
        </LiquidGlassView>
      )}

      {/* Semester chips */}
      {semesters.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          {semesters.map((sem) => (
            <Chip
              key={sem}
              label={`Sem ${sem}`}
              selected={selectedSemester === sem}
              onPress={() => setSelectedSemester(sem)}
              style={{ marginRight: spacing.sm }}
            />
          ))}
        </ScrollView>
      )}

      {/* Grade cards */}
      {filteredGrades.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title="No grades yet"
          message="Grades will appear here once published"
        />
      ) : (
        <FlatList
          data={filteredGrades}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={gradesLoading} onRefresh={refresh} />}
          contentContainerStyle={{ paddingBottom: 110 }}
          renderItem={({ item }: { item: SemesterGrade }) => (
            <Card glass style={{ ...styles.gradeCard, borderColor: colors.border }}>
              <View style={styles.gradeCardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.body, { fontWeight: '600', color: colors.text }]}>
                    {item.subjects?.name}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    {item.subjects?.code}
                  </Text>
                </View>
                {item.grade && (
                  <View
                    style={{
                      backgroundColor: item.grade === 'F' ? colors.error : colors.primary,
                      borderRadius: radius.sm,
                      paddingHorizontal: 12,
                      paddingVertical: 4,
                    }}
                  >
                    <Text style={[typography.body, { color: colors.textInverse, fontWeight: '700' }]}>{item.grade}</Text>
                  </View>
                )}
              </View>
              <View style={styles.gradeMarksRow}>
                {item.iat1_marks != null && (
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>IAT1: {item.iat1_marks}</Text>
                )}
                {item.iat2_marks != null && (
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>IAT2: {item.iat2_marks}</Text>
                )}
                {item.iat3_marks != null && (
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>IAT3: {item.iat3_marks}</Text>
                )}
                {item.external_marks != null && (
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>Ext: {item.external_marks}</Text>
                )}
              </View>
              {item.total_marks != null && (
                <Text style={[typography.body, { color: colors.primary, fontWeight: '600', marginTop: spacing.xs }]}>
                  Total: {item.total_marks}
                </Text>
              )}
            </Card>
          )}
        />
      )}
    </View>
  );
}