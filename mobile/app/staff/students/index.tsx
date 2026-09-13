import { useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { hrefs } from '../../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { useFacultyStudents } from '../../../hooks/faculty';
import { useDepartments } from '../../../hooks/admin';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button } from '../../../components/ui';
import { Avatar } from '../../../components/Avatar';
import { SearchBar } from '../../../components/SearchBar';
import { EmptyState } from '../../../components/EmptyState';
import { Chip } from '../../../components/Chip';
import { useAppTheme } from '../../../components/theme';
import { spacing, typography } from '../../../components/theme';

export default function FacultyStudentsScreen() {
  return (
    <RequireRole roles={['faculty']}>
      <FacultyStudentsContent />
    </RequireRole>
  );
}

function FacultyStudentsContent() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { departments } = useDepartments();
  const [deptFilter, setDeptFilter] = useState<string | null>(null);
  const { students, loading, error, refetch } = useFacultyStudents(deptFilter);
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return students;
    const q = search.toLowerCase();
    return students.filter(
      (s) =>
        s.full_name?.toLowerCase().includes(q) ||
        s.username?.toLowerCase().includes(q) ||
        s.roll_number?.toLowerCase().includes(q),
    );
  }, [students, search]);

  if (loading) {
    return (
      <Screen style={styles.centered}>
        <Text style={[typography.body, { color: colors.textSecondary }]}>Loading students...</Text>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>{error}</Text>
        <Button title="Retry" variant="secondary" size="sm" onPress={refetch} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <SearchBar value={search} onChangeText={setSearch} placeholder="Search students..." style={{ marginBottom: spacing.md }} />

      {departments.length > 0 ? (
        <View style={styles.chipsRow}>
          <Chip label="All" selected={deptFilter === null} onPress={() => setDeptFilter(null)} style={{ marginRight: spacing.sm }} />
          {departments.map((d) => (
            <Chip key={d.id} label={d.name} selected={deptFilter === d.id} onPress={() => setDeptFilter(deptFilter === d.id ? null : d.id)} style={{ marginRight: spacing.sm }} />
          ))}
        </View>
      ) : null}

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ gap: spacing.md, paddingTop: spacing.md, paddingBottom: spacing.xxl }}
        renderItem={({ item }) => (
          <Pressable onPress={() => router.push(hrefs.staffStudent(item.id))} style={({ pressed }) => [{ opacity: pressed ? 0.7 : 1 }]}>
            <Card style={styles.rowCard}>
              <Avatar uri={item.avatar_url} name={item.full_name || item.username} size={44} />
              <View style={{ flex: 1, gap: 2 }}>
                <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{item.full_name || item.username || 'Unnamed'}</Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                  {[item.roll_number, item.year ? `Year ${item.year}` : null].filter(Boolean).join(' - ') || item.department_id || 'No department'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
            </Card>
          </Pressable>
        )}
        ListEmptyComponent={<EmptyState icon="people-outline" title="No students" message={search ? 'Try a different search' : 'No students found for this filter.'} />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.sm },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
