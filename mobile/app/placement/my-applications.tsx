import { useState } from 'react';
import { View, Text, FlatList, RefreshControl, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card } from '../../components/ui';
import { Badge } from '../../components/Badge';
import { Avatar } from '../../components/Avatar';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader, CardSkeleton } from '../../components/SkeletonLoader';
import { useAppTheme, typography, spacing } from '../../components/theme';
import { useMyApplications } from '../../hooks/placement';

function statusColor(status: string, colors: ReturnType<typeof useAppTheme>['colors']) {
  switch (status) {
    case 'applied': return colors.info;
    case 'shortlisted': return colors.warning;
    case 'interviewed': return colors.accent;
    case 'selected': return colors.success;
    case 'rejected': return colors.error;
    case 'withdrawn': return colors.textTertiary;
    default: return colors.textTertiary;
  }
}

export default function MyApplicationsScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { applications, loading, error, refresh } = useMyApplications();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = async () => {
    setRefreshing(true);
    await refresh();
    setRefreshing(false);
  };

  if (loading) {
    return (
      <Screen>
        {[1, 2, 3].map((i) => <Card key={i} style={{ marginBottom: spacing.md }}><CardSkeleton /></Card>)}
        <SkeletonLoader height={16} width="50%" style={{ marginTop: spacing.md }} />
      </Screen>
    );
  }

  if (error) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>{error}</Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={applications}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        ListHeaderComponent={<Text style={[typography.caption, { color: colors.textSecondary, marginBottom: spacing.md }]}>{applications.length} application{applications.length !== 1 ? 's' : ''}</Text>}
        renderItem={({ item }) => {
          const drive = item.placement_drives;
          return (
            <Card style={{ marginBottom: spacing.md }} onPress={() => drive?.id && router.push(`/placement/drives/${drive.id}` as any)}>
              <View style={styles.row}>
                {drive?.companies?.logo_url ? <Avatar uri={drive.companies.logo_url} size={40} /> : (
                  <View style={[styles.fallback, { backgroundColor: colors.primaryLight }]}>
                    <Text style={{ color: colors.textInverse, fontWeight: '700' }}>{drive?.companies?.name?.[0] || '?'}</Text>
                  </View>
                )}
                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{drive?.companies?.name || 'Company'}</Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>{drive?.drive_date || ''}{drive?.venue ? ` - ${drive.venue}` : ''}</Text>
                </View>
                <Badge label={item.status} color={statusColor(item.status, colors)} />
              </View>
              <View style={styles.footer}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                  <Ionicons name="time-outline" size={14} color={colors.textTertiary} />
                  <Text style={[typography.caption, { color: colors.textTertiary }]}>Applied {item.applied_at ? new Date(item.applied_at).toLocaleDateString() : '-'}</Text>
                </View>
                {drive?.id ? <Text style={[typography.captionMedium, { color: colors.primary }]}>View drive</Text> : null}
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={<EmptyState icon="document-text-outline" title="No applications yet" message="Apply to placement drives to see them here" actionLabel="Browse Drives" onAction={() => router.push('/placement/drives' as any)} />}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  row: { flexDirection: 'row', alignItems: 'center' },
  fallback: { width: 40, height: 40, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: spacing.sm },
});
