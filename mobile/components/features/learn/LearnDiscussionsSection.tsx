import { useState } from 'react';
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
  TextInput,
  Modal,
  Pressable,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, Button } from '../../ui';
import { Avatar } from '../../Avatar';
import { Badge } from '../../Badge';
import { Chip } from '../../Chip';
import { EmptyState } from '../../EmptyState';
import { CardSkeleton } from '../../SkeletonLoader';
import { useAppTheme, typography, spacing, radius, neumorphicShadows } from '../../theme';
import { useDiscussionThreads, useCreateThread } from '../../../hooks/discussion';
import type { DiscussionThread } from '../../../lib/types';
import { styles } from './styles';

const DISCUSSION_CATEGORIES = ['all', 'general', 'academic', 'career', 'placement'];

export function LearnDiscussionsSection() {
  const { colors, isDark } = useAppTheme();
  const router = useRouter();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const { threads, loading, refresh } = useDiscussionThreads(
    selectedCategory === 'all' ? undefined : { category: selectedCategory },
  );
  const { create, loading: creating } = useCreateThread();
  const [showNew, setShowNew] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    try {
      await create({
        title: newTitle,
        body: newBody,
        category: selectedCategory === 'all' ? 'general' : selectedCategory,
      });
      setShowNew(false);
      setNewTitle('');
      setNewBody('');
      refresh();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to create discussion');
    }
  };

  const renderThread = ({ item }: { item: DiscussionThread }) => (
    <Pressable onPress={() => router.push(`/discussions/${item.id}`)}>
      <View
        style={[
          styles.threadCard,
          {
            backgroundColor: isDark ? colors.glassDark : colors.glassLight,
            borderColor: isDark ? colors.glassBorderDark : colors.glassBorderLight,
            borderWidth: 1,
            borderRadius: radius.md,
          },
          { borderColor: colors.border },
          item.is_pinned && { borderLeftWidth: 3, borderLeftColor: colors.primary },
        ]}
      >
        <View style={styles.threadBadges}>
          {item.is_pinned && (
            <Ionicons name="pin" size={14} color={colors.primary} style={{ marginRight: 4 }} />
          )}
          <Badge label={item.category} />
        </View>
        <Text style={[typography.body, { fontWeight: '600', color: colors.text, marginBottom: 4 }]} numberOfLines={2}>
          {item.title}
        </Text>
        {item.body && (
          <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={2}>
            {item.body}
          </Text>
        )}
        <View style={styles.threadMeta}>
          <Avatar uri={item.profiles?.avatar_url} size={18} />
          <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]}>
            {item.profiles?.full_name}
          </Text>
          <View style={{ flex: 1 }} />
          <Ionicons name="chatbubble-outline" size={14} color={colors.textSecondary} />
          <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4, marginRight: 8 }]}>
            {item.reply_count || 0}
          </Text>
          <Ionicons name="eye-outline" size={14} color={colors.textSecondary} />
          <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]}>
            {item.view_count}
          </Text>
        </View>
      </View>
    </Pressable>
  );

  return (
    <View style={{ flex: 1 }}>
      {/* Category chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
        {DISCUSSION_CATEGORIES.map((cat) => (
          <Chip
            key={cat}
            label={cat.charAt(0).toUpperCase() + cat.slice(1)}
            selected={selectedCategory === cat}
            onPress={() => setSelectedCategory(cat)}
            style={{ marginRight: spacing.sm }}
          />
        ))}
      </ScrollView>

      {/* Thread list */}
      {loading ? (
        <View style={{ gap: spacing.sm }}>
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} style={{ padding: spacing.md }}>
              <CardSkeleton />
            </Card>
          ))}
        </View>
      ) : threads.length === 0 ? (
        <EmptyState
          icon="chatbubbles-outline"
          title="No discussions yet"
          message="Be the first to start a discussion!"
          actionLabel="Start Discussion"
          onAction={() => setShowNew(true)}
        />
      ) : (
        <FlatList
          data={threads}
          keyExtractor={(item) => item.id}
          renderItem={renderThread}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
          contentContainerStyle={{ paddingBottom: 110 }}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }, neumorphicShadows.raised(isDark)]}
        onPress={() => setShowNew(true)}
      >
        <Ionicons name="add" size={28} color={colors.textInverse} />
      </TouchableOpacity>

      {/* New thread modal */}
      <Modal visible={showNew} animationType="slide" transparent>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.modalSheet, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[typography.subtitle, { color: colors.text }]}>New Discussion</Text>
              <Pressable onPress={() => setShowNew(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>
            <TextInput
              placeholder="Title"
              placeholderTextColor={colors.textTertiary}
              value={newTitle}
              onChangeText={setNewTitle}
              style={[
                styles.modalInput,
                { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface },
              ]}
            />
            <TextInput
              placeholder="What's on your mind?"
              placeholderTextColor={colors.textTertiary}
              value={newBody}
              onChangeText={setNewBody}
              multiline
              numberOfLines={4}
              style={[
                styles.modalInput,
                styles.modalTextarea,
                { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface },
              ]}
            />
            <Button
              title={creating ? 'Posting...' : 'Post Discussion'}
              onPress={handleCreate}
              disabled={creating || !newTitle.trim()}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}