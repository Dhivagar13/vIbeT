import { useEffect, useState, useCallback } from 'react';
import {
  FlatList,
  Text,
  View,
  Alert,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { staffApi } from '../../../lib/api';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button, Input } from '../../../components/ui';
import { Badge } from '../../../components/Badge';
import { EmptyState } from '../../../components/EmptyState';
import { SectionHeader } from '../../../components/SectionHeader';
import { SegmentedControl } from '../../../components/SegmentedControl';
import { CardSkeleton } from '../../../components/SkeletonLoader';
import { useAppTheme } from '../../../components/theme';
import { spacing, typography, withAlpha } from '../../../components/theme';
import type { Announcement } from '../../../lib/types';

const PRIORITY_OPTIONS = ['low', 'normal', 'high', 'urgent'];
const PRIORITY_COLORS: Record<string, string> = {};

function getPriorityColor(priority: string, colors: { textSecondary: string; warning: string; error: string; primary: string }): string {
  switch (priority) {
    case 'urgent': return colors.error;
    case 'high': return colors.warning;
    case 'normal': return colors.primary;
    default: return colors.textSecondary;
  }
}

export default function AnnouncementsScreen() {
  return (
    <RequireRole roles={['faculty']}>
      <AnnouncementsContent />
    </RequireRole>
  );
}

function AnnouncementsContent() {
  const { colors } = useAppTheme();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState('normal');
  const [category, setCategory] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchAnnouncements = useCallback(async () => {
    try {
      setLoading(true);
      const data = await staffApi.listMyAnnouncements();
      setAnnouncements(data);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const handlePost = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    try {
      setSubmitting(true);
      await staffApi.createAnnouncement({
        title: title.trim(),
        body: body.trim() || undefined,
        priority,
        category: category.trim() || undefined,
      });
      setTitle('');
      setBody('');
      setPriority('normal');
      setCategory('');
      setShowNew(false);
      fetchAnnouncements();
    } catch {
      Alert.alert('Error', 'Failed to post announcement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Announcement', 'Are you sure you want to delete this announcement?', [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await staffApi.deleteAnnouncement(id);
            fetchAnnouncements();
          } catch {
            Alert.alert('Error', 'Failed to delete announcement');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <Screen>
        <SectionHeader title="My Announcements" />
        <View style={styles.skeletonList}>
          {[1, 2, 3].map((i) => (
            <Card key={i} style={styles.skeletonCard}>
              <CardSkeleton />
            </Card>
          ))}
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <FlatList
        data={announcements}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            {/* New Announcement Toggle */}
            <TouchableOpacity
              style={[styles.newToggle, { backgroundColor: showNew ? withAlpha(colors.primaryLight, 0.2) : colors.surface, borderColor: colors.border }]}
              onPress={() => setShowNew(!showNew)}
              activeOpacity={0.7}
            >
              <Ionicons name={showNew ? 'remove-circle-outline' : 'add-circle-outline'} size={20} color={colors.primary} />
              <Text style={[typography.bodyMedium, { color: colors.primary, marginLeft: spacing.sm }]}>
                {showNew ? 'Cancel' : 'New Announcement'}
              </Text>
            </TouchableOpacity>

            {/* New Announcement Form */}
            {showNew && (
              <Card style={styles.formCard}>
                <Input
                  label="Title"
                  value={title}
                  onChangeText={setTitle}
                  placeholder="Announcement title"
                />
                <Input
                  label="Body"
                  value={body}
                  onChangeText={setBody}
                  placeholder="Announcement body (optional)"
                  multiline
                  numberOfLines={3}
                  style={{ minHeight: 80, textAlignVertical: 'top' }}
                />
                <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>
                  Priority
                </Text>
                <SegmentedControl
                  options={PRIORITY_OPTIONS}
                  selected={priority}
                  onSelect={setPriority}
                  style={{ marginBottom: spacing.lg }}
                />
                <Input
                  label="Category"
                  value={category}
                  onChangeText={setCategory}
                  placeholder="e.g. Academic, Event (optional)"
                />
                <Button
                  title="Post Announcement"
                  onPress={handlePost}
                  loading={submitting}
                  disabled={!title.trim()}
                  style={{ marginTop: spacing.sm }}
                />
              </Card>
            )}

            <SectionHeader title={`My Announcements (${announcements.length})`} />
          </>
        }
        renderItem={({ item }) => (
          <Card style={styles.announcementCard}>
            <View style={styles.announcementHeader}>
              <Text style={[typography.bodyMedium, { color: colors.text, flex: 1 }]} numberOfLines={2}>
                {item.title}
              </Text>
              <Badge label={item.priority} color={getPriorityColor(item.priority, colors)} />
            </View>
            {item.body ? (
              <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]} numberOfLines={3}>
                {item.body}
              </Text>
            ) : null}
            <View style={styles.announcementFooter}>
              {item.category ? (
                <Badge label={item.category} color={colors.info} />
              ) : null}
              <Text style={[typography.caption, { color: colors.textTertiary }]}>
                {new Date(item.created_at).toLocaleDateString()}
              </Text>
            </View>
            <View style={styles.announcementActions}>
              <Button
                title="Delete"
                variant="ghost"
                size="sm"
                icon="trash-outline"
                onPress={() => handleDelete(item.id)}
              />
            </View>
          </Card>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            icon="megaphone-outline"
            title="No announcements yet"
            message="Create your first announcement to reach students."
          />
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  skeletonList: {
    gap: spacing.md,
  },
  skeletonCard: {
    marginBottom: 0,
  },
  listContent: {
    gap: spacing.md,
  },
  newToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: spacing.md,
  },
  formCard: {
    marginBottom: spacing.md,
  },
  announcementCard: {
    gap: spacing.sm,
  },
  announcementHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
  },
  announcementFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  announcementActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: spacing.xs,
  },
});
