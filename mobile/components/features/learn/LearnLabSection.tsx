import { View, FlatList, Text, RefreshControl, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { hrefs } from '../../../lib/routing';
import { Card } from '../../ui';
import { Avatar } from '../../Avatar';
import { Badge } from '../../Badge';
import { EmptyState } from '../../EmptyState';
import { SkeletonLoader } from '../../SkeletonLoader';
import { useAppTheme, typography, spacing } from '../../theme';
import { useLabSessions } from '../../../hooks/lab';
import { useAuthStore } from '../../../stores/authStore';
import type { LabSession } from '../../../lib/types';
import { styles } from './styles';

export function LearnLabSection() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const isLabCoord = (profile?.role as string) === 'lab_coordinator';
  const { sessions, loading, refresh } = useLabSessions(
    isLabCoord ? { lab_coordinator_id: profile?.id } : undefined,
  );

  const statusColor = (status: LabSession['status']) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'ongoing':
        return colors.warning;
      case 'cancelled':
        return colors.error;
      default:
        return colors.primary;
    }
  };

  const renderSession = ({ item }: { item: LabSession }) => (
    <TouchableOpacity activeOpacity={0.7} onPress={() => router.push(hrefs.lab(item.id))}>
      <Card glass style={{ ...styles.labCard, borderColor: colors.border }}>
        <View style={styles.labCardHeader}>
          <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
            <Ionicons name="flask-outline" size={18} color={colors.primary} />
            <Text
              style={[typography.body, { fontWeight: '600', color: colors.text, marginLeft: 6, flex: 1 }]}
              numberOfLines={1}
            >
              {item.subjects?.name}
            </Text>
          </View>
          <Badge label={item.status} color={statusColor(item.status)} />
        </View>

        {item.experiment_name && (
          <Text style={[typography.body, { color: colors.text, marginBottom: 4 }]} numberOfLines={2}>
            {item.experiment_name}
          </Text>
        )}

        <View style={styles.labInfoRow}>
          <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
          <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]}>
            Lab {item.lab_number}
          </Text>
          <View style={{ flex: 1 }} />
          <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
          <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]}>
            {item.session_date}
          </Text>
        </View>

        <View style={styles.labInfoRow}>
          <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
          <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]}>
            {item.start_time} - {item.end_time}
          </Text>
          <View style={{ flex: 1 }} />
          <Ionicons name="chevron-forward" size={14} color={colors.textTertiary} />
        </View>

        {item.profiles && (
          <View style={[styles.labInfoRow, { marginTop: spacing.xs }]}>
            <Avatar name={item.profiles.full_name} size={16} />
            <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]}>
              {item.profiles.full_name}
            </Text>
          </View>
        )}
      </Card>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1 }}>
      {loading ? (
        <View style={{ gap: spacing.sm }}>
          {[1, 2, 3].map((i) => (
            <Card key={i} style={{ padding: spacing.md }}>
              <SkeletonLoader height={14} width="70%" />
              <SkeletonLoader height={12} width="50%" style={{ marginTop: spacing.sm }} />
              <SkeletonLoader height={12} width="40%" style={{ marginTop: spacing.xs }} />
            </Card>
          ))}
        </View>
      ) : sessions.length === 0 ? (
        <EmptyState
          icon="flask-outline"
          title="No lab sessions"
          message="No lab sessions scheduled yet"
        />
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(item) => item.id}
          renderItem={renderSession}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
          contentContainerStyle={{ paddingBottom: 110 }}
        />
      )}
    </View>
  );
}
