import { useMemo, useState } from 'react';
import { FlatList, Text, View, RefreshControl, StyleSheet } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { usePapers } from '../../../hooks/academic';
import { useSubjects } from '../../../hooks/subjects';
import { Screen, Card } from '../../../components/ui';
import { Chip } from '../../../components/Chip';
import { Badge } from '../../../components/Badge';
import { SearchBar } from '../../../components/SearchBar';
import { EmptyState } from '../../../components/EmptyState';
import { CardSkeleton, SkeletonLoader } from '../../../components/SkeletonLoader';
import { useAppTheme } from '../../../components/theme';
import { spacing, typography } from '../../../components/theme';
import { Ionicons } from '@expo/vector-icons';

const YEAR_FILTERS = ['All', '2025', '2024', '2023', '2022'];

export default function AcademicPapersScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const params = useLocalSearchParams<{ subjectId?: string; subjectName?: string }>();
  const subjectFilter = params.subjectId;
  const { subjects } = useSubjects();
  const [search, setSearch] = useState('');
  const [selectedSubject, setSelectedSubject] = useState(subjectFilter || 'All');
  const [selectedYear, setSelectedYear] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const yearParam = selectedYear === 'All' ? undefined : Number(selectedYear);
  const subjectParam = subjectFilter || (selectedSubject === 'All' ? undefined : selectedSubject);
  const { papers, loading, error, refetch } = usePapers(subjectParam, yearParam);

  const filtered = useMemo(() => {
    if (!search.trim()) return papers;
    const q = search.toLowerCase();
    return papers.filter(
      (p) =>
        p.exam_type.toLowerCase().includes(q) ||
        (p.university?.toLowerCase().includes(q) ?? false) ||
        (p.subjects?.name.toLowerCase().includes(q) ?? false) ||
        String(p.year).includes(q)
    );
  }, [papers, search]);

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
          {[1, 2, 3, 4].map((i) => (
            <SkeletonLoader key={i} width={64} height={32} borderRadius={9999} />
          ))}
        </View>
        {[1, 2, 3].map((i) => (
          <Card key={i} style={{ marginBottom: spacing.md }}>
            <CardSkeleton />
          </Card>
        ))}
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <EmptyState icon="alert-circle-outline" title="Failed to load papers" message={error} actionLabel="Retry" onAction={refetch} />
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={
          <>
            {params.subjectName ? (
              <Text style={[typography.subtitle, { color: colors.text, marginBottom: spacing.sm }]}>{params.subjectName}</Text>
            ) : null}
            <SearchBar value={search} onChangeText={setSearch} placeholder="Search papers..." style={{ marginBottom: spacing.md }} />
            {!subjectFilter ? (
              <FlatList
                data={[{ id: 'All', name: 'All' }, ...subjects]}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{ gap: spacing.sm, marginBottom: spacing.sm }}
                renderItem={({ item }) => (
                  <Chip label={item.name} selected={selectedSubject === item.id} onPress={() => setSelectedSubject(item.id)} />
                )}
                style={{ marginBottom: spacing.sm }}
              />
            ) : null}
            <FlatList
              data={YEAR_FILTERS}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(item) => item}
              contentContainerStyle={{ gap: spacing.sm, marginBottom: spacing.md }}
              renderItem={({ item }) => (
                <Chip label={item} selected={selectedYear === item} onPress={() => setSelectedYear(item)} />
              )}
              style={{ marginBottom: spacing.sm }}
            />
            <Text style={[typography.caption, { color: colors.textSecondary, marginBottom: spacing.md }]}>
              {filtered.length} papers found
            </Text>
          </>
        }
        renderItem={({ item }) => (
          <Card style={{ marginBottom: spacing.md }} onPress={() => router.push(`/academic/papers/${item.id}` as any)}>
            <View style={styles.headerRow}>
              <View style={[styles.yearBadge, { backgroundColor: selectedYear === String(item.year) ? colors.primary : colors.surface, borderColor: colors.border, borderWidth: 1 }]}>
                <Text style={[typography.captionMedium, { color: selectedYear === String(item.year) ? colors.textInverse : colors.text }]}>{item.year}</Text>
              </View>
              <View style={[styles.previewBox, { backgroundColor: colors.borderLight }]}>
                <Ionicons name="document-outline" size={20} color={colors.textTertiary} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
                  {item.subjects?.name ? `${item.subjects.name} - ${item.exam_type}` : item.exam_type}
                </Text>
                <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
                  {item.university || 'University'} • {item.year}
                </Text>
              </View>
            </View>
            <View style={styles.metaRow}>
              <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
                <Badge label={item.exam_type} color={item.exam_type.toLowerCase().includes('final') ? colors.error : colors.warning} />
                {item.file_url ? <Ionicons name="download-outline" size={16} color={colors.primary} /> : null}
              </View>
              <Text style={[typography.caption, { color: colors.textTertiary }]}>
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </View>
          </Card>
        )}
        ListEmptyComponent={<EmptyState icon="document-text-outline" title="No papers found" message="Try a different search or filter" />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  yearBadge: { width: 44, height: 36, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  previewBox: { width: 36, height: 36, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
});
