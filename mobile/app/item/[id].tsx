import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Text, View, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { itemsApi } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme } from '../../components/theme';
import { Screen, Card, Button } from '../../components/ui';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { spacing, typography } from '../../components/theme';

interface ItemDetail {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  type: string;
  created_at: string;
  updated_at: string;
  profiles?: { full_name: string | null; username: string | null } | null;
}

function getTypeBadgeColor(type: string, colors: { primary: string; success: string; warning: string; info: string }) {
  switch (type) {
    case 'note': return colors.primary;
    case 'question_paper': return colors.warning;
    case 'announcement': return colors.success;
    default: return colors.info;
  }
}

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const [item, setItem] = useState<ItemDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!id) return;
    itemsApi.get(id).then(setItem).catch((err) => setError(err.message));
  }, [id]);

  const isOwner = user && item && user.id === item.user_id;

  const handleDelete = () => {
    if (!item) return;
    Alert.alert('Delete Item', 'Are you sure?', [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await itemsApi.remove(item.id);
            Alert.alert('Deleted', 'Item removed');
          } catch {
            Alert.alert('Error', 'Failed to delete item');
          }
        },
      },
    ]);
  };

  // Loading state
  if (!item && !error) {
    return (
      <Screen>
        <Card>
          <SkeletonLoader height={20} width="30%" />
          <SkeletonLoader height={28} width="80%" style={{ marginTop: spacing.md }} />
          <SkeletonLoader height={16} width="100%" style={{ marginTop: spacing.lg }} />
          <SkeletonLoader height={16} width="70%" style={{ marginTop: spacing.sm }} />
          <View style={styles.skeletonAuthor}>
            <SkeletonLoader height={24} width={24} borderRadius={12} />
            <SkeletonLoader height={14} width="40%" />
          </View>
          <SkeletonLoader height={14} width="35%" style={{ marginTop: spacing.lg }} />
        </Card>
      </Screen>
    );
  }

  // Error state
  if (error) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text
          style={[
            typography.body,
            { color: colors.error, marginTop: spacing.md, textAlign: 'center' },
          ]}
        >
          {error}
        </Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Card style={styles.mainCard}>
        {/* Type Badge */}
        <Badge
          label={item!.type}
          color={getTypeBadgeColor(item!.type, colors)}
        />

        {/* Title */}
        <Text
          style={[
            typography.heading,
            { color: colors.text, marginTop: spacing.md },
          ]}
        >
          {item!.title}
        </Text>

        {/* Description */}
        {item!.description ? (
          <Text
            style={[
              typography.body,
              { color: colors.textSecondary, marginTop: spacing.md },
            ]}
          >
            {item!.description}
          </Text>
        ) : null}

        {/* Divider */}
        <View
          style={[
            styles.divider,
            { backgroundColor: colors.divider, marginTop: spacing.lg },
          ]}
        />

        {/* Author */}
        {item!.profiles ? (
          <View style={styles.authorRow}>
            <Avatar
              name={item!.profiles.full_name || item!.profiles.username}
              size={24}
            />
            <Text
              style={[typography.captionMedium, { color: colors.textSecondary }]}
            >
              {item!.profiles.full_name || item!.profiles.username || 'Unknown'}
            </Text>
          </View>
        ) : null}

        {/* Dates */}
        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={14} color={colors.textTertiary} />
          <Text style={[typography.caption, { color: colors.textTertiary }]}>
            Created {new Date(item!.created_at).toLocaleDateString()}
          </Text>
        </View>
        {item!.updated_at !== item!.created_at ? (
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={14} color={colors.textTertiary} />
            <Text style={[typography.caption, { color: colors.textTertiary }]}>
              Updated {new Date(item!.updated_at).toLocaleDateString()}
            </Text>
          </View>
        ) : null}
      </Card>

      {/* Owner Actions */}
      {isOwner ? (
        <Card style={styles.actionsCard}>
          <Button
            title="Delete Item"
            variant="danger"
            size="md"
            fullWidth
            icon="trash-outline"
            onPress={handleDelete}
          />
        </Card>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  mainCard: {
    gap: spacing.xs,
  },
  skeletonAuthor: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.lg,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: spacing.sm,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  actionsCard: {
    marginTop: spacing.lg,
  },
});
