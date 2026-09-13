import { ScrollView, StyleSheet, View, Text, Switch, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { hrefs } from '../../lib/routing';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { useThemeStore } from '../../stores/themeStore';
import { useAppTheme, withAlpha, spacing, radius, typography } from '../../components/theme';
import { Screen, Card, Button } from '../../components/ui';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { ListItem } from '../../components/ListItem';
import { SectionHeader } from '../../components/SectionHeader';
import { SegmentedControl } from '../../components/SegmentedControl';

export default function ProfileTabScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const signOut = useAuthStore((s) => s.signOut);
  const preference = useThemeStore((s) => s.preference);
  const setPreference = useThemeStore((s) => s.setPreference);
  const tabStyle = useThemeStore((s) => s.tabStyle);
  const setTabStyle = useThemeStore((s) => s.setTabStyle);

  const roleLabel = profile?.role
    ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1)
    : 'Student';

  const roleBadgeColor =
    profile?.role === 'admin' ? colors.primary
    : profile?.role === 'faculty' ? colors.success
    : colors.info;

  const toggleTheme = () => {
    setPreference(isDark ? 'light' : 'dark');
  };

  const preferenceLabel =
    preference === 'system' ? 'System' : isDark ? 'Dark' : 'Light';

  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out of vIbeT?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Card on Settings Page Itself */}
        <Card glass style={styles.headerCard}>
          <Avatar
            uri={profile?.avatar_url}
            name={profile?.full_name || profile?.username}
            size={80}
          />
          <Text
            style={[
              typography.heading,
              { color: colors.text, marginTop: spacing.md },
            ]}
          >
            {profile?.full_name || profile?.username || 'User'}
          </Text>

          {profile?.username ? (
            <Text
              style={[
                typography.captionMedium,
                { color: colors.textSecondary, marginTop: 2 },
              ]}
            >
              @{profile.username}
            </Text>
          ) : null}

          <View style={styles.badgeRow}>
            <Badge
              label={roleLabel}
              color={roleBadgeColor}
            />
            {profile?.department_id ? (
              <Badge
                label={profile.department_id}
                color={colors.primary}
              />
            ) : null}
          </View>

          {profile?.bio ? (
            <View style={styles.bioBox}>
              <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>
                {profile.bio}
              </Text>
            </View>
          ) : null}

          <Button
            title="Edit Profile"
            variant="secondary"
            size="sm"
            icon="create-outline"
            style={styles.editProfileBtn}
            onPress={() => router.push('/profile/edit')}
          />
        </Card>

        {/* Appearance Settings */}
        <SectionHeader title="Appearance" />
        <Card glass style={styles.menuCard}>
          <ListItem
            title={isDark ? 'Dark Mode' : 'Light Mode'}
            subtitle={preferenceLabel}
            rightElement={
              <Switch
                value={isDark}
                onValueChange={toggleTheme}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor={colors.surface}
              />
            }
          />
          <SegmentedControl
            options={[
              { value: 'morph', label: 'Adaptive', icon: 'sparkles-outline' },
              { value: 'pill', label: 'Pill', icon: 'ellipse-outline' },
            ]}
            selected={tabStyle}
            onSelect={(value) => setTabStyle(value === 'pill' ? 'pill' : 'morph')}
            style={{ marginTop: spacing.sm }}
          />
        </Card>

        {/* Explore Shortcuts */}
        <SectionHeader title="Explore & Growth" />
        <Card glass style={styles.menuCard}>
          <ListItem
            title="Skills Assessment"
            subtitle="Track technical and soft skills"
            onPress={() => router.push(hrefs.skills())}
          />
          <ListItem
            title="Career Paths"
            subtitle="Resume templates and mock interview prep"
            onPress={() => router.push(hrefs.career())}
          />
          <ListItem
            title="Quiz Analytics"
            subtitle="Performance scores and accuracy"
            onPress={() => router.push(hrefs.analytics())}
          />
          <ListItem
            title="Leaderboard"
            subtitle="Rank by quiz scores and streaks"
            onPress={() => router.push(hrefs.leaderboard())}
          />
          <ListItem
            title="Achievements"
            subtitle="Badges, milestone points and trophies"
            onPress={() => router.push(hrefs.achievements())}
          />
          <ListItem
            title="Onboarding Tour"
            subtitle="Replay welcome walkthrough"
            onPress={() => router.push(hrefs.onboarding())}
            style={{ borderBottomWidth: 0 }}
          />
        </Card>

        {/* Notifications Settings */}
        <SectionHeader title="Notifications" />
        <Card glass style={styles.menuCard}>
          <ListItem
            title="Notification Preferences"
            subtitle="Course, system and chat alerts"
            onPress={() => router.push(hrefs.notificationPreferences())}
            style={{ borderBottomWidth: 0 }}
          />
        </Card>

        {/* Privacy & Legal Settings */}
        <SectionHeader title="Privacy & Legal" />
        <Card glass style={styles.menuCard}>
          <ListItem
            title="Privacy Policy"
            subtitle="Data protection and privacy guidelines"
            onPress={() => router.push(hrefs.privacy())}
          />
          <ListItem
            title="About vIbeT"
            subtitle="Version 1.0.0, architecture and team"
            onPress={() => router.push(hrefs.about())}
            style={{ borderBottomWidth: 0 }}
          />
        </Card>

        {/* Account Management */}
        <SectionHeader title="Account" />
        <Card glass style={styles.menuCard}>
          <ListItem
            title="Edit Profile Info"
            subtitle="Update name, avatar and details"
            onPress={() => router.push('/profile/edit')}
          />
          <ListItem
            title="Sign Out"
            subtitle="Log out from this device"
            onPress={handleSignOut}
            style={{ borderBottomWidth: 0 }}
            rightElement={<Ionicons name="log-out-outline" size={20} color={colors.error} />}
          />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    gap: spacing.md,
    paddingBottom: 120,
  },
  headerCard: {
    alignItems: 'center',
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.xxl,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  bioBox: {
    marginTop: spacing.md,
    paddingHorizontal: spacing.md,
  },
  editProfileBtn: {
    marginTop: spacing.md,
    minWidth: 140,
  },
  menuCard: {
    padding: 0,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.xl,
    overflow: 'hidden',
  },
});
