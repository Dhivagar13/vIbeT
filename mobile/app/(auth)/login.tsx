import { useState } from 'react';
import {
  Alert,
  Text,
  Pressable,
  KeyboardAvoidingView,
  ScrollView,
  Platform,
  View,
  StyleSheet,
} from 'react-native';
import { Link } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import { Screen, Input, Button, Card } from '../../components/ui';
import { useAppTheme } from '../../app/_layout';
import { spacing, radius, typography } from '../../components/theme';

export default function LoginScreen() {
  const { colors } = useAppTheme();
  const signIn = useAuthStore((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Error', 'Email and password required');
      return;
    }
    setLoading(true);
    const { error } = await signIn(email.trim(), password);
    setLoading(false);
    if (error) Alert.alert('Login Failed', error);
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
          {/* Hero Header */}
          <View
            style={[
              styles.hero,
              { backgroundColor: colors.primary },
            ]}
          >
            <Text style={[styles.heroTitle, { color: colors.textInverse }]}>vIbeT</Text>
            <Text style={[styles.heroSubtitle, { color: colors.textInverse, opacity: 0.8 }]}>College Platform</Text>
          </View>

          {/* Form Card */}
          <View style={styles.formContainer}>
            <Card style={styles.formCard}>
              <Input
                label="Email"
                value={email}
                onChangeText={setEmail}
                placeholder="you@college.edu"
                autoCapitalize="none"
                keyboardType="email-address"
                leftIcon="mail-outline"
              />
              <Input
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                secureTextEntry
                leftIcon="lock-closed-outline"
              />
              <Button
                title="Sign In"
                onPress={handleLogin}
                loading={loading}
                style={{ marginTop: spacing.sm }}
              />
            </Card>

            <Link href="/(auth)/signup" asChild>
              <Pressable style={styles.linkContainer}>
                <Text style={[typography.body, { color: colors.textSecondary }]}>
                  Don't have an account?{' '}
                  <Text style={{ color: colors.primary, fontWeight: '600' }}>
                    Sign up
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
  linkContainer: {
    marginTop: spacing.xl,
    alignItems: 'center',
  },
});
