import { useState, useMemo, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Pressable,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { Screen } from '../../components/ui';
import { SearchBar } from '../../components/SearchBar';
import { GlassCard } from '../../components/GlassCard';
import {
  useAppTheme,
  typography,
  spacing,
  radius,
  shadows,
  neumorphicShadows,
  withAlpha,
  type ThemeColors,
} from '../../components/theme';
import { useAuthStore } from '../../stores/authStore';
import { styles as featureStyles } from '../../components/features/learn/styles';
import { LearnDiscussionsSection } from '../../components/features/learn/LearnDiscussionsSection';
import { LearnQuizzesSection } from '../../components/features/learn/LearnQuizzesSection';
import { LearnDoubtsSection } from '../../components/features/learn/LearnDoubtsSection';
import { LearnGradesSection } from '../../components/features/learn/LearnGradesSection';
import { LearnAITutorSection } from '../../components/features/learn/LearnAITutorSection';
import { LearnLabSection } from '../../components/features/learn/LearnLabSection';
import { LearnMaterialsSection } from '../../components/features/learn/LearnMaterialsSection';

type LearnTab = 'discussions' | 'materials' | 'quizzes' | 'doubts' | 'grades' | 'ai-tutor' | 'lab';

interface TabDef {
  key: LearnTab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  visible?: (role: string | undefined) => boolean;
}

const TABS: TabDef[] = [
  { key: 'discussions', label: 'Discussions', icon: 'chatbubbles-outline' },
  { key: 'materials', label: 'Materials', icon: 'document-text-outline' },
  { key: 'quizzes', label: 'Quizzes', icon: 'help-circle-outline' },
  { key: 'doubts', label: 'Doubts', icon: 'chatbubble-ellipses-outline' },
  { key: 'grades', label: 'Grades', icon: 'school-outline', visible: (r) => r === 'student' },
  { key: 'ai-tutor', label: 'AI Tutor', icon: 'sparkles-outline' },
  { key: 'lab', label: 'Lab', icon: 'flask-outline', visible: (r) => r === 'student' || r === 'faculty' || r === 'lab_coordinator' },
];

interface HubTool {
  id: string;
  title: string;
  description: string;
  icon: keyof typeof Ionicons.glyphMap;
  route: Href;
  category: 'academic' | 'career' | 'campus';
  colorKey: keyof ThemeColors;
}

const HUB_TOOLS: HubTool[] = [
  // Academic Resources
  {
    id: 'subjects',
    title: 'Subjects',
    description: 'Course syllabus, codes & faculty contacts',
    icon: 'school-outline',
    route: '/academic/subjects',
    category: 'academic',
    colorKey: 'primary',
  },
  {
    id: 'notes',
    title: 'Notes',
    description: 'Lecture materials & downloadable slides',
    icon: 'document-text-outline',
    route: '/academic/notes',
    category: 'academic',
    colorKey: 'cyan',
  },
  {
    id: 'papers',
    title: 'Question Papers',
    description: 'Past semester university exam papers',
    icon: 'documents-outline',
    route: '/academic/papers',
    category: 'academic',
    colorKey: 'accent',
  },
  {
    id: 'assignments',
    title: 'Assignments',
    description: 'Course assignments & submission tracker',
    icon: 'clipboard-outline',
    route: '/academic/assignments',
    category: 'academic',
    colorKey: 'warning',
  },
  {
    id: 'timetable',
    title: 'Timetable',
    description: 'Weekly schedule of lectures and lab batches',
    icon: 'calendar-outline',
    route: '/academic/timetable',
    category: 'academic',
    colorKey: 'success',
  },
  {
    id: 'calendar',
    title: 'Academic Calendar',
    description: 'Key semester dates, holidays & exams',
    icon: 'calendar',
    route: '/academic/calendar',
    category: 'academic',
    colorKey: 'peach',
  },

  // Growth & Career
  {
    id: 'skills',
    title: 'Skills Assessment',
    description: 'Technical & soft skill tests, roadmaps & projects',
    icon: 'construct-outline',
    route: '/skills',
    category: 'career',
    colorKey: 'primary',
  },
  {
    id: 'career',
    title: 'Career Paths',
    description: 'Resume templates & mock interview prep',
    icon: 'briefcase-outline',
    route: '/career',
    category: 'career',
    colorKey: 'softPink',
  },
  {
    id: 'analytics',
    title: 'Quiz Analytics',
    description: 'Performance scores, accuracy & attempts',
    icon: 'analytics-outline',
    route: '/analytics',
    category: 'career',
    colorKey: 'cyan',
  },

  // Performance & Campus
  {
    id: 'leaderboard',
    title: 'Leaderboard',
    description: 'Department ranks, points & quiz streaks',
    icon: 'trophy-outline',
    route: '/gamification/leaderboard',
    category: 'campus',
    colorKey: 'warning',
  },
  {
    id: 'achievements',
    title: 'Achievements',
    description: 'Earn badges, trophies & milestone points',
    icon: 'ribbon-outline',
    route: '/gamification/achievements',
    category: 'campus',
    colorKey: 'accent',
  },
  {
    id: 'academic-stats',
    title: 'Academic Stats',
    description: 'GPA trends, semester credits & performance',
    icon: 'stats-chart-outline',
    route: '/academic/analytics',
    category: 'campus',
    colorKey: 'success',
  },
  {
    id: 'attendance',
    title: 'Attendance',
    description: 'Subject-wise presence, leave & session logs',
    icon: 'finger-print-outline',
    route: '/attendance',
    category: 'campus',
    colorKey: 'cyan',
  },
  {
    id: 'placement-stats',
    title: 'Placement Stats',
    description: 'Campus placement records, drives & packages',
    icon: 'bar-chart-outline',
    route: '/placement/analytics',
    category: 'campus',
    colorKey: 'softPink',
  },
  {
    id: 'onboarding',
    title: 'App Tour & Guide',
    description: 'vIbeT features walkthrough and tutorial',
    icon: 'sparkles-outline',
    route: '/onboarding',
    category: 'campus',
    colorKey: 'peach',
  },
];

type CategoryFilter = 'all' | 'academic' | 'career' | 'campus';

export default function LearnScreen() {
  const { colors, isDark } = useAppTheme();
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const role = profile?.role;

  const [activeTab, setActiveTab] = useState<LearnTab>('discussions');
  const [showHub, setShowHub] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('all');

  const visibleTabs = useMemo(() => TABS.filter((t) => !t.visible || t.visible(role)), [role]);

  const effectiveTab = visibleTabs.find((t) => t.key === activeTab)
    ? activeTab
    : visibleTabs[0]?.key ?? 'discussions';

  useEffect(() => {
    if (effectiveTab !== activeTab) {
      setActiveTab(effectiveTab);
    }
  }, [effectiveTab, activeTab]);

  const filteredTools = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return HUB_TOOLS.filter((tool) => {
      const matchesCat = selectedCategory === 'all' || tool.category === selectedCategory;
      const matchesQuery =
        !q ||
        tool.title.toLowerCase().includes(q) ||
        tool.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [searchQuery, selectedCategory]);

  const handleOpenTool = (route: Href) => {
    setShowHub(false);
    router.push(route);
  };

  const renderSection = () => {
    switch (effectiveTab) {
      case 'discussions':
        return <LearnDiscussionsSection />;
      case 'materials':
        return <LearnMaterialsSection />;
      case 'quizzes':
        return <LearnQuizzesSection />;
      case 'doubts':
        return <LearnDoubtsSection />;
      case 'grades':
        return <LearnGradesSection />;
      case 'ai-tutor':
        return <LearnAITutorSection />;
      case 'lab':
        return <LearnLabSection />;
      default:
        return null;
    }
  };

  return (
    <Screen style={learnStyles.screen}>
      {/* Top Header Row with Title & Academic Hub Button */}
      <View style={learnStyles.headerRow}>
        <View style={{ flex: 1 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
            <Text style={[typography.heading, { color: colors.text }]}>Learn</Text>
            <View style={[learnStyles.accentDot, { backgroundColor: colors.primary }]} />
          </View>
          <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
            Discussions, Materials, Quizzes, Doubts & AI Tutor
          </Text>
        </View>

        {/* Academic Hub Trigger Button */}
        <TouchableOpacity
          onPress={() => setShowHub(true)}
          activeOpacity={0.8}
          style={[
            learnStyles.hubTriggerBtn,
            {
              backgroundColor: isDark ? 'rgba(30, 24, 56, 0.72)' : 'rgba(255, 255, 255, 0.85)',
              borderColor: isDark ? colors.glassBorderDark : 'rgba(124, 58, 237, 0.14)',
              borderTopColor: isDark ? 'rgba(255, 255, 255, 0.22)' : 'rgba(255, 255, 255, 0.98)',
              borderBottomColor: isDark ? 'rgba(0, 0, 0, 0.3)' : 'rgba(124, 58, 237, 0.16)',
            },
            Platform.select({
              ios: {
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 3 },
                shadowOpacity: isDark ? 0.3 : 0.1,
                shadowRadius: 8,
              },
              android: { elevation: 2 },
            }),
          ]}
        >
          <View style={[learnStyles.hubIconRing, { backgroundColor: colors.primaryTint }]}>
            <Ionicons name="apps-outline" size={16} color={colors.primary} />
          </View>
          <Text style={[typography.captionMedium, { color: colors.primary, fontWeight: '600' }]}>
            Resources
          </Text>
          <View style={[learnStyles.hubBadge, { backgroundColor: colors.primary }]}>
            <Text style={[typography.small, { color: colors.textInverse, fontSize: 10 }]}>15</Text>
          </View>
        </TouchableOpacity>
      </View>

      {/* Floating Side Menu Bar on Right Edge */}
      <TouchableOpacity
        onPress={() => setShowHub(true)}
        activeOpacity={0.85}
        style={[
          learnStyles.sideTabBar,
          {
            backgroundColor: colors.primary,
            borderTopWidth: 1,
            borderLeftWidth: 1,
            borderBottomWidth: 1,
            borderTopColor: 'rgba(255, 255, 255, 0.6)',
            borderLeftColor: 'rgba(255, 255, 255, 0.35)',
            borderBottomColor: 'rgba(0, 0, 0, 0.25)',
          },
          Platform.select({
            ios: {
              shadowColor: colors.primary,
              shadowOffset: { width: -2, height: 4 },
              shadowOpacity: 0.45,
              shadowRadius: 12,
            },
            android: { elevation: 5 },
          }),
        ]}
      >
        <View pointerEvents="none" style={learnStyles.sideTabSheen} />
        <Ionicons name="grid" size={15} color={colors.textInverse} />
        <Text style={learnStyles.sideTabBarText}>TOOLS</Text>
        <Ionicons name="chevron-forward" size={12} color={colors.textInverse} />
      </TouchableOpacity>

      {/* Clean Horizontal Tabs (Discussions, Quizzes, Doubts, Grades, AI Tutor, Lab) */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={learnStyles.tabsScrollContent}
        style={learnStyles.tabsScroll}
      >
        {visibleTabs.map((tab) => {
          const isSelected = effectiveTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              onPress={() => setActiveTab(tab.key)}
              activeOpacity={0.75}
              style={[
                learnStyles.tabPill,
                {
                  backgroundColor: isSelected
                    ? colors.primary
                    : isDark
                    ? 'rgba(20, 16, 38, 0.68)'
                    : 'rgba(255, 255, 255, 0.82)',
                  borderColor: isSelected
                    ? 'rgba(255, 255, 255, 0.22)'
                    : isDark
                    ? colors.glassBorderDark
                    : 'rgba(124, 58, 237, 0.12)',
                  borderTopColor: isSelected
                    ? 'rgba(255, 255, 255, 0.65)'
                    : isDark
                    ? 'rgba(255, 255, 255, 0.18)'
                    : 'rgba(255, 255, 255, 0.95)',
                  borderBottomColor: isSelected
                    ? 'rgba(0, 0, 0, 0.22)'
                    : isDark
                    ? 'rgba(0, 0, 0, 0.25)'
                    : 'rgba(124, 58, 237, 0.08)',
                },
                isSelected
                  ? Platform.select({
                      ios: {
                        shadowColor: colors.primary,
                        shadowOffset: { width: 0, height: 3 },
                        shadowOpacity: 0.4,
                        shadowRadius: 8,
                      },
                      android: { elevation: 3 },
                    })
                  : Platform.select({
                      ios: {
                        shadowColor: colors.primary,
                        shadowOffset: { width: 0, height: 2 },
                        shadowOpacity: isDark ? 0.2 : 0.05,
                        shadowRadius: 4,
                      },
                      android: { elevation: 1 },
                    }),
              ]}
            >
              {isSelected && <View pointerEvents="none" style={learnStyles.pillSheen} />}
              <Ionicons
                name={tab.icon}
                size={16}
                color={isSelected ? colors.textInverse : colors.textSecondary}
              />
              <Text
                style={[
                  typography.captionMedium,
                  {
                    color: isSelected ? colors.textInverse : colors.text,
                    fontWeight: isSelected ? '600' : '500',
                  },
                ]}
              >
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Full-Screen Content Area for Active Section */}
      <View style={learnStyles.fullScreenContent}>{renderSection()}</View>

      {/* Expandable Full-Screen Academic Hub Modal */}
      <Modal
        visible={showHub}
        animationType="slide"
        onRequestClose={() => setShowHub(false)}
        statusBarTranslucent
      >
        <Screen style={learnStyles.modalScreen}>
          {/* Modal Header */}
          <View style={learnStyles.modalHeader}>
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                <Text style={[typography.heading, { color: colors.text }]}>Academic Hub</Text>
                <View style={[learnStyles.countPill, { backgroundColor: colors.primaryTint }]}>
                  <Text style={[typography.small, { color: colors.primary }]}>15 Tools</Text>
                </View>
              </View>
              <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                Subjects, notes, papers, timetable, career & tracking
              </Text>
            </View>

            <TouchableOpacity
              onPress={() => setShowHub(false)}
              activeOpacity={0.7}
              style={[
                learnStyles.closeBtn,
                {
                  backgroundColor: isDark ? colors.surfaceElevated : 'rgba(255, 255, 255, 0.92)',
                  borderColor: colors.border,
                },
                shadows.sm,
              ]}
            >
              <Ionicons name="close" size={20} color={colors.text} />
            </TouchableOpacity>
          </View>

          {/* Search Bar */}
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search subjects, notes, tools, stats..."
            style={learnStyles.modalSearchBar}
          />

          {/* Category Filter Pills */}
          <View style={learnStyles.categoryRow}>
            {(
              [
                { key: 'all', label: 'All (15)' },
                { key: 'academic', label: 'Academic (6)' },
                { key: 'career', label: 'Career (3)' },
                { key: 'campus', label: 'Campus (6)' },
              ] as const
            ).map((cat) => {
              const active = selectedCategory === cat.key;
              return (
                <TouchableOpacity
                  key={cat.key}
                  onPress={() => setSelectedCategory(cat.key)}
                  activeOpacity={0.75}
                  style={[
                    learnStyles.catPill,
                    {
                      backgroundColor: active
                        ? colors.primary
                        : isDark
                        ? 'rgba(20, 16, 38, 0.68)'
                        : 'rgba(255, 255, 255, 0.82)',
                      borderColor: active
                        ? 'rgba(255, 255, 255, 0.22)'
                        : isDark
                        ? colors.glassBorderDark
                        : 'rgba(124, 58, 237, 0.12)',
                      borderTopColor: active
                        ? 'rgba(255, 255, 255, 0.6)'
                        : isDark
                        ? 'rgba(255, 255, 255, 0.16)'
                        : 'rgba(255, 255, 255, 0.95)',
                      borderBottomColor: active
                        ? 'rgba(0, 0, 0, 0.22)'
                        : isDark
                        ? 'rgba(0, 0, 0, 0.25)'
                        : 'rgba(124, 58, 237, 0.08)',
                    },
                    active
                      ? Platform.select({
                          ios: {
                            shadowColor: colors.primary,
                            shadowOffset: { width: 0, height: 3 },
                            shadowOpacity: 0.35,
                            shadowRadius: 8,
                          },
                          android: { elevation: 3 },
                        })
                      : null,
                  ]}
                >
                  {active && <View pointerEvents="none" style={learnStyles.pillSheen} />}
                  <Text
                    style={[
                      typography.captionMedium,
                      {
                        color: active ? colors.textInverse : colors.textSecondary,
                        fontWeight: active ? '600' : '500',
                      },
                    ]}
                  >
                    {cat.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Tools Grid / List */}
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={learnStyles.toolsScrollContent}
          >
            {filteredTools.length === 0 ? (
              <View style={learnStyles.emptyWrap}>
                <Ionicons name="search-outline" size={42} color={colors.textTertiary} />
                <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.md }]}>
                  No tools found for "{searchQuery}"
                </Text>
              </View>
            ) : (
              filteredTools.map((tool) => {
                const itemColor = (colors[tool.colorKey] as string) || colors.primary;
                return (
                  <Pressable
                    key={tool.id}
                    onPress={() => handleOpenTool(tool.route)}
                    style={({ pressed }) => [
                      learnStyles.toolCardPressable,
                      { opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.985 : 1 }] },
                    ]}
                  >
                    <GlassCard
                      style={[
                        learnStyles.toolCard,
                        { borderColor: isDark ? colors.glassBorderDark : 'rgba(124, 58, 237, 0.12)' },
                      ]}
                    >
                      <View
                        style={[
                          learnStyles.toolIconBox,
                          { backgroundColor: withAlpha(itemColor, isDark ? 0.22 : 0.12) },
                        ]}
                      >
                        <Ionicons name={tool.icon} size={22} color={itemColor} />
                      </View>

                      <View style={learnStyles.toolInfo}>
                        <Text style={[typography.bodyMedium, { color: colors.text, fontWeight: '600' }]}>
                          {tool.title}
                        </Text>
                        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
                          {tool.description}
                        </Text>
                      </View>

                      <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
                    </GlassCard>
                  </Pressable>
                );
              })
            )}
          </ScrollView>
        </Screen>
      </Modal>
    </Screen>
  );
}

const learnStyles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingTop: spacing.md,
    paddingHorizontal: spacing.lg,
    paddingBottom: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.md,
  },
  accentDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  hubTriggerBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs + 2,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  hubIconRing: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hubBadge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  sideTabBar: {
    position: 'absolute',
    right: 0,
    top: 155,
    zIndex: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
    overflow: 'hidden',
  },
  sideTabSheen: {
    position: 'absolute',
    top: 1,
    left: 2,
    right: 2,
    height: '42%',
    borderTopLeftRadius: 17,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  sideTabBarText: {
    ...typography.small,
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 10,
    letterSpacing: 0.5,
  },
  tabsScroll: {
    maxHeight: 46,
    marginBottom: spacing.sm,
  },
  tabsScrollContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingRight: 55, // ensures side menu bar doesn't overlap the last tab chip
  },
  tabPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: radius.full,
    borderWidth: 1,
    overflow: 'hidden',
  },
  pillSheen: {
    position: 'absolute',
    top: 1,
    left: 6,
    right: 6,
    height: '42%',
    borderRadius: radius.full,
    backgroundColor: 'rgba(255, 255, 255, 0.22)',
  },
  fullScreenContent: {
    flex: 1,
  },

  // Modal styles
  modalScreen: {
    flex: 1,
    paddingTop: spacing.xl,
    paddingHorizontal: spacing.lg,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  countPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  modalSearchBar: {
    marginBottom: spacing.md,
  },
  categoryRow: {
    flexDirection: 'row',
    gap: spacing.xs + 2,
    marginBottom: spacing.md,
  },
  catPill: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.full,
    borderWidth: 1,
    overflow: 'hidden',
  },
  toolsScrollContent: {
    paddingBottom: 50,
    gap: spacing.sm,
  },
  toolCardPressable: {
    marginBottom: spacing.xs,
  },
  toolCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.xl,
    gap: spacing.md,
  },
  toolIconBox: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toolInfo: {
    flex: 1,
  },
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
});
