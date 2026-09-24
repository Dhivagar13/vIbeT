import { useEffect, useState, useCallback, useMemo } from 'react';
import {
  FlatList,
  Text,
  RefreshControl,
  View,
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { itemsApi } from '../../../lib/api';
import { Card } from '../../../components/ui';
import { Badge } from '../../../components/Badge';
import { Avatar } from '../../../components/Avatar';
import { SearchBar } from '../../../components/SearchBar';
import { EmptyState } from '../../../components/EmptyState';
import { CardSkeleton } from '../../../components/SkeletonLoader';
import { Chip } from '../../../components/Chip';
import { useAppTheme, spacing, radius, typography, withAlpha } from '../../../components/theme';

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

function getTypeBadgeColor(
  type: string,
  c: { primary: string; warning: string; success: string; textSecondary: string },
): string {
  switch (type) {
    case 'note':
      return c.primary;
    case 'question_paper':
      return c.warning;
    case 'announcement':
      return c.success;
    default:
      return c.textSecondary;
  }
}

function getTypeIcon(type: string): keyof typeof Ionicons.glyphMap {
  switch (type) {
    case 'note':
      return 'document-text-outline';
    case 'question_paper':
      return 'newspaper-outline';
    case 'announcement':
      return 'megaphone-outline';
    default:
      return 'bookmark-outline';
  }
}

const CATEGORIES = ['All', 'Notes', 'Papers', 'Announcements'] as const;

const CATEGORY_MAP: Record<string, string> = {
  All: 'all',
  Notes: 'note',
  Papers: 'question_paper',
  Announcements: 'announcement',
};

export function LearnMaterialsSection() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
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

  if (loading) {
    return (
      <View style={styles.container}>
        {[1, 2, 3].map((i) => (
          <Card key={i} style={{ marginBottom: spacing.md }}>
            <CardSkeleton />
          </Card>
        ))}
      </View>
    );
  }

  return (
    <FlatList
      data={filteredItems}
      keyExtractor={(item) => item.id}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
          colors={[colors.primary]}
        />
      }
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingBottom: 120 }}
      ListHeaderComponent={
        <View style={{ marginBottom: spacing.md }}>
          {/* Section Header */}
          <View style={styles.headerRow}>
            <Text style={[typography.subtitle, { color: colors.text }]}>
              Campus Study Materials
            </Text>
            <Text style={[typography.captionMedium, { color: colors.primary }]}>
              {filteredItems.length} items
            </Text>
          </View>

          {/* Search Bar */}
          <SearchBar
            value={search}
            onChangeText={setSearch}
            placeholder="Search notes, papers, syllabus..."
            style={{ marginBottom: spacing.md }}
          />

          {/* Category Filter Chips */}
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
          />
        </View>
      }
      renderItem={({ item }) => {
        const authorName =
          item.profiles?.full_name ||
          item.profiles?.username ||
          'Faculty';
        const badgeColor = getTypeBadgeColor(item.type, colors);
        const iconName = getTypeIcon(item.type);

        return (
          <Card
            glass
            style={[
              styles.feedCard,
              {
                borderLeftColor: badgeColor,
                borderLeftWidth: 3,
              },
            ]}
            onPress={() => router.push(`/item/${item.id}`)}
          >
            <View style={styles.cardHeader}>
              <View
                style={[
                  styles.typeIconWrap,
                  { backgroundColor: withAlpha(badgeColor, isDark ? 0.2 : 0.1) },
                ]}
              >
                <Ionicons name={iconName} size={18} color={badgeColor} />
              </View>
              <Text
                style={[
                  typography.bodyMedium,
                  { color: colors.text, flex: 1, marginHorizontal: spacing.sm },
                ]}
                numberOfLines={2}
              >
                {item.title}
              </Text>
              <Badge label={item.type.replace('_', ' ')} color={badgeColor} />
            </View>

            <View style={styles.cardMeta}>
              <View style={styles.authorRow}>
                <Avatar
                  uri={item.profiles?.avatar_url}
                  name={authorName}
                  size={22}
                />
                <Text
                  style={[
                    typography.caption,
                    { color: colors.textSecondary, marginLeft: spacing.xs },
                  ]}
                  numberOfLines={1}
                >
                  {authorName}
                </Text>
              </View>

              <Text style={[typography.caption, { color: colors.textTertiary }]}>
                {new Date(item.created_at).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })}
              </Text>
            </View>
          </Card>
        );
      }}
      ListEmptyComponent={
        <EmptyState
          icon="document-text-outline"
          title="No materials found"
          message={
            search
              ? 'No study materials match your search query.'
              : 'No notes or papers have been uploaded in this category yet.'
          }
        />
      }
    />
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: spacing.sm,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  chipRow: {
    gap: spacing.sm,
    paddingBottom: spacing.xs,
  },
  feedCard: {
    marginBottom: spacing.md,
    borderRadius: radius.xl,
    padding: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typeIconWrap: {
    width: 34,
    height: 34,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
    paddingTop: spacing.xs,
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
});
