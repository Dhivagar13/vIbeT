import { useState } from 'react';
import { Alert, Text, Pressable } from 'react-native';
import { Link } from 'expo-router';
import { useAuthStore } from '../../stores/authStore';
import { Screen, Input, Button } from '../../components/ui';
import { colors } from '../../components/theme';

export default function LoginScreen() {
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
    <Screen style={{ justifyContent: 'center' }}>
      <Text style={{ fontSize: 28, fontWeight: '700', textAlign: 'center', marginBottom: 32, color: colors.primary }}>
        vIbeT
      </Text>
      <Input label="Email" value={email} onChangeText={setEmail} placeholder="you@college.edu" autoCapitalize="none" keyboardType="email-address" />
      <Input label="Password" value={password} onChangeText={setPassword} placeholder="Password" secureTextEntry />
      <Button title="Sign In" onPress={handleLogin} loading={loading} />
      <Link href="/(auth)/signup" asChild>
        <Pressable style={{ marginTop: 16, alignItems: 'center' }}>
          <Text style={{ color: colors.primary }}>{"Don't have an account? Sign up"}</Text>
        </Pressable>
      </Link>
    </Screen>
  );
}
