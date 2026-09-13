import { ScrollView, StyleSheet, View, Text, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Constants from 'expo-constants';
import { useAppTheme, withAlpha, spacing, typography } from '../../components/theme';
import { Screen, Card } from '../../components/ui';

export default function AboutScreen() {
  const { colors } = useAppTheme();
  const version = Constants.expoConfig?.version ?? '1.0.0';

  return (
    <Screen>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={[styles.logoBox, { backgroundColor: withAlpha(colors.primary, 0.12) }]}>
          <Ionicons name="sparkles-outline" size={32} color={colors.primary} />
        </View>
        <Text style={[typography.title, { color: colors.text, textAlign: 'center' }]}>vIbeT</Text>
        <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center' }]}>
          Campus learning and community platform
        </Text>

        <Card glass style={styles.versionCard}>
          <View style={styles.versionRow}>
            <View style={[styles.iconBox, { backgroundColor: withAlpha(colors.primary, 0.1) }]}>
              <Ionicons name="cube-outline" size={18} color={colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[typography.bodyMedium, { color: colors.text }]}>App Version</Text>
              <Text style={[typography.caption, { color: colors.textSecondary }]}>v{version}</Text>
            </View>
            <Text style={[typography.captionMedium, { color: colors.textTertiary }]}>Build 1</Text>
          </View>
        </Card>

        <Card glass style={styles.card}>
          <Text style={[typography.bodyMedium, { color: colors.text }]}>About vIbeT</Text>
          <Text style={[typography.body, { color: colors.textSecondary, lineHeight: 22 }]}>
            vIbeT connects students, faculty and campus life in one place. Discover courses, join discussions, attend events, and collaborate with your community.
          </Text>
        </Card>

        <Card glass style={styles.linkCard}>
          <View style={styles.linkRow}>
            <Ionicons name="mail-outline" size={18} color={colors.primary} />
            <Text
              style={[typography.bodyMedium, { color: colors.text, flex: 1 }]}
              onPress={() => Linking.openURL('mailto:support@vibet.app')}
            >
              Contact Support
            </Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </View>
          <View style={styles.linkRow}>
            <Ionicons name="star-outline" size={18} color={colors.primary} />
            <Text
              style={[typography.bodyMedium, { color: colors.text, flex: 1 }]}
              onPress={() => Linking.openURL('https://example.com/feedback')}
            >
              Send Feedback
            </Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </View>
          <View style={[styles.linkRow, { borderBottomWidth: 0 }]}>
            <Ionicons name="shield-checkmark-outline" size={18} color={colors.primary} />
            <Text
              style={[typography.bodyMedium, { color: colors.text, flex: 1 }]}
              onPress={() => Linking.openURL('https://example.com/licenses')}
            >
              Licenses
            </Text>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </View>
        </Card>

        <Text style={[typography.caption, { color: colors.textTertiary, textAlign: 'center', marginTop: spacing.md }]}>
          Made for campus. Crafted with care.
        </Text>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  logoBox: {
    width: 72,
    height: 72,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginTop: spacing.lg,
  },
  versionCard: {
    padding: 0,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  versionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  card: {
    gap: spacing.sm,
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
