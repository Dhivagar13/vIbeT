import { useState, useCallback, useEffect } from 'react';
import { FlatList, Text, View, Alert, ScrollView, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useDepartments } from '../../../hooks/admin';
import { staffApi, adminExtendedApi } from '../../../lib/api';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button, Input } from '../../../components/ui';
import { Badge } from '../../../components/Badge';
import { Avatar } from '../../../components/Avatar';
import { Chip } from '../../../components/Chip';
import { EmptyState } from '../../../components/EmptyState';
import { SegmentedControl } from '../../../components/SegmentedControl';
import { CardSkeleton } from '../../../components/SkeletonLoader';
import { useAppTheme } from '../../../components/theme';
import { spacing, typography } from '../../../components/theme';

type Priority = 'low' | 'normal' | 'high' | 'urgent';

const PRIORITIES: Priority[] = ['low', 'normal', 'high', 'urgent'];

interface Announcement {
  id: string;
  title: string;
  body: string | null;
  category: string | null;
  priority: Priority;
  department_id: string | null;
  created_at: string;
  profiles?: { full_name: string | null; username: string | null } | null;
}

export default function AnnouncementsScreen() {
  return (
    <RequireRole roles={['admin']}>
      <AnnouncementsContent />
    </RequireRole>
  );
}

function AnnouncementsContent() {
  const { colors } = useAppTheme();
  const { departments } = useDepartments();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  // Form state
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [priority, setPriority] = useState<Priority>('normal');
  const [category, setCategory] = useState('');
  const [selectedDeptId, setSelectedDeptId] = useState<string | null>(null);
  const [posting, setPosting] = useState(false);

  const fetchAnnouncements = useCallback(async () => {
    try {
      setLoading(true);
      const result = await adminExtendedApi.listAllAnnouncements();
      setAnnouncements(result as Announcement[]);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAnnouncements(); }, [fetchAnnouncements]);

  const handlePost = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    try {
      setPosting(true);
      await staffApi.createAnnouncement({
        title: title.trim(),
        body: body.trim() || undefined,
        priority,
        category: category.trim() || undefined,
        department_id: selectedDeptId ?? undefined,
      });
      Alert.alert('Success', 'Announcement posted');
      setTitle('');
      setBody('');
      setPriority('normal');
      setCategory('');
      setSelectedDeptId(null);
      fetchAnnouncements();
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'Failed to post announcement');
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = (id: string, announcementTitle: string) => {
    Alert.alert('Delete Announcement', `Delete "${announcementTitle}"?`, [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminExtendedApi.deleteAnnouncement(id);
            fetchAnnouncements();
          } catch {
            Alert.alert('Error', 'Failed to delete announcement');
          }
        },
      },
    ]);
  };

  const priorityColor = (p: Priority) =>
    p === 'urgent' ? colors.error
    : p === 'high' ? colors.warning
    : p === 'low' ? colors.info
    : colors.textSecondary;

  return (
    <Screen>
      <FlatList
        data={announcements}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <>
            {/* New Announcement Form */}
            <Card style={styles.formCard}>
              <Text style={[typography.subtitle, { color: colors.text, marginBottom: spacing.lg }]}>
                New Announcement
              </Text>

              <Input
                label="Title"
                value={title}
                onChangeText={setTitle}
                placeholder="Announcement title"
                leftIcon="megaphone"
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
                options={PRIORITIES}
                selected={priority}
                onSelect={(v) => setPriority(v as Priority)}
                style={{ marginBottom: spacing.lg }}
              />

              <Input
                label="Category"
                value={category}
                onChangeText={setCategory}
                placeholder="Category (optional)"
                leftIcon="pricetag"
              />

              {departments.length > 0 && (
                <View style={{ marginBottom: spacing.lg }}>
                  <Text style={[typography.bodyMedium, { color: colors.text, marginBottom: spacing.sm }]}>
                    Department (optional)
                  </Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    {departments.map((dept) => (
                      <Chip
                        key={dept.id}
                        label={dept.name}
                        selected={selectedDeptId === dept.id}
                        onPress={() => setSelectedDeptId(selectedDeptId === dept.id ? null : dept.id)}
                        style={{ marginRight: spacing.sm }}
                      />
                    ))}
                  </ScrollView>
                </View>
              )}

              <Button
                title="Post Announcement"
                onPress={handlePost}
                loading={posting}
                icon="send"
              />
            </Card>

            <View style={{ height: spacing.xl }} />

            <Text style={[typography.subtitle, { color: colors.textSecondary, marginBottom: spacing.lg }]}>
              Existing Announcements
            </Text>
          </>
        }
        renderItem={({ item }) => (
          <Card style={styles.announcementCard}>
            <View style={styles.announcementHeader}>
              <Text style={[typography.bodyMedium, { color: colors.text, flex: 1 }]} numberOfLines={1}>
                {item.title}
              </Text>
              <Badge label={item.priority} color={priorityColor(item.priority)} />
            </View>
            {item.body && (
              <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.sm }]} numberOfLines={2}>
                {item.body}
              </Text>
            )}
            <View style={styles.announcementMeta}>
              {item.category && <Badge label={item.category} color={colors.primaryLight} />}
              <View style={styles.metaRight}>
                <Avatar name={item.profiles?.full_name || item.profiles?.username} size={16} />
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {item.profiles?.full_name || item.profiles?.username || 'Unknown'}
                </Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>
                  {new Date(item.created_at).toLocaleDateString()}
                </Text>
              </View>
            </View>
            <Button
              title="Delete"
              variant="ghost"
              size="sm"
              onPress={() => handleDelete(item.id, item.title)}
              style={{ alignSelf: 'flex-end', marginTop: spacing.sm }}
            />
          </Card>
        )}
        ListEmptyComponent={
          loading ? (
            <View style={styles.skeletonList}>
              {[1, 2, 3].map((i) => (
                <Card key={i} style={styles.skeletonCard}><CardSkeleton /></Card>
              ))}
            </View>
          ) : (
            <EmptyState
              icon="megaphone-outline"
              title="No announcements"
              message="Post your first announcement above."
            />
          )
        }
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: spacing.xxxl,
  },
  formCard: {
    gap: spacing.xs,
  },
  announcementCard: {
    marginBottom: spacing.md,
  },
  announcementHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  announcementMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.md,
  },
  metaRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  skeletonList: {
    gap: spacing.md,
  },
  skeletonCard: {
    marginBottom: 0,
  },
});
