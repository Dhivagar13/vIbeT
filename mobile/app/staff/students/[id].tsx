import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useFacultyStudentDetail } from '../../../hooks/faculty';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button } from '../../../components/ui';
import { Avatar } from '../../../components/Avatar';
import { Badge } from '../../../components/Badge';
import { useAppTheme } from '../../../components/theme';
import { spacing, typography } from '../../../components/theme';

export default function FacultyStudentDetailScreen() {
  return (
    <RequireRole roles={['faculty']}>
      <FacultyStudentDetailContent />
    </RequireRole>
  );
}

function FacultyStudentDetailContent() {
  const { colors } = useAppTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profile, grades, cgpa, submissions, loading, error, refetch } = useFacultyStudentDetail(id ?? null);

  if (loading) {
    return (
      <Screen style={styles.centered}>
        <Text style={[typography.body, { color: colors.textSecondary }]}>Loading...</Text>
      </Screen>
    );
  }

  if (error || !profile) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>{error ?? 'Student not found'}</Text>
        <Button title="Retry" variant="secondary" size="sm" onPress={refetch} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  const latestCgpa = cgpa.length > 0 ? cgpa[cgpa.length - 1] : null;

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ gap: spacing.lg, paddingBottom: spacing.xxl }}>
        <Card style={styles.headerCard}>
          <View style={styles.headerRow}>
            <Avatar uri={profile.avatar_url} name={profile.full_name || profile.username} size={72} />
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[typography.subtitle, { color: colors.text }]}>{profile.full_name || profile.username || 'Unnamed'}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>{profile.roll_number ?? profile.username ?? '-'}</Text>
              <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: 4, flexWrap: 'wrap' }}>
                {profile.year ? <Badge label={`Year ${profile.year}`} color={colors.info} /> : null}
                {profile.semester ? <Badge label={`Sem ${profile.semester}`} color={colors.primary} /> : null}
                {latestCgpa?.cgpa != null ? <Badge label={`CGPA ${Number(latestCgpa.cgpa).toFixed(2)}`} color={colors.success} /> : null}
              </View>
            </View>
          </View>
          {profile.bio ? <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.md }]}>{profile.bio}</Text> : null}
        </Card>

        {latestCgpa ? (
          <Card>
            <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>CGPA</Text>
            <View style={styles.cgpaRow}>
              <Text style={[typography.heading, { color: colors.text }]}>{latestCgpa.cgpa != null ? Number(latestCgpa.cgpa).toFixed(2) : '-'}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Sem {latestCgpa.semester} {latestCgpa.sgpa != null ? `- SGPA ${Number(latestCgpa.sgpa).toFixed(2)}` : ''}</Text>
            </View>
          </Card>
        ) : null}

        <Card>
          <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.md }]}>Recent Grades</Text>
          {grades.length === 0 ? (
            <Text style={[typography.caption, { color: colors.textTertiary }]}>No grades published yet.</Text>
          ) : (
            <View style={{ gap: spacing.sm }}>
              {grades.slice(0, 8).map((g) => (
                <View key={g.id} style={[styles.gradeRow, { borderColor: colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{(g.subjects as unknown as { name?: string })?.name ?? g.subject_id}</Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>Sem {g.semester} {g.is_published ? '- Published' : '- Draft'}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]}>{g.grade ?? '-'}</Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>{g.total_marks != null ? `${g.total_marks} marks` : g.internal_avg != null ? `Avg ${g.internal_avg}` : ''}</Text>
                  </View>
                </View>
              ))}
            </View>
          )}
        </Card>

        <Card>
          <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.md }]}>Assignment Submissions</Text>
          {submissions.length === 0 ? (
            <Text style={[typography.caption, { color: colors.textTertiary }]}>No submissions yet.</Text>
          ) : (
            <View style={{ gap: spacing.sm }}>
              {submissions.map((s) => (
                <View key={s.id} style={[styles.subRow, { borderColor: colors.border }]}>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.captionMedium, { color: colors.text }]} numberOfLines={1}>{s.assignment_id}</Text>
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>{new Date(s.submitted_at).toLocaleDateString()} {s.marks != null ? `- ${s.marks} marks` : '- Pending'}</Text>
                  </View>
                  {s.marks != null ? <Badge label={`${s.marks}`} color={colors.success} /> : <Badge label="Pending" color={colors.warning} />}
                </View>
              ))}
            </View>
          )}
        </Card>

        <Card>
          <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>Marks</Text>
          {grades.length === 0 ? (
            <Text style={[typography.caption, { color: colors.textTertiary }]}>No marks available.</Text>
          ) : (
            <View style={{ gap: spacing.xs }}>
              {grades.slice(0, 6).map((g) => (
                <View key={`m-${g.id}`} style={styles.marksLine}>
                  <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]} numberOfLines={1}>{(g.subjects as unknown as { name?: string })?.name ?? g.subject_id}</Text>
                  <Text style={[typography.captionMedium, { color: colors.text }]}>IAT1 {g.iat1_marks ?? '-'} | IAT2 {g.iat2_marks ?? '-'} | IAT3 {g.iat3_marks ?? '-'}</Text>
                </View>
              ))}
            </View>
          )}
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  headerCard: { padding: spacing.xl },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  cgpaRow: { flexDirection: 'row', alignItems: 'baseline', gap: spacing.md },
  gradeRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderRadius: 10, padding: spacing.md },
  subRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, borderWidth: 1, borderRadius: 10, padding: spacing.md },
  marksLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
