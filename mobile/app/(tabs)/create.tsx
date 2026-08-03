import { useState } from 'react';
import { Alert, Text, TouchableOpacity, View, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { itemsApi } from '../../lib/api';
import { Screen, Input, Button } from '../../components/ui';
import { colors } from '../../components/theme';

const ITEM_TYPES = ['note', 'question_paper', 'announcement'] as const;

export default function CreateScreen() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<string>('note');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    setLoading(true);
    try {
      await itemsApi.create({
        title: title.trim(),
        description: description.trim() || undefined,
        type,
      });
      setTitle('');
      setDescription('');
      setType('note');
      Alert.alert('Success', 'Item created!');
      router.push('/');
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to create');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <Input label="Title" value={title} onChangeText={setTitle} placeholder="Enter title" />
      <Input
        label="Description"
        value={description}
        onChangeText={setDescription}
        placeholder="Enter description (optional)"
        multiline
        numberOfLines={4}
        style={{ textAlignVertical: 'top' }}
      />
      <Text style={styles.label}>Type</Text>
      <View style={styles.pickerRow}>
        {ITEM_TYPES.map((t) => (
          <TouchableOpacity
            key={t}
            style={[styles.pickerItem, type === t && styles.pickerActive]}
            onPress={() => setType(t)}
          >
            <Text style={[styles.pickerText, type === t && styles.pickerTextActive]}>
              {t.replace('_', ' ')}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      <Button title="Create Item" onPress={handleSubmit} loading={loading} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 14, fontWeight: '500', color: colors.text, marginBottom: 6 },
  pickerRow: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  pickerItem: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    alignItems: 'center',
  },
  pickerActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  pickerText: { fontSize: 13, color: colors.text, textTransform: 'capitalize' },
  pickerTextActive: { color: '#FFFFFF', fontWeight: '600' },
});
