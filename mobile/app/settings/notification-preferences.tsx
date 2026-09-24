import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View, Text, Switch } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAppTheme, withAlpha, spacing, typography, radius } from '../../components/theme';
import { Screen } from '../../components/ui';
import { GlassCard } from '../../components/GlassCard';
import { SectionHeader } from '../../components/SectionHeader';
import { Badge } from '../../components/Badge';

type Prefs = {
  pushEnabled: boolean;
  emailUpdates: boolean;
  inAppMentions: boolean;
  assignmentReminders: boolean;
  announcementAlerts: boolean;
  marketing: boolean;
};

const STORAGE_KEY = 'vibet-notification-prefs';

const DEFAULT_PREFS: Prefs = {
  pushEnabled: true,
  emailUpdates: true,
  inAppMentions: true,
  assignmentReminders: true,
  announcementAlerts: true,
  marketing: false,
};

export default function NotificationPreferencesScreen() {
  const { colors, isDark } = useAppTheme();
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((raw) => {
      if (!raw) return;
      try {
        const parsed = JSON.parse(raw) as Partial<Prefs>;
        setPrefs((prev) => ({ ...prev, ...parsed }));
      } catch {}
    });
  }, []);

  const update = (key: keyof Prefs, value: boolean) => {
    setPrefs((prev) => {
      const next = { ...prev, [key]: value };
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  };

  const Row = ({
    icon,
    title,
    subtitle,
    value,
    onChange,
    last,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    subtitle: string;
    value: boolean;
    onChange: (v: boolean) => void;
    last?: boolean;
  }) => (
    <View
      style={[
        styles.row,
        { borderBottomColor: withAlpha(colors.divider, isDark ? 0.9 : 1), borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth },
      ]}
    >
      <View style={[styles.iconBox, { backgroundColor: withAlpha(colors.primary, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.primary, isDark ? 0.22 : 0.14), borderWidth: 1 }]}>
        <Ionicons name={icon} size={18} color={colors.primary} />
      </View>
      <View style={styles.textWrap}>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>{title}</Text>
        <Text style={[typography.caption, { color: colors.textSecondary }]}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: withAlpha(colors.textTertiary, 0.25), true: withAlpha(colors.primary, 0.9) }}
        thumbColor={colors.surface}
        ios_backgroundColor={withAlpha(colors.textTertiary, 0.2)}
      />
    </View>
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.headerRow}>
          <View style={[styles.headerIcon, { backgroundColor: withAlpha(colors.primary, isDark ? 0.18 : 0.1), borderColor: withAlpha(colors.primary, isDark ? 0.22 : 0.14) }]}>
            <Ionicons name="notifications-outline" size={22} color={colors.primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[typography.subtitle, { color: colors.text }]}>Notifications</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, marginTop: 2 }]}>Manage push, email and in-app alerts</Text>
          </View>
          <Badge label={prefs.pushEnabled ? 'Active' : 'Muted'} color={prefs.pushEnabled ? colors.success : colors.textTertiary} />
        </View>

        <Animated.View entering={FadeInDown.delay(60).duration(380)}>
          <SectionHeader title="General" />
          <GlassCard style={styles.card}>
            <Row
              icon="notifications-outline"
              title="Push Notifications"
              subtitle="Receive alerts on your device"
              value={prefs.pushEnabled}
              onChange={(v) => update('pushEnabled', v)}
            />
            <Row
              icon="mail-outline"
              title="Email Updates"
              subtitle="Weekly digest and important emails"
              value={prefs.emailUpdates}
              onChange={(v) => update('emailUpdates', v)}
            />
            <Row
              icon="chatbubble-outline"
              title="In-App Mentions"
              subtitle="When someone mentions you"
              value={prefs.inAppMentions}
              onChange={(v) => update('inAppMentions', v)}
              last
            />
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(140).duration(380)}>
          <SectionHeader title="Academic" />
          <GlassCard style={styles.card}>
            <Row
              icon="book-outline"
              title="Assignment Reminders"
              subtitle="Due dates and submissions"
              value={prefs.assignmentReminders}
              onChange={(v) => update('assignmentReminders', v)}
            />
            <Row
              icon="megaphone-outline"
              title="Announcements"
              subtitle="Course and campus announcements"
              value={prefs.announcementAlerts}
              onChange={(v) => update('announcementAlerts', v)}
              last
            />
          </GlassCard>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(220).duration(380)}>
          <SectionHeader title="Other" />
          <GlassCard style={styles.card}>
            <Row
              icon="gift-outline"
              title="Marketing"
              subtitle="Product updates and offers"
              value={prefs.marketing}
              onChange={(v) => update('marketing', v)}
              last
            />
          </GlassCard>
        </Animated.View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginBottom: spacing.xs,
  },
  headerIcon: {
    width: 46,
    height: 46,
    borderRadius: radius.lg,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  card: {
    padding: 0,
    paddingHorizontal: spacing.lg,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.md,
    gap: spacing.md,
  },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
    gap: 2,
  },
});
