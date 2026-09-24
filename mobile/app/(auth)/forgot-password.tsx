import { useState } from 'react';
import {
  Text,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  View,
  StyleSheet,
} from 'react-native';
import { Link, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { Screen, Input, Button, Card } from '../../components/ui';
import { useAppTheme } from '../../components/theme';
import { spacing, radius, typography } from '../../components/theme';

export default function ForgotPasswordScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const resetPassword = useAuthStore((s) => s.resetPassword);
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

  const handleSubmit = async () => {
    const trimmed = email.trim();
    if (!trimmed) {
      setError('Email is required');
      return;
    }
    if (!validateEmail(trimmed)) {
      setError('Enter a valid email address');
      return;
    }
    setError(null);
    setLoading(true);
    const { error: resetError } = await resetPassword(trimmed);
    setLoading(false);
    if (resetError) {
      setError(resetError);
      return;
    }
    setSuccess(true);
  };

  return (
    <Screen style={{ padding: 0 }}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={[styles.hero, { backgroundColor: colors.primary }]}>
            <Text style={[styles.heroTitle, { color: colors.textInverse }]}>Reset Password</Text>
            <Text style={[styles.heroSubtitle, { color: colors.textInverse, opacity: 0.8 }]}>
              Enter your email to receive a reset link
            </Text>
          </View>

          <View style={styles.formContainer}>
            {success ? (
              <Card style={styles.successCard}>
                <View
                  style={[
                    styles.successIconRing,
                    { backgroundColor: colors.successLight, borderColor: colors.success },
                  ]}
                >
                  <Ionicons name="checkmark" size={36} color={colors.success} />
                </View>
                <Text style={[styles.successTitle, { color: colors.text }]}>Check your email</Text>
                <Text style={[styles.successSubtitle, { color: colors.textSecondary }]}>
                  We sent a password reset link to {email.trim()}. Check your inbox and follow the
                  instructions to reset your password.
                </Text>
                <Button
                  title="Back to Login"
                  variant="secondary"
                  size="lg"
                  fullWidth
                  icon="arrow-back-outline"
                  onPress={() => router.replace('/(auth)/login' as any)}
                  style={{ marginTop: spacing.xl }}
                />
              </Card>
            ) : (
              <Card style={styles.formCard}>
                <Input
                  label="Email"
                  value={email}
                  onChangeText={(v) => {
                    setEmail(v);
                    if (error) setError(null);
                  }}
                  placeholder="you@college.edu"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  leftIcon="mail-outline"
                  error={error ?? undefined}
                />
                <Button
                  title="Send Reset Link"
                  size="lg"
                  fullWidth
                  neumorphic
                  icon="mail-outline"
                  onPress={handleSubmit}
                  loading={loading}
                  style={{ marginTop: spacing.md }}
                />
              </Card>
            )}

            {!success && (
              <Link href="/(auth)/login" asChild>
                <Pressable style={styles.linkContainer}>
                  <Text style={[typography.body, { color: colors.textSecondary }]}>
                    Remember your password?{' '}
                    <Text style={{ color: colors.primary, fontWeight: '600' }}>Login</Text>
                  </Text>
                </Pressable>
              </Link>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: {
    paddingTop: 80,
    paddingBottom: 48,
    paddingHorizontal: spacing.xl,
    alignItems: 'center',
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
  },
  heroTitle: {
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: 1,
  },
  heroSubtitle: {
    fontSize: 16,
    fontWeight: '400',
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
  },
  formCard: {
    padding: spacing.xl,
  },
  successCard: {
    padding: spacing.xl,
    alignItems: 'center',
  },
  successIconRing: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 3,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: '700',
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  successSubtitle: {
    fontSize: 16,
    fontWeight: '400',
    lineHeight: 24,
    textAlign: 'center',
  },
  linkContainer: {
    marginTop: spacing.xl,
    alignItems: 'center',
    paddingBottom: spacing.xxl,
  },
});
