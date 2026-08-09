import { ScrollView, Text, StyleSheet } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import { useThemeStore } from '../../stores/themeStore';
import { useAppTheme } from '../../app/_layout';
import { Screen, Card } from '../../components/ui';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { ListItem } from '../../components/ListItem';
import { spacing, typography } from '../../components/theme';

export default function ProfileTabScreen() {
  const router = useRouter();
  const { colors, isDark } = useAppTheme();
  const { profile, signOut } = useAuthStore();
  const setPreference = useThemeStore((s) => s.setPreference);

  const roleLabel = profile?.role
    ? profile.role.charAt(0).toUpperCase() + profile.role.slice(1)
    : '';

  const roleBadgeColor =
    profile?.role === 'admin' ? colors.primary
    : profile?.role === 'faculty' ? colors.success
    : colors.info;

  const toggleTheme = () => {
    setPreference(isDark ? 'light' : 'dark');
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Card */}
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
          {roleLabel ? (
            <Badge
              label={roleLabel}
              color={roleBadgeColor}
              style={{ marginTop: spacing.sm }}
            />
          ) : null}
          {profile?.department_id ? (
            <Text
              style={[
                typography.caption,
                { color: colors.textSecondary, marginTop: spacing.sm },
              ]}
            >
              {profile.department_id}
            </Text>
          ) : null}
        </Card>

        {/* Bio */}
        {profile?.bio ? (
          <Card glass>
            <Text
              style={[
                typography.captionMedium,
                { color: colors.textSecondary, marginBottom: spacing.xs },
              ]}
            >
              About
            </Text>
            <Text style={[typography.body, { color: colors.text }]}>
              {profile.bio}
            </Text>
          </Card>
        ) : null}

        {/* Menu */}
        <Card glass style={styles.menuCard}>
          <ListItem
            title="Edit Profile"
            onPress={() => router.push('/profile/edit')}
            rightElement={
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                {profile?.full_name || ''}
              </Text>
            }
          />
          <ListItem
            title={isDark ? 'Light Mode' : 'Dark Mode'}
            onPress={toggleTheme}
          />
          <ListItem
            title="Sign Out"
            onPress={signOut}
            style={{ borderBottomWidth: 0 }}
          />
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    gap: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  headerCard: {
    alignItems: 'center',
    paddingVertical: spacing.xxl,
  },
  menuCard: {
    padding: 0,
    paddingHorizontal: spacing.lg,
    overflow: 'hidden',
  },
});
