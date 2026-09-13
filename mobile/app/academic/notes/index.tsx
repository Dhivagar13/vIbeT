import { useMemo, useState } from 'react';
import { FlatList, Text, View, RefreshControl, StyleSheet, Pressable } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { hrefs } from '../../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useNotes } from '../../../hooks/academic';
import { useSubjects } from '../../../hooks/subjects';
import { Screen } from '../../../components/ui';
import { GlassCard } from '../../../components/GlassCard';
import { Chip } from '../../../components/Chip';
import { Badge } from '../../../components/Badge';
import { SectionHeader } from '../../../components/SectionHeader';
import { SearchBar } from '../../../components/SearchBar';
import { EmptyState } from '../../../components/EmptyState';
import { CardSkeleton, SkeletonLoader } from '../../../components/SkeletonLoader';
import { useAppTheme, spacing, typography, radius, withAlpha } from '../../../components/theme';

export default function AcademicNotesScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const params = useLocalSearchParams<{ subjectId?: string; subjectName?: string }>();
  const subjectFilter = params.subjectId;
  const { notes, loading, error, refetch } = useNotes(subjectFilter);
  const { subjects } = useSubjects();
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState(subjectFilter || 'All');
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    let result = notes;
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (n) =>
          n.title.toLowerCase().includes(q) ||
          (n.description?.toLowerCase().includes(q) ?? false) ||
          (n.subjects?.name.toLowerCase().includes(q) ?? false)
      );
    }
    if (selectedSubject !== 'All' && !subjectFilter) {
      result = result.filter((n) => n.subject_id === selectedSubject);
    }
    return result;
  }, [notes, search, selectedSubject, subjectFilter]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <Screen>
        <SkeletonLoader height={44} style={{ marginBottom: spacing.md, borderRadius: radius.full }} />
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
        <EmptyState icon="alert-circle-outline" title="Failed to load notes" message={error} actionLabel="Retry" onAction={refetch} />
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />}
        contentContainerStyle={{ paddingBottom: spacing.xl, gap: spacing.md }}
        ListHeaderComponent={
          <>
            {params.subjectName ? (
              <View style={styles.subjectHeader}>
                <View style={[styles.subjectIcon, { backgroundColor: withAlpha(colors.primary, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.primary, isDark ? 0.2 : 0.14) }]}>
                  <Ionicons name="book-outline" size={18} color={colors.primary} />
                </View>
                <Text style={[typography.subtitle, { color: colors.text, flex: 1 }]} numberOfLines={1}>{params.subjectName}</Text>
                <Badge label={`${filtered.length}`} color={colors.primary} />
              </View>
            ) : null}
            <SearchBar value={search} onChangeText={setSearch} placeholder="Search notes..." style={{ marginBottom: spacing.md }} />
            {!subjectFilter ? (
              <FlatList
                data={[{ id: 'All', name: 'All' }, ...subjects]}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ gap: spacing.sm, paddingRight: spacing.lg, marginBottom: spacing.md }}
                renderItem={({ item }) => (
                  <Chip
                    label={item.name}
                    selected={selectedSubject === item.id}
                    onPress={() => setSelectedSubject(item.id)}
                  />
                )}
                style={{ marginBottom: spacing.xs }}
              />
            ) : null}
            <SectionHeader title={filtered.length === 1 ? '1 note found' : `${filtered.length} notes found`} style={{ marginBottom: spacing.sm }} />
          </>
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(60 + index * 55).duration(380)}>
            <Pressable onPress={() => router.push(hrefs.note(item.id))} style={({ pressed }) => ({ opacity: pressed ? 0.97 : 1, transform: [{ scale: pressed ? 0.99 : 1 }] })}>
              <GlassCard style={styles.card}>
                <View style={styles.headerRow}>
                  <View style={[styles.fileIcon, { backgroundColor: withAlpha(colors.info, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.info, isDark ? 0.22 : 0.14) }]}>
                    <Ionicons name="document-text-outline" size={20} color={colors.info} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
                      {item.title}
                    </Text>
                    {item.subjects ? (
                      <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>{item.subjects.name}</Text>
                    ) : null}
                  </View>
                  {item.category ? <Badge label={item.category} color={colors.primary} /> : null}
                </View>
                {item.description ? (
                  <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]} numberOfLines={2}>
                    {item.description}
                  </Text>
                ) : null}
                <View style={[styles.divider, { backgroundColor: withAlpha(colors.border, isDark ? 0.9 : 1) }]} />
                <View style={styles.metaRow}>
                  <View style={styles.metaLeft}>
                    <View style={[styles.metaPill, { backgroundColor: withAlpha(colors.textTertiary, isDark ? 0.14 : 0.08), borderColor: withAlpha(colors.border, isDark ? 0.4 : 1) }]}>
                      <Ionicons name="calendar-outline" size={12} color={colors.textTertiary} />
                      <Text style={[typography.small, { color: colors.textSecondary, fontSize: 11 }]}>
                        {new Date(item.created_at).toLocaleDateString()}
                      </Text>
                    </View>
                    {item.file_url ? (
                      <View style={[styles.metaPill, { backgroundColor: withAlpha(colors.success, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.success, isDark ? 0.22 : 0.14) }]}>
                        <Ionicons name="attach-outline" size={12} color={colors.success} />
                        <Text style={[typography.small, { color: colors.success, fontSize: 11 }]}>File</Text>
                      </View>
                    ) : null}
                  </View>
                  {item.semester ? (
                    <View style={[styles.semPill, { backgroundColor: withAlpha(colors.primary, isDark ? 0.14 : 0.08), borderColor: withAlpha(colors.primary, isDark ? 0.18 : 0.14) }]}>
                      <Text style={[typography.small, { color: colors.primary, fontSize: 11, fontWeight: '600' }]}>Sem {item.semester}</Text>
                    </View>
                  ) : null}
                </View>
              </GlassCard>
            </Pressable>
          </Animated.View>
        )}
        ListEmptyComponent={<EmptyState icon="document-text-outline" title="No notes found" message="Try a different search or filter" />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  subjectHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  subjectIcon: {
    width: 36,
    height: 36,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  card: {
    padding: spacing.lg,
    gap: spacing.xs,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  fileIcon: { width: 42, height: 42, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  divider: { height: StyleSheet.hairlineWidth, marginTop: spacing.sm },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
  metaLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, flex: 1, flexWrap: 'wrap' },
  metaPill: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  semPill: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
});
