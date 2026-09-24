import { useState, useMemo } from 'react';
import { Alert, ScrollView, KeyboardAvoidingView, Platform, View, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/authStore';
import { profilesApi, uploadApi } from '../../lib/api';
import { useAppTheme } from '../../components/theme';
import { Screen, Input, Button, Card } from '../../components/ui';
import { Avatar } from '../../components/Avatar';
import { Chip } from '../../components/Chip';
import { SectionHeader } from '../../components/SectionHeader';
import { spacing } from '../../components/theme';

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];

export default function EditProfileScreen() {
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const refreshProfile = useAuthStore((s) => s.refreshProfile);

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [username, setUsername] = useState(profile?.username || '');
  const [bio, setBio] = useState(profile?.bio || '');
  const [departmentId, setDepartmentId] = useState(profile?.department_id || '');
  const [skills, setSkills] = useState<string[]>(profile?.skills || []);
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(false);

  const isDirty = useMemo(() => {
    return (
      fullName.trim() !== (profile?.full_name || '') ||
      username.trim() !== (profile?.username || '') ||
      bio.trim() !== (profile?.bio || '') ||
      departmentId !== (profile?.department_id || '') ||
      JSON.stringify(skills) !== JSON.stringify(profile?.skills || [])
    );
  }, [fullName, username, bio, departmentId, skills, profile]);

  const handleAvatar = async () => {
    if (!profile) return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (result.canceled || !result.assets?.[0]) return;
    try {
      const blob = await fetch(result.assets[0].uri).then((r) => r.blob());
      const url = await uploadApi.uploadAvatar(profile.id, blob);
      await profilesApi.update(profile.id, { avatar_url: url });
      await refreshProfile();
      Alert.alert('Success', 'Avatar updated');
    } catch {
      Alert.alert('Error', 'Failed to upload avatar');
    }
  };

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const handleSave = async () => {
    if (!profile) return;
    setLoading(true);
    try {
      await profilesApi.update(profile.id, {
        full_name: fullName.trim() || null,
        username: username.trim() || null,
        bio: bio.trim() || null,
        department_id: departmentId || null,
        skills,
      });
      await refreshProfile();
      Alert.alert('Success', 'Profile updated');
    } catch {
      Alert.alert('Error', 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Screen>
          {/* Avatar Section */}
          <View style={styles.avatarSection}>
            <Avatar
              uri={profile?.avatar_url}
              name={profile?.full_name || profile?.username}
              size={80}
            />
            <Button
              title="Change Photo"
              variant="secondary"
              size="sm"
              icon="camera-outline"
              onPress={handleAvatar}
              style={{ marginTop: spacing.md }}
            />
          </View>

          {/* Personal Info */}
          <SectionHeader title="Personal Info" />
          <Card>
            <Input
              label="Full Name"
              value={fullName}
              onChangeText={setFullName}
              placeholder="Your name"
              leftIcon="person-outline"
            />
            <Input
              label="Username"
              value={username}
              onChangeText={setUsername}
              placeholder="Username"
              leftIcon="at-outline"
            />
            <Input
              label="Bio"
              value={bio}
              onChangeText={setBio}
              placeholder="About you"
              leftIcon="document-text-outline"
              multiline
              numberOfLines={3}
              style={{ textAlignVertical: 'top' }}
            />
          </Card>

          {/* Academic */}
          <SectionHeader title="Academic" />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipScroll}
          >
            {DEPARTMENTS.map((d) => (
              <Chip
                key={d}
                label={d}
                selected={departmentId === d}
                onPress={() => setDepartmentId(departmentId === d ? '' : d)}
              />
            ))}
          </ScrollView>

          {/* Skills */}
          <SectionHeader title="Skills" />
          <View style={styles.skillRow}>
            <View style={{ flex: 1 }}>
              <Input
                value={skillInput}
                onChangeText={setSkillInput}
                placeholder="Add a skill"
              />
            </View>
            <Button
              title="Add"
              size="sm"
              onPress={addSkill}
              style={{ alignSelf: 'flex-start', marginTop: spacing.xs }}
            />
          </View>
          <View style={styles.chipRow}>
            {skills.map((s) => (
              <Chip
                key={s}
                label={`${s}  \u2715`}
                onPress={() => removeSkill(s)}
              />
            ))}
          </View>

          {/* Save */}
          <Button
            title="Save"
            onPress={handleSave}
            loading={loading}
            disabled={!isDirty}
            icon="checkmark"
            style={{ marginTop: spacing.lg }}
          />
        </Screen>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: spacing.xxl,
  },
  avatarSection: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  chipScroll: {
    gap: spacing.sm,
    marginBottom: spacing.lg,
  },
  skillRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  chipRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
});
