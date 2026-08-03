import { useState, useMemo } from 'react';
import { Alert, ScrollView, Text, TextInput, View, TouchableOpacity, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useAuthStore } from '../../stores/authStore';
import { profilesApi, uploadApi } from '../../lib/api';
import { Screen, Input, Button } from '../../components/ui';
import { colors } from '../../components/theme';

const DEPARTMENTS = ['CSE', 'ECE', 'EEE', 'MECH', 'CIVIL', 'IT'];

export default function EditProfileScreen() {
  const { profile, refreshProfile } = useAuthStore();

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
    <ScrollView>
      <Screen>
        <Button
          title="Change Avatar"
          variant="secondary"
          onPress={handleAvatar}
          style={styles.mb16}
        />
        <Input
          label="Full Name"
          value={fullName}
          onChangeText={setFullName}
          placeholder="Your name"
        />
        <Input
          label="Username"
          value={username}
          onChangeText={setUsername}
          placeholder="Username"
        />
        <Input
          label="Bio"
          value={bio}
          onChangeText={setBio}
          placeholder="About you"
          multiline
          numberOfLines={3}
        />

        <Text style={styles.label}>Department</Text>
        <View style={styles.pickerRow}>
          {DEPARTMENTS.map((d) => (
            <TouchableOpacity
              key={d}
              style={[styles.pickerItem, departmentId === d && styles.pickerActive]}
              onPress={() => setDepartmentId(departmentId === d ? '' : d)}
            >
              <Text style={[styles.pickerText, departmentId === d && styles.pickerTextActive]}>
                {d}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Skills</Text>
        <View style={styles.skillRow}>
          <TextInput
            style={styles.skillInput}
            value={skillInput}
            onChangeText={setSkillInput}
            placeholder="Add a skill"
            placeholderTextColor={colors.textSecondary}
          />
          <TouchableOpacity style={styles.addBtn} onPress={addSkill}>
            <Text style={styles.addBtnText}>Add</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.chipRow}>
          {skills.map((s) => (
            <TouchableOpacity key={s} style={styles.chip} onPress={() => removeSkill(s)}>
              <Text style={styles.chipText}>{s} {'\u2715'}</Text>
            </TouchableOpacity>
          ))}
        </View>

        <Button
          title="Save"
          onPress={handleSave}
          loading={loading}
          disabled={!isDirty}
          style={styles.mt16}
        />
      </Screen>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  mb16: { marginBottom: 16 },
  mt16: { marginTop: 16 },
  label: { fontSize: 14, fontWeight: '500', color: colors.text, marginBottom: 6 },
  pickerRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  pickerItem: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  pickerActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  pickerText: { fontSize: 13, color: colors.text },
  pickerTextActive: { color: '#FFFFFF', fontWeight: '600' },
  skillRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  skillInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.text,
    backgroundColor: colors.surface,
  },
  addBtn: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    borderRadius: 10,
    justifyContent: 'center',
  },
  addBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: {
    backgroundColor: '#EEF2FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  chipText: { fontSize: 13, color: colors.primary, fontWeight: '500' },
});
