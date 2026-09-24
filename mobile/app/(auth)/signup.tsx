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
import { spacing, radius, typography, withAlpha } from '../../components/theme';

export default function SignupScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const signUp = useAuthStore((s) => s.signUp);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [passwordFocused, setPasswordFocused] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSignup = async () => {
    setFieldErrors({});
    setSuccessMessage(null);
    const nextErrors: { email?: string; password?: string; general?: string } = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Enter a valid email address';
    }
    if (!password) {
      nextErrors.password = 'Password is required';
    } else if (password.length < 6) {
      nextErrors.password = 'Password must be at least 6 characters';
    }
    if (nextErrors.email || nextErrors.password) {
      setFieldErrors(nextErrors);
      return;
    }
    setLoading(true);
    const { error, requiresConfirmation } = await signUp(trimmedEmail, password, {
      username: username.trim() || undefined,
    });
    setLoading(false);
    if (error) {
      const lower = error.toLowerCase();
      const friendly = lower.includes('profiles_username_key') || lower.includes('duplicate key')
        ? 'Username already taken, try another username'
        : error;
      const friendlyLower = friendly.toLowerCase();
      if (friendlyLower.includes('user already registered') || friendlyLower.includes('already registered')) {
        setFieldErrors({
          general: friendly,
          email: 'An account with this email already exists',
        });
      } else if (friendlyLower.includes('invalid') && friendlyLower.includes('email')) {
        setFieldErrors({ general: friendly, email: 'Enter a valid email address' });
      } else if (friendlyLower.includes('invalid')) {
        setFieldErrors({ general: friendly, email: 'Check your email', password: 'Check your password' });
      } else if (friendlyLower.includes('username already taken')) {
        setFieldErrors({ general: friendly });
      } else if (friendlyLower.includes('email not confirmed')) {
        setFieldErrors({ general: friendly, email: 'Please confirm your email first' });
      } else {
        setFieldErrors({ general: friendly });
      }
    } else if (requiresConfirmation) {
      setSuccessMessage(`We sent a confirmation link to ${trimmedEmail}. Please verify your email before signing in.`);
    }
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
          <View
            style={[
              styles.hero,
              { backgroundColor: colors.primary },
            ]}
          >
            <Text style={[styles.heroTitle, { color: colors.textInverse }]}>Join vIbeT</Text>
            <Text style={[styles.heroSubtitle, { color: colors.textInverse, opacity: 0.8 }]}>Create your account</Text>
          </View>

          <View style={styles.formContainer}>
            <Card style={styles.formCard}>
              {fieldErrors.general && (
                <View
                  style={[
                    styles.banner,
                    {
                      backgroundColor: withAlpha(colors.error, 0.1),
                      borderColor: withAlpha(colors.error, 0.18),
                    },
                  ]}
                >
                  <Ionicons name="alert-circle-outline" size={18} color={colors.error} />
                  <Text style={[typography.captionMedium, { color: colors.error, flex: 1 }]}>
                    {fieldErrors.general}
                  </Text>
                </View>
              )}
              {successMessage && (
                <View
                  style={[
                    styles.banner,
                    {
                      backgroundColor: withAlpha(colors.success, 0.1),
                      borderColor: withAlpha(colors.success, 0.18),
                    },
                  ]}
                >
                  <Ionicons name="checkmark-circle-outline" size={18} color={colors.success} />
                  <Text style={[typography.captionMedium, { color: colors.success, flex: 1 }]}>
                    {successMessage}
                  </Text>
                </View>
              )}
              {successMessage && (
                <Pressable
                  onPress={() => router.push('/(auth)/login' as any)}
                  style={[styles.successAction, { borderColor: colors.border }]}
                >
                  <Text style={[typography.captionMedium, { color: colors.primary }]}>Go to Login</Text>
                  <Ionicons name="arrow-forward-outline" size={16} color={colors.primary} />
                </Pressable>
              )}
              <Input
                label="Username"
                value={username}
                onChangeText={(v) => {
                  setUsername(v);
                  if (fieldErrors.general) setFieldErrors((prev) => ({ ...prev, general: undefined }));
                }}
                placeholder="Username (optional)"
                autoCapitalize="none"
                leftIcon="person-outline"
              />
              <Input
                label="Email"
                value={email}
                onChangeText={(v) => {
                  setEmail(v);
                  if (fieldErrors.email || fieldErrors.general) {
                    setFieldErrors((prev) => ({ ...prev, email: undefined, general: undefined }));
                  }
                  if (successMessage) setSuccessMessage(null);
                }}
                placeholder="you@college.edu"
                autoCapitalize="none"
                keyboardType="email-address"
                leftIcon="mail-outline"
                error={fieldErrors.email}
              />
              <View style={styles.passwordWrap}>
                <Input
                  label="Password"
                  value={password}
                  onChangeText={(v) => {
                    setPassword(v);
                    if (fieldErrors.password || fieldErrors.general) {
                      setFieldErrors((prev) => ({ ...prev, password: undefined, general: undefined }));
                    }
                  }}
                  placeholder="Min 6 characters"
                  secureTextEntry={!showPassword}
                  leftIcon="lock-closed-outline"
                  error={fieldErrors.password}
                  style={{ paddingRight: 44 }}
                  onFocus={() => setPasswordFocused(true)}
                  onBlur={() => setPasswordFocused(false)}
                />
                <Pressable
                  onPress={() => setShowPassword((v) => !v)}
                  hitSlop={8}
                  style={styles.eyeButton}
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={passwordFocused ? colors.text : colors.textTertiary}
                  />
                </Pressable>
              </View>
              <Button
                title="Create Account"
                size="lg"
                fullWidth
                neumorphic
                icon="person-add-outline"
                onPress={handleSignup}
                loading={loading}
                style={{ marginTop: spacing.md }}
              />
            </Card>

            <Link href="/(auth)/login" asChild>
              <Pressable style={styles.linkContainer}>
                <Text style={[typography.body, { color: colors.textSecondary }]}>
                  Already have an account?{' '}
                  <Text style={{ color: colors.primary, fontWeight: '600' }}>
                    Sign in
                  </Text>
                </Text>
              </Pressable>
            </Link>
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
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xxl,
  },
  formCard: {
    padding: spacing.xl,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.md,
  },
  successAction: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.full,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.lg,
    alignSelf: 'center',
  },
  passwordWrap: {
    position: 'relative',
    justifyContent: 'center',
  },
  eyeButton: {
    position: 'absolute',
    right: 12,
    top: 36,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  linkContainer: {
    marginTop: spacing.xl,
    alignItems: 'center',
    paddingBottom: spacing.xxl,
  },
});
