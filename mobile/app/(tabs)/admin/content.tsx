import { useState, useEffect, useCallback } from 'react';
import { FlatList, Text, View, Alert, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { adminExtendedApi } from '../../../lib/api';
import { RequireRole } from '../../../components/RequireRole';
import { Screen, Card, Button } from '../../../components/ui';
import { Avatar } from '../../../components/Avatar';
import { Badge } from '../../../components/Badge';
import { EmptyState } from '../../../components/EmptyState';
import { SegmentedControl } from '../../../components/SegmentedControl';
import { CardSkeleton } from '../../../components/SkeletonLoader';
import { useAppTheme } from '../../../components/theme';
import { spacing, typography } from '../../../components/theme';

type Tab = 'Notes' | 'Papers' | 'Announcements' | 'Quizzes';

const TABS: Tab[] = ['Notes', 'Papers', 'Announcements', 'Quizzes'];

interface Author {
  full_name: string | null;
  username: string | null;
}

interface NoteItem {
  id: string;
  title: string;
  created_at: string;
  profiles?: Author | null;
}

interface PaperItem {
  id: string;
  title?: string;
  year: number;
  exam_type: string;
  created_at: string;
  profiles?: Author | null;
}

interface AnnouncementItem {
  id: string;
  title: string;
  body: string | null;
  priority: string;
  created_at: string;
  profiles?: Author | null;
}

interface QuizItem {
  id: string;
  title: string;
  questions: unknown[];
  created_at: string;
  profiles?: Author | null;
}

export default function ContentScreen() {
  return (
    <RequireRole roles={['admin']}>
      <ContentTabs />
    </RequireRole>
  );
}

function ContentTabs() {
  const { colors } = useAppTheme();
  const [activeTab, setActiveTab] = useState<Tab>('Notes');

  return (
    <Screen>
      <SegmentedControl
        options={TABS}
        selected={activeTab}
        onSelect={(v) => setActiveTab(v as Tab)}
        style={{ marginBottom: spacing.lg }}
      />

      {activeTab === 'Notes' && <NotesTab />}
      {activeTab === 'Papers' && <PapersTab />}
      {activeTab === 'Announcements' && <AnnouncementsTab />}
      {activeTab === 'Quizzes' && <QuizzesTab />}
    </Screen>
  );
}

// ---- Notes Tab ----
function NotesTab() {
  const { colors } = useAppTheme();
  const [data, setData] = useState<NoteItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const result = await adminExtendedApi.listAllNotes();
      setData(result as NoteItem[]);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = (id: string, title: string) => {
    Alert.alert('Delete Note', `Delete "${title}"?`, [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminExtendedApi.deleteNote(id);
            fetchData();
          } catch {
            Alert.alert('Error', 'Failed to delete note');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.skeletonList}>
        {[1, 2, 3].map((i) => (
          <Card key={i} style={styles.skeletonCard}><CardSkeleton /></Card>
        ))}
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => (
        <Card style={styles.contentCard}>
          <View style={styles.contentRow}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
              <View style={styles.contentMeta}>
                <Avatar name={item.profiles?.full_name || item.profiles?.username} size={16} />
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {item.profiles?.full_name || item.profiles?.username || 'Unknown'}
                </Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>
                  {new Date(item.created_at).toLocaleDateString()}
                </Text>
              </View>
            </View>
            <Button title="Delete" variant="ghost" size="sm" onPress={() => handleDelete(item.id, item.title)} />
          </View>
        </Card>
      )}
      ListEmptyComponent={
        <EmptyState icon="document-text-outline" title="No notes" message="No notes have been posted yet." />
      }
    />
  );
}

// ---- Papers Tab ----
function PapersTab() {
  const { colors } = useAppTheme();
  const [data, setData] = useState<PaperItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const result = await adminExtendedApi.listAllPapers();
      setData(result as PaperItem[]);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = (id: string, label: string) => {
    Alert.alert('Delete Paper', `Delete "${label}"?`, [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminExtendedApi.deletePaper(id);
            fetchData();
          } catch {
            Alert.alert('Error', 'Failed to delete paper');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.skeletonList}>
        {[1, 2, 3].map((i) => (
          <Card key={i} style={styles.skeletonCard}><CardSkeleton /></Card>
        ))}
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => {
        const label = `${item.year} ${item.exam_type}`;
        return (
          <Card style={styles.contentCard}>
            <View style={styles.contentRow}>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{label}</Text>
                <View style={styles.contentMeta}>
                  <Avatar name={item.profiles?.full_name || item.profiles?.username} size={16} />
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    {item.profiles?.full_name || item.profiles?.username || 'Unknown'}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textTertiary }]}>
                    {new Date(item.created_at).toLocaleDateString()}
                  </Text>
                </View>
              </View>
              <Button title="Delete" variant="ghost" size="sm" onPress={() => handleDelete(item.id, label)} />
            </View>
          </Card>
        );
      }}
      ListEmptyComponent={
        <EmptyState icon="newspaper-outline" title="No papers" message="No question papers have been uploaded yet." />
      }
    />
  );
}

// ---- Announcements Tab ----
function AnnouncementsTab() {
  const { colors } = useAppTheme();
  const [data, setData] = useState<AnnouncementItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const result = await adminExtendedApi.listAllAnnouncements();
      setData(result as AnnouncementItem[]);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = (id: string, title: string) => {
    Alert.alert('Delete Announcement', `Delete "${title}"?`, [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminExtendedApi.deleteAnnouncement(id);
            fetchData();
          } catch {
            Alert.alert('Error', 'Failed to delete announcement');
          }
        },
      },
    ]);
  };

  const priorityColor = (p: string) =>
    p === 'urgent' ? colors.error
    : p === 'high' ? colors.warning
    : p === 'low' ? colors.info
    : colors.textSecondary;

  if (loading) {
    return (
      <View style={styles.skeletonList}>
        {[1, 2, 3].map((i) => (
          <Card key={i} style={styles.skeletonCard}><CardSkeleton /></Card>
        ))}
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => (
        <Card style={styles.contentCard}>
          <View style={styles.contentRow}>
            <View style={{ flex: 1 }}>
              <View style={styles.contentTitleRow}>
                <Text style={[typography.bodyMedium, { color: colors.text, flex: 1 }]} numberOfLines={1}>{item.title}</Text>
                <Badge label={item.priority} color={priorityColor(item.priority)} />
              </View>
              <View style={styles.contentMeta}>
                <Avatar name={item.profiles?.full_name || item.profiles?.username} size={16} />
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {item.profiles?.full_name || item.profiles?.username || 'Unknown'}
                </Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]}>
                  {new Date(item.created_at).toLocaleDateString()}
                </Text>
              </View>
            </View>
            <Button title="Delete" variant="ghost" size="sm" onPress={() => handleDelete(item.id, item.title)} />
          </View>
        </Card>
      )}
      ListEmptyComponent={
        <EmptyState icon="megaphone-outline" title="No announcements" message="No announcements have been posted yet." />
      }
    />
  );
}

// ---- Quizzes Tab ----
function QuizzesTab() {
  const { colors } = useAppTheme();
  const [data, setData] = useState<QuizItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const result = await adminExtendedApi.listAllQuizzes();
      setData(result as QuizItem[]);
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleDelete = (id: string, title: string) => {
    Alert.alert('Delete Quiz', `Delete "${title}"?`, [
      { text: 'Cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await adminExtendedApi.deleteQuiz(id);
            fetchData();
          } catch {
            Alert.alert('Error', 'Failed to delete quiz');
          }
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.skeletonList}>
        {[1, 2, 3].map((i) => (
          <Card key={i} style={styles.skeletonCard}><CardSkeleton /></Card>
        ))}
      </View>
    );
  }

  return (
    <FlatList
      data={data}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      renderItem={({ item }) => (
        <Card style={styles.contentCard}>
          <View style={styles.contentRow}>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>{item.title}</Text>
              <View style={styles.contentMeta}>
                <Avatar name={item.profiles?.full_name || item.profiles?.username} size={16} />
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  {item.profiles?.full_name || item.profiles?.username || 'Unknown'}
                </Text>
                <Badge label={`${item.questions?.length ?? 0} Qs`} color={colors.primaryLight} />
                <Text style={[typography.caption, { color: colors.textTertiary }]}>
                  {new Date(item.created_at).toLocaleDateString()}
                </Text>
              </View>
            </View>
            <Button title="Delete" variant="ghost" size="sm" onPress={() => handleDelete(item.id, item.title)} />
          </View>
        </Card>
      )}
      ListEmptyComponent={
        <EmptyState icon="help-circle-outline" title="No quizzes" message="No quizzes have been created yet." />
      }
    />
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
  contentCard: {
    padding: spacing.md,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  contentMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  contentTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
});
