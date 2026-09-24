import { useState } from 'react';
import { FlatList, Text, View, Alert, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDepartments } from '../../../hooks/admin';
import { useSubjects } from '../../../hooks/subjects';
import { adminExtendedApi } from '../../../lib/api';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button, Input } from '../../../components/ui';
import { Badge } from '../../../components/Badge';
import { Chip } from '../../../components/Chip';
import { EmptyState } from '../../../components/EmptyState';
import { SectionHeader } from '../../../components/SectionHeader';
import { CardSkeleton } from '../../../components/SkeletonLoader';
import { useAppTheme } from '../../../components/theme';
import { spacing, typography } from '../../../components/theme';

export default function DepartmentsScreen() {
  return (
    <RequireRole roles={['admin']}>
      <DepartmentsContent />
    </RequireRole>
  );
}

function DepartmentsContent() {
  const { colors } = useAppTheme();
  const { departments, loading: deptLoading, error: deptError, refetch: refetchDepts } = useDepartments();
  const { subjects, loading: subjLoading, error: subjError, refetch: refetchSubjs } = useSubjects();

  // Department form
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [addingDept, setAddingDept] = useState(false);

  // Subject form
  const [subjName, setSubjName] = useState('');
  const [subjCode, setSubjCode] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);
  const [addingSubj, setAddingSubj] = useState(false);

  const handleAddDepartment = async () => {
    if (!deptName.trim()) {
      Alert.alert('Error', 'Department name is required');
      return;
    }
    try {
      setAddingDept(true);
      await adminExtendedApi.createDepartment(deptName.trim(), deptCode.trim() || undefined);
      setDeptName('');
      setDeptCode('');
      refetchDepts();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to add department');
    } finally {
      setAddingDept(false);
    }
  };

  const handleDeleteDepartment = (id: string, name: string) => {
    Alert.alert('Delete Department', `Delete "${name}"? Subjects in this department may be affected.`, [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminExtendedApi.deleteDepartment(id);
            refetchDepts();
          } catch {
            Alert.alert('Error', 'Failed to delete department');
          }
        },
      },
    ]);
  };

  const handleAddSubject = async () => {
    if (!subjName.trim() || !subjCode.trim()) {
      Alert.alert('Error', 'Subject name and code are required');
      return;
    }
    if (!selectedDeptId) {
      Alert.alert('Error', 'Select a department');
      return;
    }
    try {
      setAddingSubj(true);
      await adminExtendedApi.createSubject(subjName.trim(), subjCode.trim(), selectedDeptId);
      setSubjName('');
      setSubjCode('');
      setSelectedDeptId(null);
      refetchSubjs();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to add subject');
    } finally {
      setAddingSubj(false);
    }
  };

  const handleDeleteSubject = (id: string, name: string) => {
    Alert.alert('Delete Subject', `Delete "${name}"?`, [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminExtendedApi.deleteSubject(id);
            refetchSubjs();
          } catch {
            Alert.alert('Error', 'Failed to delete subject');
          }
        },
      },
    ]);
  };

  const loading = deptLoading || subjLoading;
  const error = deptError || subjError;

  if (loading) {
    return (
      <Screen>
        <SectionHeader title="Departments" />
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

  if (error) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>
          {error}
        </Text>
        <Button title="Retry" variant="secondary" size="sm" onPress={() => { refetchDepts(); refetchSubjs(); }} style={{ marginTop: spacing.lg }} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Departments Section */}
        <SectionHeader title={`Departments (${departments.length})`} />

        <View style={styles.addRow}>
          <Input
            value={deptName}
            onChangeText={setDeptName}
            placeholder="Department name"
            leftIcon="business"
            style={{ flex: 2 }}
          />
          <Input
            value={deptCode}
            onChangeText={setDeptCode}
            placeholder="Code"
            style={{ flex: 1 }}
          />
          <Button
            title="Add"
            onPress={handleAddDepartment}
            loading={addingDept}
            style={styles.addBtn}
          />
        </View>

        {departments.length === 0 ? (
          <EmptyState
            icon="business-outline"
            title="No departments"
            message="Add your first department above."
          />
        ) : (
          departments.map((dept) => (
            <Card key={dept.id} style={styles.itemCard}>
              <View style={styles.itemRow}>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]}>{dept.name}</Text>
                  {dept.code && (
                    <Text style={[typography.caption, { color: colors.textSecondary }]}>{dept.code}</Text>
                  )}
                </View>
                <Button
                  title="Delete"
                  variant="ghost"
                  size="sm"
                  onPress={() => handleDeleteDepartment(dept.id, dept.name)}
                />
              </View>
            </Card>
          ))
        )}

        {/* Subjects Section */}
        <SectionHeader title={`Subjects (${subjects.length})`} style={{ marginTop: spacing.xxl }} />

        <View style={styles.addRow}>
          <Input
            value={subjName}
            onChangeText={setSubjName}
            placeholder="Subject name"
            leftIcon="book"
            style={{ flex: 2 }}
          />
          <Input
            value={subjCode}
            onChangeText={setSubjCode}
            placeholder="Code"
            style={{ flex: 1 }}
          />
        </View>

        {departments.length > 0 && (
          <View style={{ marginBottom: spacing.lg }}>
            <Text style={[typography.captionMedium, { color: colors.textSecondary, marginBottom: spacing.sm }]}>
              Select department:
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {departments.map((dept) => (
                <Chip
                  key={dept.id}
                  label={dept.name}
                  selected={selectedDeptId === dept.id}
                  onPress={() => setSelectedDeptId(selectedDeptId === dept.id ? null : dept.id)}
                  style={{ marginRight: spacing.sm }}
                />
              ))}
            </ScrollView>
          </View>
        )}

        <Button
          title="Add Subject"
          onPress={handleAddSubject}
          loading={addingSubj}
          icon="add"
          style={{ marginBottom: spacing.lg }}
        />

        {subjects.length === 0 ? (
          <EmptyState
            icon="book-outline"
            title="No subjects"
            message="Add your first subject above."
          />
        ) : (
          subjects.map((subj) => {
            const dept = departments.find((d) => d.id === subj.department_id);
            return (
              <Card key={subj.id} style={styles.itemCard}>
                <View style={styles.itemRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]}>{subj.name}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.xs }}>
                      {subj.code && (
                        <Text style={[typography.caption, { color: colors.textSecondary }]}>{subj.code}</Text>
                      )}
                      {dept && <Badge label={dept.name} color={colors.primaryLight} />}
                    </View>
                  </View>
                  <Button
                    title="Delete"
                    variant="ghost"
                    size="sm"
                    onPress={() => handleDeleteSubject(subj.id, subj.name)}
                  />
                </View>
              </Card>
            );
          })
        )}

        <View style={{ height: spacing.xxxl }} />
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  skeletonList: {
    gap: spacing.md,
  },
  skeletonCard: {
    marginBottom: 0,
  },
  addRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  addBtn: {
    minHeight: 48,
  },
  itemCard: {
    marginBottom: spacing.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
});
