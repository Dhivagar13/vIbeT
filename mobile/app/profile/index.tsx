import { useRouter } from 'expo-router';
import { Text, View, Image, StyleSheet } from 'react-native';
import { useAuthStore } from '../../stores/authStore';
import { useAppTheme } from '../../app/_layout';
import { Screen, Card, Button } from '../../components/ui';

export default function ProfileScreen() {
  const router = useRouter();
  const { colors } = useAppTheme();
  const { profile, signOut } = useAuthStore();

  return (
    <Screen>
      <Card style={styles.card}>
        {profile?.avatar_url ? (
          <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, { backgroundColor: colors.primary, justifyContent: 'center', alignItems: 'center' }]}>
            <Text style={[styles.avatarText, { color: colors.textInverse }]}>
              {(profile?.full_name || profile?.username || '?').charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
        <Text style={[styles.name, { color: colors.text }]}>{profile?.full_name || profile?.username || 'User'}</Text>
        <Text style={[styles.role, { color: colors.textSecondary }]}>{profile?.role}</Text>
      </Card>
      <Button
        title="Edit Profile"
        onPress={() => router.push('/profile/edit')}
        style={styles.btn}
      />
      <Button title="Sign Out" variant="ghost" onPress={signOut} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', marginBottom: 16, paddingVertical: 24 },
  avatar: { width: 80, height: 80, borderRadius: 40, marginBottom: 12 },
  avatarText: { fontSize: 32, fontWeight: '700' },
  name: { fontSize: 20, fontWeight: '700' },
  role: { fontSize: 14, marginTop: 4 },
  btn: { marginBottom: 12 },
});
