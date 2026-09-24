import { useState } from 'react';
import { View, Text, Alert, FlatList, RefreshControl, TouchableOpacity } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, Button } from '../../ui';
import { Avatar } from '../../Avatar';
import { Badge } from '../../Badge';
import { EmptyState } from '../../EmptyState';
import { SkeletonLoader } from '../../SkeletonLoader';
import { useAppTheme, typography, spacing, radius } from '../../theme';
import { usePlacementDrives, useApplyToDrive } from '../../../hooks/placement';
import { useAuthStore } from '../../../stores/authStore';
import type { PlacementDrive } from '../../../lib/types';
import { styles } from './styles';

export function CampusPlacementSection() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const isPlacementCoord = profile?.role === 'placement_coordinator';
  const { drives, loading, refresh } = usePlacementDrives();
  const { apply } = useApplyToDrive();
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const handleApply = async (driveId: string) => {
    Alert.alert('Apply', 'Are you sure you want to apply?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Apply',
        onPress: async () => {
          setApplyingId(driveId);
          try {
            await apply(driveId);
            Alert.alert('Success', 'Application submitted!');
            refresh();
          } catch (e) {
            Alert.alert('Error', e instanceof Error ? e.message : 'Failed to apply');
          } finally {
            setApplyingId(null);
          }
        },
      },
    ]);
  };

  const renderDrive = ({ item }: { item: PlacementDrive }) => (
    <Card style={styles.card}>
      <View style={[styles.rowAlign, { marginBottom: spacing.sm }]}>
        {item.companies?.logo_url ? (
          <Avatar uri={item.companies.logo_url} size={40} />
        ) : (
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: colors.primaryLight,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ ...typography.body, color: colors.primary, fontWeight: '700' }}>
              {item.companies?.name?.[0]}
            </Text>
          </View>
        )}
        <View style={{ marginLeft: spacing.sm, flex: 1 }}>
          <Text style={{ ...typography.body, fontWeight: '600', color: colors.text }}>
            {item.companies?.name}
          </Text>
          <Text style={{ ...typography.caption, color: colors.textSecondary }}>
            {item.companies?.ctc_min && item.companies?.ctc_max
              ? `${(item.companies.ctc_min / 100000).toFixed(1)} - ${(item.companies.ctc_max / 100000).toFixed(1)} LPA`
              : 'CTC TBD'}
          </Text>
        </View>
        <Badge
          label={item.status}
          color={
            item.status === 'scheduled'
              ? colors.info
              : item.status === 'completed'
                ? colors.success
                : colors.textTertiary
          }
        />
      </View>
      <View style={styles.rowBetween}>
        <View>
          <Text style={{ ...typography.caption, color: colors.textSecondary }}>
            Drive: {item.drive_date}
          </Text>
          {item.venue && (
            <Text style={{ ...typography.caption, color: colors.textSecondary }}>
              Venue: {item.venue}
            </Text>
          )}
        </View>
        {!isPlacementCoord && item.status === 'scheduled' && (
          <Button
            title="Apply"
            onPress={() => handleApply(item.id)}
            disabled={applyingId === item.id}
            loading={applyingId === item.id}
            size="sm"
          />
        )}
      </View>
    </Card>
  );

  return (
    <View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.md }}>
        <Text style={{ ...typography.bodyMedium, color: colors.text }}>Placement Drives</Text>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <TouchableOpacity onPress={() => router.push('/placement' as any)}><Text style={{ ...typography.captionMedium, color: colors.primary }}>Dashboard</Text></TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/placement/drives' as any)}><Text style={{ ...typography.captionMedium, color: colors.primary }}>View All</Text></TouchableOpacity>
        </View>
      </View>
      {loading ? (
        <View style={{ gap: spacing.sm }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <SkeletonLoader key={i} width="100%" height={80} borderRadius={radius.lg} />
          ))}
        </View>
      ) : drives.length === 0 ? (
        <EmptyState
          icon="briefcase-outline"
          title="No placement drives"
          message="Check back later for upcoming drives"
        />
      ) : (
        <FlatList
          data={drives}
          keyExtractor={(item) => item.id}
          renderItem={renderDrive}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
          scrollEnabled={false}
        />
      )}
    </View>
  );
}