import { useState } from 'react';
import { Alert, Text, Pressable } from 'react-native';
import { Link } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import { Screen, Input, Button } from '../../components/ui';
import { colors } from '../../components/theme';

export default function SignupScreen() {
  const signUp = useAuthStore((s) => s.signUp);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Error', 'Email and password required');
      return;
    }
    setLoading(true);
    const { error } = await signUp(email.trim(), password, { username: username.trim() || undefined });
    setLoading(false);
    if (error) Alert.alert('Signup Failed', error);
  };

  return (
    <Screen style={{ justifyContent: 'center' }}>
      <Text style={{ fontSize: 28, fontWeight: '700', textAlign: 'center', marginBottom: 32, color: colors.primary }}>
        Create Account
      </Text>
      <Input label="Email" value={email} onChangeText={setEmail} placeholder="you@college.edu" autoCapitalize="none" keyboardType="email-address" />
      <Input label="Username" value={username} onChangeText={setUsername} placeholder="Username (optional)" autoCapitalize="none" />
      <Input label="Password" value={password} onChangeText={setPassword} placeholder="Min 6 characters" secureTextEntry />
      <Button title="Sign Up" onPress={handleSignup} loading={loading} />
      <Link href="/(auth)/login" asChild>
        <Pressable style={{ marginTop: 16, alignItems: 'center' }}>
          <Text style={{ color: colors.primary }}>Already have an account? Sign in</Text>
        </Pressable>
      </Link>
    </Screen>
  );
}
