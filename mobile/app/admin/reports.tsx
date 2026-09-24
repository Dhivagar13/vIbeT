import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAdminStats, useDepartments } from '../../hooks/admin';
import { RequireRole } from '../../components/RequireRole';
import { Screen, Card, Button } from '../../components/ui';
import { useAppTheme } from '../../components/theme';
import { spacing, typography } from '../../components/theme';
import { useEffect, useState } from 'react';
import { subjectsApi } from '../../lib/api';

export default function AdminReportsScreen() {
  return (
    <RequireRole roles={['admin']}>
      <AdminReportsContent />
    </RequireRole>
  );
}

function AdminReportsContent() {
  const { colors } = useAppTheme();
  const { stats, loading, error, refetch } = useAdminStats();
  const { departments } = useDepartments();
  const [subjectCount, setSubjectCount] = useState<number | null>(null);

  useEffect(() => {
    subjectsApi.listSubjects().then((s) => setSubjectCount(s.length)).catch(() => setSubjectCount(null));
  }, []);

  if (loading) {
    return (
      <Screen style={styles.centered}>
        <Text style={[typography.body, { color: colors.textSecondary }]}>Loading reports...</Text>
      </Screen>
    );
  }

  if (error || !stats) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>{error ?? 'Failed to load'}</Text>
        <Button title="Retry" variant="secondary" size="sm" onPress={refetch} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  const cards: { label: string; value: number | string; icon: keyof typeof Ionicons.glyphMap; color: string }[] = [
    { label: 'Total Users', value: stats.total_users, icon: 'people-outline', color: colors.primary },
    { label: 'Students', value: stats.total_students, icon: 'school-outline', color: colors.info },
    { label: 'Faculty', value: stats.total_faculty, icon: 'person-outline', color: colors.success },
    { label: 'Admins', value: stats.total_admins, icon: 'shield-checkmark-outline', color: colors.warning },
    { label: 'Departments', value: departments.length, icon: 'business-outline', color: colors.accent },
    { label: 'Subjects', value: subjectCount ?? '-', icon: 'book-outline', color: colors.primary },
    { label: 'Notes', value: stats.total_notes, icon: 'document-text-outline', color: colors.success },
    { label: 'Papers', value: stats.total_papers, icon: 'documents-outline', color: colors.info },
    { label: 'Quizzes', value: stats.total_quizzes, icon: 'help-circle-outline', color: colors.warning },
    { label: 'Announcements', value: stats.total_announcements, icon: 'megaphone-outline', color: colors.primary },
    { label: 'Doubts', value: stats.total_doubts, icon: 'chatbubbles-outline', color: colors.info },
    { label: 'Pending Doubts', value: stats.pending_doubts, icon: 'hourglass-outline', color: colors.error },
    { label: 'Answers', value: stats.total_answers, icon: 'checkmark-circle-outline', color: colors.success },
    { label: 'Quiz Attempts', value: stats.total_attempts, icon: 'trophy-outline', color: colors.accent },
  ];

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xxl }}>
        <View style={styles.grid}>
          {cards.map((c) => (
            <Card key={c.label} style={styles.statCard}>
              <View style={[styles.iconWrap, { backgroundColor: c.color + '18' }]}>
                <Ionicons name={c.icon} size={20} color={c.color} />
              </View>
              <Text style={[typography.heading, { color: colors.text, marginTop: spacing.sm }]}>{c.value}</Text>
              <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>{c.label}</Text>
            </Card>
          ))}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md },
  statCard: { width: '47%', alignItems: 'center', paddingVertical: spacing.lg },
  iconWrap: { width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
});
