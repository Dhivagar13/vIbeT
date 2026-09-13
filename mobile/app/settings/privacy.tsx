import { ScrollView, StyleSheet, View, Text, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme, withAlpha, spacing, typography } from '../../components/theme';
import { Screen, Card } from '../../components/ui';
import { SectionHeader } from '../../components/SectionHeader';

export default function PrivacyScreen() {
  const { colors } = useAppTheme();

  const Section = ({
    icon,
    title,
    children,
  }: {
    icon: keyof typeof Ionicons.glyphMap;
    title: string;
    children: string;
  }) => (
    <Card glass style={styles.card}>
      <View style={styles.sectionHead}>
        <View style={[styles.iconBox, { backgroundColor: withAlpha(colors.info, 0.12) }]}>
          <Ionicons name={icon} size={18} color={colors.info} />
        </View>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>{title}</Text>
      </View>
      <Text style={[typography.body, { color: colors.textSecondary, lineHeight: 22 }]}>{children}</Text>
    </Card>
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.headerIcon, { backgroundColor: withAlpha(colors.info, 0.12) }]}>
          <Ionicons name="shield-checkmark-outline" size={28} color={colors.info} />
        </View>
        <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>Privacy</Text>
        <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>
          How your data is handled at vIbeT
        </Text>

        <SectionHeader title="Data Collection" />
        <Section icon="document-text-outline" title="What we collect">
          vIbeT collects profile information, learning activity, and usage analytics to personalize your experience. We do not sell your data to third parties.
        </Section>

        <SectionHeader title="Storage" />
        <Section icon="cloud-outline" title="Where data is stored">
          Data is stored securely with Supabase using encrypted connections. Media assets are stored in private storage buckets with access scoped to your account.
        </Section>

        <SectionHeader title="Account Deletion" />
        <Section icon="trash-outline" title="Delete your account">
          You can request deletion of your account and associated data from the Edit Profile screen or by contacting support. Deletion is processed within 30 days.
        </Section>

        <SectionHeader title="Links" />
        <Card glass style={styles.linkCard}>
          <View style={styles.linkRow}>
            <Ionicons name="lock-closed-outline" size={18} color={colors.primary} />
            <Text
              style={[typography.bodyMedium, { color: colors.primary }]}
              onPress={() => Linking.openURL('https://example.com/privacy')}
            >
              Privacy Policy
            </Text>
            <Ionicons name="open-outline" size={14} color={colors.textTertiary} style={{ marginLeft: 'auto' }} />
          </View>
          <View style={[styles.linkRow, { borderBottomWidth: 0 }]}>
            <Ionicons name="document-outline" size={18} color={colors.primary} />
            <Text
              style={[typography.bodyMedium, { color: colors.primary }]}
              onPress={() => Linking.openURL('https://example.com/terms')}
            >
              Terms of Service
            </Text>
            <Ionicons name="open-outline" size={14} color={colors.textTertiary} style={{ marginLeft: 'auto' }} />
          </View>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  headerIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: spacing.sm,
  },
  card: {
    gap: spacing.sm,
  },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  linkCard: {
    padding: 0,
    paddingHorizontal: spacing.lg,
    overflow: 'hidden',
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
  },
});
