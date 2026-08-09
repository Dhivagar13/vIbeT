import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  FlatList,
  Text,
  RefreshControl,
  View,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { itemsApi } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { Screen, Card } from '../../components/ui';
import { Badge } from '../../components/Badge';
import { Avatar } from '../../components/Avatar';
import { SearchBar } from '../../components/SearchBar';
import { EmptyState } from '../../components/EmptyState';
import { CardSkeleton } from '../../components/SkeletonLoader';
import { Chip } from '../../components/Chip';
import { useAppTheme } from '../../app/_layout';
import { spacing, radius, typography } from '../../components/theme';
import type { DimensionValue } from 'react-native';

interface ItemRow {
  id: string;
  title: string;
  type: string;
  created_at: string;
  profiles?: {
    full_name: string | null;
    username: string | null;
    avatar_url: string | null;
  } | null;
}

function getTypeBadgeColor(type: string, c: { primary: string; warning: string; success: string; textSecondary: string }): string {
  switch (type) {
    case 'note': return c.primary;
    case 'question_paper': return c.warning;
    case 'announcement': return c.success;
    default: return c.textSecondary;
  }
}

const CATEGORIES = ['All', 'Notes', 'Papers', 'Announcements'] as const;

const CATEGORY_MAP: Record<string, string> = {
  All: 'all',
  Notes: 'note',
  Papers: 'question_paper',
  Announcements: 'announcement',
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const [items, setItems] = useState<ItemRow[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');

  const fetchItems = useCallback(async () => {
    try {
      const data = await itemsApi.list();
      setItems(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchItems();
    setRefreshing(false);
  };

  const filteredItems = useMemo(() => {
    let result = items;

    const categoryType = CATEGORY_MAP[selectedCategory];
    if (categoryType !== 'all') {
      result = result.filter((item) => item.type === categoryType);
    }

    if (search.trim()) {
      const query = search.toLowerCase();
      result = result.filter(
        (item) =>
          item.title.toLowerCase().includes(query) ||
          (item.profiles?.full_name?.toLowerCase().includes(query) ?? false) ||
          (item.profiles?.username?.toLowerCase().includes(query) ?? false),
      );
    }

    return result;
  }, [items, selectedCategory, search]);

  const displayName = profile?.full_name?.split(' ')[0] || profile?.username || '';

  if (loading) {
    return (
      <Screen>
        <View style={styles.greetingRow}>
          <View style={{ flex: 1 }}>
            <SkeletonLine width={180} height={24} />
            <SkeletonLine width={120} height={14} style={{ marginTop: spacing.xs }} />
          </View>
          <SkeletonCircle size={44} />
        </View>
        <SkeletonLine height={44} style={{ marginBottom: spacing.lg }} />
        <View style={styles.chipRow}>
          {CATEGORIES.map((cat) => (
            <SkeletonLine key={cat} width={72} height={32} borderRadius={radius.full} />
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

  return (
    <Screen>
      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListHeaderComponent={
          <>
            {/* Greeting Header */}
            <View style={styles.greetingRow}>
              <View style={{ flex: 1 }}>
                <Text
                  style={[
                    typography.heading,
                    { color: colors.text },
                  ]}
                >
                  {getGreeting()}
                </Text>
                {displayName ? (
                  <Text
                    style={[
                      typography.body,
                      { color: colors.textSecondary, marginTop: spacing.xs },
                    ]}
                  >
                    {displayName}
                  </Text>
                ) : null}
              </View>
              <Avatar
                uri={profile?.avatar_url}
                name={profile?.full_name || profile?.username}
                size={44}
              />
            </View>

            {/* Search */}
            <SearchBar
              value={search}
              onChangeText={setSearch}
              placeholder="Search notes, papers..."
              style={{ marginBottom: spacing.lg }}
            />

            {/* Category Chips */}
            <FlatList
              data={CATEGORIES}
              horizontal
              showsHorizontalScrollIndicator={false}
              keyExtractor={(cat) => cat}
              contentContainerStyle={styles.chipRow}
              renderItem={({ item: cat }) => (
                <Chip
                  label={cat}
                  selected={selectedCategory === cat}
                  onPress={() => setSelectedCategory(cat)}
                />
              )}
              style={{ marginBottom: spacing.lg }}
            />
          </>
        }
        renderItem={({ item }) => {
          const authorName =
            item.profiles?.full_name ||
            item.profiles?.username ||
            'Unknown';
          const badgeColor = getTypeBadgeColor(item.type, colors);
          return (
            <Card
              style={{ marginBottom: spacing.md, borderLeftColor: badgeColor, borderLeftWidth: 2 }}
              onPress={() => router.push(`/item/${item.id}`)}
            >
              <View style={styles.cardHeader}>
                <Text
                  style={[typography.bodyMedium, { color: colors.text, flex: 1, marginRight: spacing.sm }]}
                  numberOfLines={1}
                >
                  {item.title}
                </Text>
                <Badge label={item.type} color={badgeColor} />
              </View>
              <View style={styles.cardMeta}>
                <View style={styles.authorRow}>
                  <Avatar
                    uri={item.profiles?.avatar_url}
                    name={authorName}
                    size={18}
                  />
                  <Text
                    style={[
                      typography.caption,
                      { color: colors.textSecondary, marginLeft: spacing.xs },
                    ]}
                  >
                    {authorName}
                  </Text>
                </View>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>
                  {new Date(item.created_at).toLocaleDateString()}
                </Text>
              </View>
            </Card>
          );
        }}
        ListEmptyComponent={
          <EmptyState
            icon="document-text-outline"
            title="No items yet"
            message="Create your first note to get started"
            actionLabel="Create"
            onAction={() => router.push('/create')}
          />
        }
      />
    </Screen>
  );
}

// ---- Inline skeleton primitives ----
import { SkeletonLoader } from '../../components/SkeletonLoader';

function SkeletonLine({
  width,
  height,
  borderRadius,
  style,
}: {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
  style?: object;
}) {
  return (
    <SkeletonLoader
      width={width}
      height={height}
      borderRadius={borderRadius}
      style={style}
    />
  );
}

function SkeletonCircle({ size, style }: { size: number; style?: object }) {
  return (
    <SkeletonLoader
      width={size}
      height={size}
      borderRadius={size / 2}
      style={style}
    />
  );
}

const styles = StyleSheet.create({
  greetingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xl,
  },
  chipRow: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  card: {
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});
