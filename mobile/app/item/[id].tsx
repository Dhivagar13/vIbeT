import { useEffect, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Text, Alert, StyleSheet } from 'react-native';
import { itemsApi } from '../../lib/api';
import { useAuthStore } from '../../stores/authStore';
import { Screen, Card, Button } from '../../components/ui';
import { colors } from '../../components/theme';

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

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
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

  if (error) {
    return (
      <Screen>
        <Text style={{ color: colors.error, textAlign: 'center', marginTop: 40 }}>{error}</Text>
      </Screen>
    );
  }

  if (!item) {
    return (
      <Screen>
        <Text style={{ textAlign: 'center', color: colors.textSecondary, marginTop: 40 }}>
          Loading...
        </Text>
      </Screen>
    );
  }

  return (
    <Screen>
      <Card>
        <Text style={styles.title}>{item.title}</Text>
        <Text style={styles.type}>Type: {item.type}</Text>
        {item.description && (
          <Text style={styles.desc}>{item.description}</Text>
        )}
        {item.profiles && (
          <Text style={styles.author}>
            By {item.profiles.full_name || item.profiles.username || 'Unknown'}
          </Text>
        )}
        <Text style={styles.date}>
          Created: {new Date(item.created_at).toLocaleDateString()}
        </Text>
        {item.updated_at !== item.created_at && (
          <Text style={styles.date}>
            Updated: {new Date(item.updated_at).toLocaleDateString()}
          </Text>
        )}
      </Card>

      {isOwner && (
        <Card style={styles.actions}>
          <Button title="Delete" variant="ghost" onPress={handleDelete} />
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 20, fontWeight: '700', color: colors.text },
  type: { fontSize: 14, color: colors.primary, fontWeight: '500', marginTop: 6 },
  desc: { fontSize: 15, color: colors.textSecondary, marginTop: 8 },
  author: { fontSize: 13, color: colors.textSecondary, marginTop: 12 },
  date: { fontSize: 13, color: colors.textSecondary, marginTop: 4 },
  actions: { marginTop: 16 },
});
