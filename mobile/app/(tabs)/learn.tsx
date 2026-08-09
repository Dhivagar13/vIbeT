import { useState, useMemo } from 'react';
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
  StyleSheet,
} from 'react-native';
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Button } from '../../components/ui';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { Chip } from '../../components/Chip';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader, CardSkeleton } from '../../components/SkeletonLoader';
import { SectionHeader } from '../../components/SectionHeader';
import { GlassCard } from '../../components/GlassCard';
import { LiquidGlassView } from '../../components/LiquidGlassView';
import { useAppTheme, typography, spacing, radius, neumorphicShadows } from '../../components/theme';
import { useDiscussionThreads, useCreateThread } from '../../hooks/discussion';
import { useStudentGrades, useCGPA } from '../../hooks/grades';
import { useAIChatSessions } from '../../hooks/aiChat';
import { useLabSessions } from '../../hooks/lab';
import { useAuthStore } from '../../stores/authStore';
import type { DiscussionThread, SemesterGrade, AIChatSession, LabSession } from '../../lib/types';
import { aiChatApi } from '../../lib/api';

// ---------------------------------------------------------------------------
// Tab definitions
// ---------------------------------------------------------------------------

type LearnTab = 'discussions' | 'grades' | 'ai-tutor' | 'lab';

interface TabDef {
  key: LearnTab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  /** If provided, tab is only visible when the predicate returns true */
  visible?: (role: string | undefined) => boolean;
}

const TABS: TabDef[] = [
  { key: 'discussions', label: 'Discussions', icon: 'chatbubbles-outline' },
  { key: 'grades', label: 'Grades', icon: 'school-outline', visible: (r) => r === 'student' },
  { key: 'ai-tutor', label: 'AI Tutor', icon: 'sparkles-outline' },
  { key: 'lab', label: 'Lab', icon: 'flask-outline', visible: (r) => r === 'student' || r === 'faculty' || r === 'lab_coordinator' },
];

// ---------------------------------------------------------------------------
// Discussions Section
// ---------------------------------------------------------------------------

const DISCUSSION_CATEGORIES = ['all', 'general', 'academic', 'career', 'placement'];

function DiscussionsSection() {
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
    } catch (e: any) {
      Alert.alert('Error', e.message);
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
          contentContainerStyle={{ paddingBottom: 80 }}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }, neumorphicShadows.raised(isDark)]}
        onPress={() => setShowNew(true)}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* New thread modal */}
      <Modal visible={showNew} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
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

// ---------------------------------------------------------------------------
// Grades Section
// ---------------------------------------------------------------------------

function GradesSection() {
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const studentId = profile?.id ?? null;
  const { grades, loading: gradesLoading, refresh } = useStudentGrades(studentId ?? undefined);
  const { cgpa, loading: cgpaLoading } = useCGPA(studentId);
  const [selectedSemester, setSelectedSemester] = useState(profile?.semester ?? 1);

  const semesters = useMemo(() => [...new Set(grades.map((g) => g.semester))].sort(), [grades]);
  const filteredGrades = useMemo(() => grades.filter((g) => g.semester === selectedSemester), [grades, selectedSemester]);
  const latestCGPA = cgpa.length > 0 ? cgpa[cgpa.length - 1] : null;
  const loading = gradesLoading || cgpaLoading;

  if (loading) {
    return (
      <View style={{ gap: spacing.sm }}>
        {[1, 2, 3, 4].map((i) => (
          <Card key={i} style={{ padding: spacing.md }}>
            <CardSkeleton />
          </Card>
        ))}
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      {/* CGPA Card */}
      {latestCGPA && (
        <LiquidGlassView style={{ ...styles.cgpaCard, borderColor: colors.border }}>
          <Ionicons name="school-outline" size={32} color={colors.primary} />
          <Text style={[typography.heading, { color: colors.primary, marginTop: spacing.sm }]}>
            {latestCGPA.cgpa?.toFixed(2) ?? '-'}
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]}>Cumulative GPA</Text>
          <View style={styles.cgpaRow}>
            <View style={styles.cgpaStat}>
              <Text style={[typography.subtitle, { color: colors.text }]}>
                {latestCGPA.sgpa?.toFixed(2) ?? '-'}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>SGPA</Text>
            </View>
            <View style={styles.cgpaStat}>
              <Text style={[typography.subtitle, { color: colors.text }]}>
                {latestCGPA.total_credits ?? '-'}
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>Credits</Text>
            </View>
          </View>
        </LiquidGlassView>
      )}

      {/* Semester chips */}
      {semesters.length > 0 && (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chipRow}>
          {semesters.map((sem) => (
            <Chip
              key={sem}
              label={`Sem ${sem}`}
              selected={selectedSemester === sem}
              onPress={() => setSelectedSemester(sem)}
              style={{ marginRight: spacing.sm }}
            />
          ))}
        </ScrollView>
      )}

      {/* Grade cards */}
      {filteredGrades.length === 0 ? (
        <EmptyState
          icon="document-text-outline"
          title="No grades yet"
          message="Grades will appear here once published"
        />
      ) : (
        <FlatList
          data={filteredGrades}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={gradesLoading} onRefresh={refresh} />}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
          renderItem={({ item }: { item: SemesterGrade }) => (
            <Card glass style={{ ...styles.gradeCard, borderColor: colors.border }}>
              <View style={styles.gradeCardHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={[typography.body, { fontWeight: '600', color: colors.text }]}>
                    {item.subjects?.name}
                  </Text>
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>
                    {item.subjects?.code}
                  </Text>
                </View>
                {item.grade && (
                  <View
                    style={{
                      backgroundColor: item.grade === 'F' ? colors.error : colors.primary,
                      borderRadius: radius.sm,
                      paddingHorizontal: 12,
                      paddingVertical: 4,
                    }}
                  >
                    <Text style={[typography.body, { color: '#fff', fontWeight: '700' }]}>{item.grade}</Text>
                  </View>
                )}
              </View>
              <View style={styles.gradeMarksRow}>
                {item.iat1_marks != null && (
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>IAT1: {item.iat1_marks}</Text>
                )}
                {item.iat2_marks != null && (
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>IAT2: {item.iat2_marks}</Text>
                )}
                {item.iat3_marks != null && (
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>IAT3: {item.iat3_marks}</Text>
                )}
                {item.external_marks != null && (
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>Ext: {item.external_marks}</Text>
                )}
              </View>
              {item.total_marks != null && (
                <Text style={[typography.body, { color: colors.primary, fontWeight: '600', marginTop: spacing.xs }]}>
                  Total: {item.total_marks}
                </Text>
              )}
            </Card>
          )}
        />
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// AI Tutor Section
// ---------------------------------------------------------------------------

function AITutorSection() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { sessions, loading, refresh } = useAIChatSessions();

  const handleNewChat = async () => {
    try {
      await aiChatApi.createSession({ model: 'openai/gpt-4o-mini' });
      refresh();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to create chat');
    }
  };

  const renderSession = ({ item }: { item: AIChatSession }) => (
    <Pressable onPress={() => router.push(`/ai-tutor/${item.id}` as Href)}>
      <GlassCard style={[styles.chatSessionCard, { borderColor: colors.border }]}>
        <View style={styles.chatSessionIcon}>
          <Ionicons name="chatbubble-ellipses-outline" size={20} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[typography.body, { fontWeight: '600', color: colors.text }]} numberOfLines={1}>
            {item.title || 'New Chat'}
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.model_used}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
      </GlassCard>
    </Pressable>
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.sectionTopBar}>
        <View style={{ flex: 1 }} />
        <Button title="New Chat" onPress={handleNewChat} size="sm" icon="add" neumorphic />
      </View>

      {loading ? (
        <View style={{ gap: spacing.sm }}>
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} style={{ padding: spacing.md }}>
              <CardSkeleton />
            </Card>
          ))}
        </View>
      ) : sessions.length === 0 ? (
        <EmptyState
          icon="sparkles-outline"
          title="No chats yet"
          message="Start a conversation with your AI tutor"
          actionLabel="New Chat"
          onAction={handleNewChat}
        />
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(item) => item.id}
          renderItem={renderSession}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
        />
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Lab Section
// ---------------------------------------------------------------------------

function LabSection() {
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const isLabCoord = (profile?.role as string) === 'lab_coordinator';
  const { sessions, loading, refresh } = useLabSessions(
    isLabCoord ? { lab_coordinator_id: profile?.id } : undefined,
  );

  const statusColor = (status: LabSession['status']) => {
    switch (status) {
      case 'completed':
        return colors.success;
      case 'ongoing':
        return colors.warning;
      case 'cancelled':
        return colors.error;
      default:
        return colors.primary;
    }
  };

  const renderSession = ({ item }: { item: LabSession }) => (
    <Card glass style={{ ...styles.labCard, borderColor: colors.border }}>
      <View style={styles.labCardHeader}>
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <Ionicons name="flask-outline" size={18} color={colors.primary} />
          <Text
            style={[typography.body, { fontWeight: '600', color: colors.text, marginLeft: 6, flex: 1 }]}
            numberOfLines={1}
          >
            {item.subjects?.name}
          </Text>
        </View>
        <Badge label={item.status} color={statusColor(item.status)} />
      </View>

      {item.experiment_name && (
        <Text style={[typography.body, { color: colors.text, marginBottom: 4 }]} numberOfLines={2}>
          {item.experiment_name}
        </Text>
      )}

      <View style={styles.labInfoRow}>
        <Ionicons name="location-outline" size={14} color={colors.textSecondary} />
        <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]}>
          Lab {item.lab_number}
        </Text>
        <View style={{ flex: 1 }} />
        <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
        <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]}>
          {item.session_date}
        </Text>
      </View>

      <View style={styles.labInfoRow}>
        <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
        <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]}>
          {item.start_time} - {item.end_time}
        </Text>
      </View>

      {item.profiles && (
        <View style={[styles.labInfoRow, { marginTop: spacing.xs }]}>
          <Avatar name={item.profiles.full_name} size={16} />
          <Text style={[typography.caption, { color: colors.textSecondary, marginLeft: 4 }]}>
            {item.profiles.full_name}
          </Text>
        </View>
      )}
    </Card>
  );

  return (
    <View style={{ flex: 1 }}>
      {loading ? (
        <View style={{ gap: spacing.sm }}>
          {[1, 2, 3].map((i) => (
            <Card key={i} style={{ padding: spacing.md }}>
              <SkeletonLoader height={14} width="70%" />
              <SkeletonLoader height={12} width="50%" style={{ marginTop: spacing.sm }} />
              <SkeletonLoader height={12} width="40%" style={{ marginTop: spacing.xs }} />
            </Card>
          ))}
        </View>
      ) : sessions.length === 0 ? (
        <EmptyState
          icon="flask-outline"
          title="No lab sessions"
          message="No lab sessions scheduled yet"
        />
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(item) => item.id}
          renderItem={renderSession}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
        />
      )}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Main Learn Screen
// ---------------------------------------------------------------------------

export default function LearnScreen() {
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const role = profile?.role;
  const [activeTab, setActiveTab] = useState<LearnTab>('discussions');

  const visibleTabs = useMemo(() => TABS.filter((t) => !t.visible || t.visible(role)), [role]);

  // Reset to first visible tab if current tab is hidden
  const effectiveTab = visibleTabs.find((t) => t.key === activeTab) ? activeTab : visibleTabs[0]?.key ?? 'discussions';

  const renderSection = () => {
    switch (effectiveTab) {
      case 'discussions':
        return <DiscussionsSection />;
      case 'grades':
        return <GradesSection />;
      case 'ai-tutor':
        return <AITutorSection />;
      case 'lab':
        return <LabSection />;
      default:
        return null;
    }
  };

  return (
    <Screen style={styles.screen}>
      {/* Header */}
      <Text style={[typography.heading, { color: colors.text, marginBottom: spacing.md }]}>Learn</Text>

      {/* Chip selector */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.chipRow, { marginBottom: spacing.md }]}>
        {visibleTabs.map((tab) => (
          <Chip
            key={tab.key}
            label={tab.label}
            selected={effectiveTab === tab.key}
            onPress={() => setActiveTab(tab.key)}
            style={{ marginRight: spacing.sm }}
          />
        ))}
      </ScrollView>

      {/* Content */}
      <View style={{ flex: 1 }}>{renderSection()}</View>
    </Screen>
  );
}

// ---------------------------------------------------------------------------
// Styles
// ---------------------------------------------------------------------------

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: spacing.lg,
  },
  chipRow: {
    maxHeight: 40,
  },
  sectionTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  // Discussions
  threadCard: {
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
  },
  threadBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  threadMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    fontSize: 16,
  },
  modalTextarea: {
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: spacing.md,
  },

  // Grades
  cgpaCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  cgpaRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
    gap: spacing.xxl,
  },
  cgpaStat: {
    alignItems: 'center',
  },
  gradeCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  gradeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gradeMarksRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.md,
    flexWrap: 'wrap',
  },

  // AI Tutor
  chatSessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
  },
  chatSessionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(79,70,229,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },

  // Lab
  labCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  labCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  labInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
});
