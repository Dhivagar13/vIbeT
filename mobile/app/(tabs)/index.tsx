import { useState, useMemo } from 'react';
import {
  ScrollView,
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { hrefs } from '../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { Screen, Card } from '../../components/ui';
import { Avatar } from '../../components/Avatar';
import { ProgressBar } from '../../components/ProgressBar';
import { useAppTheme } from '../../components/theme';
import { spacing, radius, typography, withAlpha, ROLE_COLOR } from '../../components/theme';
import { CampusAttendanceSection } from '../../components/features/campus/CampusAttendanceSection';
import { CampusMentoringSection } from '../../components/features/campus/CampusMentoringSection';
import { CampusPlacementSection } from '../../components/features/campus/CampusPlacementSection';

type CampusTab = 'attendance' | 'mentoring' | 'placement';

interface CampusTabDef {
  key: CampusTab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const CAMPUS_TABS: CampusTabDef[] = [
  { key: 'attendance', label: 'Attendance', icon: 'finger-print-outline' },
  { key: 'mentoring', label: 'Mentoring', icon: 'people-outline' },
  { key: 'placement', label: 'Placement', icon: 'briefcase-outline' },
];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function HomeScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const role = profile?.role || 'student';
  const [activeTab, setActiveTab] = useState<CampusTab>('attendance');

  const displayName = profile?.full_name?.split(' ')[0] || profile?.username || 'Scholar';
  const roleKey = (role || 'student') as keyof typeof ROLE_COLOR;
  const roleColorKey = ROLE_COLOR[roleKey] || 'primary';
  const roleBadgeColor: string = (colors[roleColorKey] as string) || colors.primary;

  const formattedDate = useMemo(() => {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    });
  }, []);

  const renderSection = () => {
    switch (activeTab) {
      case 'attendance':
        return <CampusAttendanceSection />;
      case 'mentoring':
        return <CampusMentoringSection />;
      case 'placement':
        return <CampusPlacementSection />;
      default:
        return null;
    }
  };

  return (
    <Screen>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Top Greeting Header */}
        <View style={styles.header}>
          <View style={{ flex: 1 }}>
            <View style={styles.dateRow}>
              <Text style={[typography.captionMedium, { color: colors.textTertiary }]}>
                {formattedDate.toUpperCase()}
              </Text>
              <View
                style={[
                  styles.roleBadge,
                  { backgroundColor: withAlpha(roleBadgeColor, isDark ? 0.25 : 0.12) },
                ]}
              >
                <Text style={[typography.small, { color: roleBadgeColor, textTransform: 'capitalize' }]}>
                  {role || 'Student'}
                </Text>
              </View>
            </View>
            <Text style={[typography.heading, { color: colors.text, marginTop: 2 }]}>
              {getGreeting()},{' '}
              <Text style={{ color: colors.primary }}>{displayName}</Text>
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => router.push(hrefs.profileTab())}
            activeOpacity={0.8}
            style={styles.avatarWrap}
          >
            <Avatar
              uri={profile?.avatar_url}
              name={profile?.full_name || profile?.username}
              size={46}
            />
            <View
              style={[
                styles.onlineDot,
                { backgroundColor: colors.success, borderColor: colors.surface },
              ]}
            />
          </TouchableOpacity>
        </View>

        {/* Academic & Attendance Snapshot Hero Card */}
        <Card
          glass
          style={[
            styles.heroCard,
            {
              borderColor: isDark ? withAlpha(colors.primary, 0.3) : withAlpha(colors.primary, 0.2),
            },
          ]}
        >
          <View style={styles.heroTopRow}>
            <View style={styles.heroTitleGroup}>
              <Ionicons name="sparkles" size={18} color={colors.primary} />
              <Text style={[typography.subtitle, { color: colors.text, marginLeft: spacing.xs }]}>
                Academic Snapshot
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push('/academic/analytics')}
              style={styles.analyticsLink}
            >
              <Text style={[typography.captionMedium, { color: colors.primary }]}>
                Analytics
              </Text>
              <Ionicons name="arrow-forward" size={12} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Attendance Bar */}
          <View style={styles.attendanceSection}>
            <View style={styles.attendanceHeader}>
              <Text style={[typography.captionMedium, { color: colors.textSecondary }]}>
                Attendance Progress
              </Text>
              <View style={[styles.statusPill, { backgroundColor: withAlpha(colors.success, 0.15) }]}>
                <Ionicons name="checkmark-circle" size={12} color={colors.success} style={{ marginRight: 3 }} />
                <Text style={[typography.small, { color: colors.success }]}>
                  88% (Good)
                </Text>
              </View>
            </View>

            <ProgressBar
              value={88}
              height={8}
              color={colors.success}
              gradientColors={[colors.primary, colors.accent]}
              trackColor={isDark ? colors.borderLight : '#E5E7EB'}
              style={{ marginTop: spacing.xs }}
            />
          </View>

          {/* 3 Quick Stat Columns */}
          <View style={[styles.statsRow, { borderTopColor: colors.borderLight }]}>
            <TouchableOpacity
              onPress={() => router.push('/academic/timetable')}
              style={styles.statCol}
            >
              <Text style={[typography.heading, { color: colors.text, fontSize: 18, lineHeight: 24 }]}>
                4
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                Today's Classes
              </Text>
            </TouchableOpacity>

            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />

            <TouchableOpacity
              onPress={() => router.push('/academic/assignments')}
              style={styles.statCol}
            >
              <Text style={[typography.heading, { color: colors.warning, fontSize: 18, lineHeight: 24 }]}>
                2
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                Due Tasks
              </Text>
            </TouchableOpacity>

            <View style={[styles.statDivider, { backgroundColor: colors.border }]} />

            <TouchableOpacity
              onPress={() => router.push('/academic/analytics')}
              style={styles.statCol}
            >
              <Text style={[typography.heading, { color: colors.primary, fontSize: 18, lineHeight: 24 }]}>
                8.4
              </Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                Current GPA
              </Text>
            </TouchableOpacity>
          </View>
        </Card>

        {/* Campus Hub Section Header */}
        <View style={styles.sectionHeaderWrap}>
          <View>
            <Text style={[typography.heading, { color: colors.text }]}>
              Campus
            </Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>
              Attendance, Mentoring & Placement
            </Text>
          </View>
        </View>

        {/* Campus Tab Pill Selector */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabPillRow}
        >
          {CAMPUS_TABS.map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                activeOpacity={0.75}
                style={[
                  styles.tabPill,
                  {
                    backgroundColor: isActive
                      ? colors.primary
                      : isDark
                      ? 'rgba(20, 16, 38, 0.68)'
                      : 'rgba(255, 255, 255, 0.82)',
                    borderColor: isActive
                      ? 'rgba(255, 255, 255, 0.22)'
                      : isDark
                      ? colors.glassBorderDark
                      : 'rgba(124, 58, 237, 0.12)',
                    borderTopColor: isActive
                      ? 'rgba(255, 255, 255, 0.65)'
                      : isDark
                      ? 'rgba(255, 255, 255, 0.18)'
                      : 'rgba(255, 255, 255, 0.95)',
                    borderBottomColor: isActive
                      ? 'rgba(0, 0, 0, 0.22)'
                      : isDark
                      ? 'rgba(0, 0, 0, 0.25)'
                      : 'rgba(124, 58, 237, 0.08)',
                  },
                  isActive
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
                {isActive && <View pointerEvents="none" style={styles.pillSheen} />}
                <Ionicons
                  name={tab.icon}
                  size={16}
                  color={isActive ? colors.textInverse : colors.textSecondary}
                />
                <Text
                  style={[
                    typography.captionMedium,
                    {
                      color: isActive ? colors.textInverse : colors.text,
                      fontWeight: isActive ? '600' : '500',
                    },
                  ]}
                >
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Render Active Campus Section */}
        <View style={styles.campusContent}>
          {renderSection()}
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 120,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
    paddingTop: spacing.xs,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  roleBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 1,
    borderRadius: radius.full,
  },
  avatarWrap: {
    position: 'relative',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 2,
  },
  heroCard: {
    marginBottom: spacing.lg,
    padding: spacing.lg,
    borderRadius: radius.xl,
  },
  heroTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  heroTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  analyticsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  attendanceSection: {
    marginBottom: spacing.lg,
  },
  attendanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: spacing.md,
  },
  statCol: {
    alignItems: 'center',
    flex: 1,
  },
  statDivider: {
    width: 1,
    height: 24,
  },
  sectionHeaderWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  tabPillRow: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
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
  campusContent: {
    flex: 1,
  },
});
