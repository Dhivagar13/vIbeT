import { useEffect, useState, useCallback } from 'react';
import { FlatList, Text, RefreshControl, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { itemsApi } from '../../lib/api';
import { Screen, Card } from '../../components/ui';
import { colors } from '../../components/theme';

interface ItemRow {
  id: string;
  title: string;
  type: string;
  created_at: string;
  profiles?: { full_name: string | null; username: string | null } | null;
}

const TYPE_BADGE_COLOR: Record<string, string> = {
  note: '#6366f1',
  question_paper: '#F59E0B',
  announcement: '#10B981',
};

export default function HomeScreen() {
  const router = useRouter();
  const [items, setItems] = useState<ItemRow[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      const data = await itemsApi.list();
      setItems(data);
    } catch {
      // silent
    }
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchItems(); }, [fetchItems]);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchItems();
    setRefreshing(false);
  };

  return (
    <Screen>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        renderItem={({ item }) => {
          const authorName = item.profiles?.full_name || item.profiles?.username || 'Unknown';
          const badgeColor = TYPE_BADGE_COLOR[item.type] || colors.textSecondary;
          return (
            <TouchableOpacity onPress={() => router.push(`/item/${item.id}`)}>
              <Card style={styles.card}>
                <View style={styles.cardHeader}>
                  <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
                  <View style={[styles.badge, { backgroundColor: badgeColor }]}>
                    <Text style={styles.badgeText}>{item.type}</Text>
                  </View>
                </View>
                <View style={styles.cardMeta}>
                  <Text style={styles.author}>{authorName}</Text>
                  <Text style={styles.date}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </Text>
                </View>
              </Card>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.empty}>No items yet</Text>
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: 12 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 16, fontWeight: '600', color: colors.text, flex: 1, marginRight: 8 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6 },
  badgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '600' },
  cardMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  author: { fontSize: 13, color: colors.textSecondary },
  date: { fontSize: 13, color: colors.textSecondary },
  empty: { textAlign: 'center', color: colors.textSecondary, marginTop: 40 },
});
