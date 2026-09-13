import { useMemo, useState } from 'react';
import { View, Text, FlatList, RefreshControl, TouchableOpacity, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Screen, Card } from '../../../components/ui';
import { SearchBar } from '../../../components/SearchBar';
import { Badge } from '../../../components/Badge';
import { Avatar } from '../../../components/Avatar';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonLoader, CardSkeleton } from '../../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius } from '../../../components/theme';
import { useCompanies, usePlacementDrives } from '../../../hooks/placement';
import { Ionicons } from '@expo/vector-icons';

export default function CompaniesScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { companies, loading: cLoading, refresh: cRefresh } = useCompanies();
  const { drives } = usePlacementDrives();
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const dedupedFromDrives = useMemo(() => {
    const map = new Map<string, { id: string; name: string; logo_url: string | null; ctc_min: number | null; ctc_max: number | null }>();
    drives.forEach((d) => {
      if (d.companies && !map.has(d.companies.id)) {
        map.set(d.companies.id, { id: d.companies.id, name: d.companies.name, logo_url: d.companies.logo_url || null, ctc_min: d.companies.ctc_min || null, ctc_max: d.companies.ctc_max || null });
      }
    });
    return Array.from(map.values());
  }, [drives]);

  const useDeduped = companies.length === 0 && dedupedFromDrives.length > 0;
  const list = useDeduped ? dedupedFromDrives : companies;

  const filtered = useMemo(() => {
    if (!search.trim()) return list;
    const q = search.toLowerCase();
    return list.filter((c) => c.name.toLowerCase().includes(q) || (c as unknown as { description?: string }).description?.toLowerCase().includes(q));
  }, [list, search]);

  const onRefresh = async () => {
    setRefreshing(true);
    await cRefresh();
    setRefreshing(false);
  };

  if (cLoading && companies.length === 0 && dedupedFromDrives.length === 0) {
    return (
      <Screen>
        <SkeletonLoader height={44} style={{ marginBottom: spacing.md }} />
        {[1, 2, 3].map((i) => <Card key={i} style={{ marginBottom: spacing.md }}><CardSkeleton /></Card>)}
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
            <SearchBar value={search} onChangeText={setSearch} placeholder="Search companies..." style={{ marginBottom: spacing.md }} />
            {useDeduped ? <Text style={[typography.caption, { color: colors.warning, marginBottom: spacing.sm }]}>Showing companies from placement drives</Text> : null}
            <Text style={[typography.caption, { color: colors.textSecondary, marginBottom: spacing.md }]}>{filtered.length} companies</Text>
          </>
        }
        renderItem={({ item }) => {
          const ctcLabel = item.ctc_min && item.ctc_max ? `${(item.ctc_min / 100000).toFixed(1)} - ${(item.ctc_max / 100000).toFixed(1)} LPA` : item.ctc_max ? `${(item.ctc_max / 100000).toFixed(1)} LPA` : null;
          const jobRoles = (item as unknown as { job_roles?: string[] }).job_roles;
          return (
            <Card style={{ marginBottom: spacing.md }} onPress={() => router.push(`/placement/companies/${item.id}` as any)}>
              <View style={styles.row}>
                {item.logo_url ? <Avatar uri={item.logo_url} size={44} /> : (
                  <View style={[styles.fallback, { backgroundColor: colors.primaryLight }]}>
                    <Text style={{ color: colors.textInverse, fontWeight: '700', fontSize: 16 }}>{item.name[0]}</Text>
                  </View>
                )}
                <View style={{ flex: 1, marginLeft: spacing.md }}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]}>{item.name}</Text>
                  {ctcLabel ? <Text style={[typography.caption, { color: colors.textSecondary }]}>{ctcLabel}</Text> : null}
                </View>
                <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
              </View>
              {jobRoles?.length ? (
                <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm, flexWrap: 'wrap' }}>
                  {jobRoles.slice(0, 3).map((r) => <Badge key={r} label={r} color={colors.primary} />)}
                </View>
              ) : null}
            </Card>
          );
        }}
        ListEmptyComponent={<EmptyState icon="business-outline" title="No companies found" message="Try a different search" />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  fallback: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
});
