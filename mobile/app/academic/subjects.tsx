import { useMemo, useState } from 'react';
import { FlatList, Text, View, StyleSheet, RefreshControl, ScrollView, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSubjects } from '../../hooks/subjects';
import { Screen } from '../../components/ui';
import { GlassCard } from '../../components/GlassCard';
import { Chip } from '../../components/Chip';
import { Badge } from '../../components/Badge';
import { SectionHeader } from '../../components/SectionHeader';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton, SkeletonLoader } from '../../components/SkeletonLoader';
import { SearchBar } from '../../components/SearchBar';
import { useAppTheme, spacing, typography, radius, withAlpha } from '../../components/theme';

export default function AcademicSubjectsScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { subjects, loading, error, refetch } = useSubjects();
  const [search, setSearch] = useState('');
  const [selectedDept, setSelectedDept] = useState('All');
  const [refreshing, setRefreshing] = useState(false);

  const departments = useMemo(() => {
    const set = new Set<string>();
    subjects.forEach((s) => {
      if (s.departments?.code) set.add(s.departments.code);
      else if (s.departments?.name) set.add(s.departments.name);
    });
    return ['All', ...Array.from(set).sort()];
  }, [subjects]);

  const filtered = useMemo(() => {
    let result = subjects;
    if (selectedDept !== 'All') {
      result = result.filter(
        (s) => s.departments?.code === selectedDept || s.departments?.name === selectedDept
      );
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (s) => s.name.toLowerCase().includes(q) || (s.code?.toLowerCase().includes(q) ?? false)
      );
    }
    return result;
  }, [subjects, selectedDept, search]);

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <Screen>
        <SkeletonLoader height={44} style={{ marginBottom: spacing.md, borderRadius: radius.full }} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
          <View style={{ flexDirection: 'row', gap: spacing.sm }}>
            {[1, 2, 3].map((i) => (
              <SkeletonLoader key={i} width={72} height={32} borderRadius={radius.full} />
            ))}
          </View>
        </ScrollView>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <GlassCard key={i} style={{ flexBasis: '48%', padding: spacing.lg, alignItems: 'center' }}>
              <CardSkeleton />
            </GlassCard>
          ))}
        </View>
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen>
        <EmptyState icon="alert-circle-outline" title="Failed to load subjects" message={error} actionLabel="Retry" onAction={refetch} />
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ gap: spacing.md }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} colors={[colors.primary]} />}
        contentContainerStyle={{ paddingBottom: spacing.xl }}
        ListHeaderComponent={
          <>
            <SearchBar value={search} onChangeText={setSearch} placeholder="Search subjects..." style={{ marginBottom: spacing.md }} />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
              <View style={{ flexDirection: 'row', gap: spacing.sm, paddingRight: spacing.lg }}>
                {departments.map((dept) => (
                  <Chip key={dept} label={dept} selected={selectedDept === dept} onPress={() => setSelectedDept(dept)} />
                ))}
              </View>
            </ScrollView>
            <SectionHeader title={filtered.length === 1 ? '1 subject' : `${filtered.length} subjects`} style={{ marginBottom: spacing.md }} />
          </>
        }
        renderItem={({ item, index }) => (
          <Animated.View entering={FadeInDown.delay(50 + index * 55).duration(380)} style={{ flex: 1 }}>
            <Pressable
              onPress={() => router.push({ pathname: '/academic/notes' as never, params: { subjectId: item.id, subjectName: item.name } } as never)}
              style={({ pressed }) => [{ opacity: pressed ? 0.96 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] }]}
            >
              <GlassCard style={styles.card}>
                <View style={[styles.iconCircle, { backgroundColor: withAlpha(colors.primary, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.primary, isDark ? 0.22 : 0.14) }]}>
                  <Ionicons name="book-outline" size={24} color={colors.primary} />
                </View>
                <Text style={[typography.bodyMedium, { color: colors.text, textAlign: 'center' }]} numberOfLines={2}>
                  {item.name}
                </Text>
                {item.code ? (
                  <Badge label={item.code} color={colors.primary} style={{ marginTop: spacing.xs }} />
                ) : null}
                {item.departments ? (
                  <Text style={[typography.caption, { color: colors.textTertiary, marginTop: spacing.xs, textAlign: 'center' }]} numberOfLines={1}>
                    {item.departments.code || item.departments.name}
                  </Text>
                ) : null}
              </GlassCard>
            </Pressable>
          </Animated.View>
        )}
        ListEmptyComponent={<EmptyState icon="school-outline" title="No subjects found" message="Try a different search or filter" />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  iconCircle: {
    width: 52,
    height: 52,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
    borderWidth: 1,
  },
  card: {
    flex: 1,
    marginBottom: spacing.md,
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.md,
    gap: 2,
  },
});
