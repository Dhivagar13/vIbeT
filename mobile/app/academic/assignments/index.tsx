import { useMemo, useState } from 'react';
import { FlatList, Text, View, RefreshControl, StyleSheet, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { hrefs } from '../../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { useAssignments } from '../../../hooks/assignments';
import { useSubjects } from '../../../hooks/subjects';
import { Screen } from '../../../components/ui';
import { GlassCard } from '../../../components/GlassCard';
import { Chip } from '../../../components/Chip';
import { Badge } from '../../../components/Badge';
import { SearchBar } from '../../../components/SearchBar';
import { SectionHeader } from '../../../components/SectionHeader';
import { EmptyState } from '../../../components/EmptyState';
import { CardSkeleton, SkeletonLoader } from '../../../components/SkeletonLoader';
import { useAppTheme, spacing, typography, radius, withAlpha } from '../../../components/theme';

function dueBadge(dueDate: string | null, colors: ReturnType<typeof useAppTheme>['colors']) {
  if (!dueDate) return { label: 'No due date', color: colors.textTertiary, icon: 'calendar-outline' as const };
  const due = new Date(dueDate);
  const now = new Date();
  const diff = due.getTime() - now.getTime();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (diff < 0) return { label: 'Overdue', color: colors.error, icon: 'alert-circle-outline' as const };
  if (days <= 2) return { label: `Due in ${days}d`, color: colors.warning, icon: 'time-outline' as const };
  return { label: `Due ${due.toLocaleDateString()}`, color: colors.info, icon: 'calendar-outline' as const };
}

export default function AssignmentsScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { subjects } = useSubjects();
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('All');
  const [refreshing, setRefreshing] = useState(false);
  const subjectFilter = selectedSubject === 'All' ? undefined : selectedSubject;
  const { assignments, loading, error, refetch } = useAssignments(subjectFilter);

  const filtered = useMemo(() => {
    if (!search.trim()) return assignments;
    const q = search.toLowerCase();
    return assignments.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.description?.toLowerCase().includes(q) ?? false) ||
        (a.subjects?.name.toLowerCase().includes(q) ?? false)
    );
  }, [assignments, search]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <Screen>
        <SkeletonLoader height={44} style={{ marginBottom: spacing.md }} />
        <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.md }}>
          {[1, 2, 3].map((i) => (
            <SkeletonLoader key={i} width={72} height={32} borderRadius={radius.full} />
          ))}
        </View>
        {[1, 2, 3].map((i) => (
          <GlassCard key={i} style={{ padding: spacing.lg, marginBottom: spacing.md }}>
            <CardSkeleton />
          </GlassCard>
        ))}
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <EmptyState icon="alert-circle-outline" title="Failed to load assignments" message={error} actionLabel="Retry" onAction={refetch} />
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />}
        ListHeaderComponent={
          <>
            <SearchBar value={search} onChangeText={setSearch} placeholder="Search assignments..." style={{ marginBottom: spacing.md }} />
            <FlatList
              data={[{ id: 'All', name: 'All' }, ...subjects]}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.lg }}
              renderItem={({ item }) => (
                <Chip label={item.name} selected={selectedSubject === item.id} onPress={() => setSelectedSubject(item.id)} />
              )}
              style={{ marginBottom: spacing.md }}
            />
            <SectionHeader title={filtered.length === 1 ? '1 assignment' : `${filtered.length} assignments`} style={{ marginBottom: spacing.md }} />
          </>
        }
        contentContainerStyle={{ paddingBottom: spacing.xl, gap: spacing.md }}
        renderItem={({ item }) => {
          const badge = dueBadge(item.due_date, colors);
          const isOverdue = badge.label === 'Overdue';
          return (
            <Pressable onPress={() => router.push(hrefs.assignment(item.id))} style={({ pressed }) => ({ opacity: pressed ? 0.96 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] })}>
              <GlassCard style={[styles.card, isOverdue ? { borderLeftWidth: 3, borderLeftColor: colors.error } : null]}>
                <View style={styles.headerRow}>
                  <View style={[styles.fileIcon, { backgroundColor: withAlpha(isOverdue ? colors.error : colors.warning, isDark ? 0.2 : 0.12), borderColor: withAlpha(isOverdue ? colors.error : colors.warning, isDark ? 0.25 : 0.18), borderWidth: 1 }]}>
                    <Ionicons name="document-text-outline" size={20} color={isOverdue ? colors.error : colors.warning} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {item.subjects ? (
                      <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>{item.subjects.name}</Text>
                    ) : null}
                  </View>
                  <Badge label={badge.label} color={badge.color} />
                </View>
                {item.description ? (
                  <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]} numberOfLines={2}>
                    {item.description}
                  </Text>
                ) : null}
                <View style={[styles.divider, { backgroundColor: withAlpha(colors.border, isDark ? 1 : 0.9) }]} />
                <View style={styles.metaRow}>
                  <View style={styles.metaLeft}>
                    <View style={[styles.metaPill, { backgroundColor: withAlpha(badge.color, isDark ? 0.18 : 0.1), borderColor: withAlpha(badge.color, isDark ? 0.22 : 0.16) }]}>
                      <Ionicons name={badge.icon} size={12} color={badge.color} />
                      <Text style={[typography.small, { color: badge.color, fontSize: 11 }]}>
                        {item.due_date ? new Date(item.due_date).toLocaleDateString() : 'No due date'}
                      </Text>
                    </View>
                    {item.attachment_url ? (
                      <View style={[styles.metaPill, { backgroundColor: withAlpha(colors.success, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.success, isDark ? 0.22 : 0.16) }]}>
                        <Ionicons name="attach-outline" size={12} color={colors.success} />
                        <Text style={[typography.small, { color: colors.success, fontSize: 11 }]}>File</Text>
                      </View>
                    ) : null}
                  </View>
                  <View style={[styles.marksPill, { backgroundColor: withAlpha(colors.textTertiary, isDark ? 0.14 : 0.08), borderColor: withAlpha(colors.border, isDark ? 0.5 : 1) }]}>
                    <Ionicons name="ribbon-outline" size={11} color={colors.textSecondary} />
                    <Text style={[typography.small, { color: colors.textSecondary, fontSize: 11 }]}>{item.max_marks} marks</Text>
                  </View>
                </View>
              </GlassCard>
            </Pressable>
          );
        }}
        ListEmptyComponent={<EmptyState icon="document-text-outline" title="No assignments" message="Try a different search or filter" />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { padding: spacing.lg, gap: spacing.sm },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  fileIcon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  divider: { height: StyleSheet.hairlineWidth, marginTop: spacing.sm },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.xs },
  metaLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flexWrap: 'wrap', flex: 1 },
  metaPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  marksPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
});
