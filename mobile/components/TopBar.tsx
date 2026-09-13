import { useState } from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { hrefs } from '../lib/routing';
import { GlassCard } from './GlassCard';
import { SearchBar } from './SearchBar';
import { Avatar } from './Avatar';
import { useAppTheme, spacing, radius, typography } from './theme';
import { useBreakpoint } from './Responsive';
import { useAuthStore } from '../stores/authStore';
import { useThemeStore } from '../stores/themeStore';
import { useUnreadCount } from '../hooks/notifications';

export interface TopBarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  onSearchSubmit?: (value: string) => void;
  placeholder?: string;
}

export function TopBar({
  searchValue: controlledValue,
  onSearchChange,
  onSearchSubmit,
  placeholder = 'Search courses, notes, drives…',
}: TopBarProps) {
  const { colors, isDark } = useAppTheme();
  const { isMobile, isTabletUp } = useBreakpoint();
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);
  const preference = useThemeStore((s) => s.preference);
  const setPreference = useThemeStore((s) => s.setPreference);
  const { count: unreadCount } = useUnreadCount(30000);

  const [internalValue, setInternalValue] = useState('');
  const isControlled = controlledValue !== undefined;
  const value = isControlled ? controlledValue : internalValue;

  const handleChange = (text: string) => {
    if (!isControlled) setInternalValue(text);
    onSearchChange?.(text);
  };

  const handleThemeToggle = () => {
    // Toggle light/dark; if system, set to opposite of current resolved isDark
    const next = isDark ? 'light' : 'dark';
    setPreference(next);
  };

  // Hidden on mobile - mobile uses bottom nav
  if (isMobile) return null;

  const avatarLabel = profile?.full_name ?? profile?.username ?? 'User';
  const avatarUri = profile?.avatar_url ?? null;

  return (
    <GlassCard
      style={[
        styles.wrapper,
        {
          marginHorizontal: spacing.lg,
          marginTop: Platform.OS === 'web' ? spacing.lg : spacing.md,
          // Ensure TopBar does not overflow on web
          maxWidth: 1440,
          alignSelf: 'center',
          width: '100%',
        },
      ]}
      intensity={isDark ? 45 : 38}
    >
      <View style={styles.inner}>
        {/* Left: Brand (web/tablet only subtle) */}
        <View style={styles.brandWrap}>
          <View
            style={[
              styles.brandDot,
              { backgroundColor: colors.primary },
            ]}
          />
          <Text style={[styles.brandText, { color: colors.text }]} numberOfLines={1}>
            vIbeT
          </Text>
          {isTabletUp && (
            <Text style={[styles.brandSub, { color: colors.textTertiary }]} numberOfLines={1}>
              Learn • Campus • Create
            </Text>
          )}
        </View>

        {/* Center: Search */}
        <View style={styles.searchWrap}>
          <SearchBar
            value={value ?? ''}
            onChangeText={handleChange}
            placeholder={placeholder}
            onClear={() => handleChange('')}
            style={styles.searchInput}
          />
        </View>

        {/* Right: Actions */}
        <View style={styles.actions}>
          {/* Theme toggle */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Switch to ${isDark ? 'light' : 'dark'} mode, currently ${preference}`}
            onPress={handleThemeToggle}
            style={({ pressed }) => [
              styles.iconButton,
              {
                backgroundColor: isDark ? colors.surfaceElevated : 'rgba(245, 243, 251, 0.9)',
                borderColor: colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Ionicons
              name={isDark ? 'sunny-outline' : 'moon-outline'}
              size={18}
              color={colors.textSecondary}
            />
          </Pressable>

          {/* Notifications */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Notifications, ${unreadCount} unread`}
            onPress={() => router.push(hrefs.notificationsTab())}
            style={({ pressed }) => [
              styles.iconButton,
              {
                backgroundColor: isDark ? colors.surfaceElevated : 'rgba(245, 243, 251, 0.9)',
                borderColor: colors.border,
                opacity: pressed ? 0.85 : 1,
              },
            ]}
          >
            <Ionicons name="notifications-outline" size={19} color={colors.textSecondary} />
            {unreadCount > 0 && (
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: colors.error,
                    borderColor: colors.surface,
                    minWidth: unreadCount > 99 ? 22 : 18,
                  },
                ]}
              >
                <Text style={styles.badgeText} numberOfLines={1}>
                  {unreadCount > 99 ? '99+' : String(unreadCount)}
                </Text>
              </View>
            )}
          </Pressable>

          {/* Divider */}
          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          {/* Profile */}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Profile, ${avatarLabel}`}
            onPress={() => router.push(hrefs.profileTab())}
            style={({ pressed }) => [{ opacity: pressed ? 0.88 : 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }]}
          >
            <View style={styles.profileTextWrap}>
              <Text style={[styles.profileName, { color: colors.text }]} numberOfLines={1}>
                {avatarLabel}
              </Text>
              {profile?.role && (
                <Text style={[styles.profileRole, { color: colors.textTertiary }]} numberOfLines={1}>
                  {profile.role.replace(/_/g, ' ')}
                </Text>
              )}
            </View>
            <Avatar uri={avatarUri} name={avatarLabel} size={36} />
          </Pressable>
        </View>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm + 2,
    borderRadius: radius.xl,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
    flexWrap: 'nowrap',
  },
  brandWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minWidth: 0,
    flexShrink: 0,
  },
  brandDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  brandText: {
    ...typography.subtitle,
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.3,
  },
  brandSub: {
    ...typography.caption,
    fontSize: 11,
    marginLeft: spacing.xs,
    // Hide on narrow tablet if needed via parent conditional
  },
  searchWrap: {
    flex: 1,
    minWidth: 180,
    maxWidth: 560,
  },
  searchInput: {
    width: '100%',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flexShrink: 0,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    position: 'relative',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -4,
    height: 18,
    paddingHorizontal: 4,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
    lineHeight: 12,
    textAlign: 'center',
  } as const,
  divider: {
    width: 1,
    height: 28,
    marginHorizontal: spacing.xs,
  },
  profileTextWrap: {
    maxWidth: 140,
    alignItems: 'flex-end',
  },
  profileName: {
    ...typography.captionMedium,
    fontWeight: '600',
    fontSize: 13,
    lineHeight: 16,
  },
  profileRole: {
    ...typography.small,
    fontSize: 11,
    lineHeight: 12,
    textTransform: 'capitalize',
  },
});
