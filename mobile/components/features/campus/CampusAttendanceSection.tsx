import { useState } from 'react';
import { View, Text, Alert, FlatList, RefreshControl } from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Card, Button } from '../../ui';
import { Badge } from '../../Badge';
import { EmptyState } from '../../EmptyState';
import { SkeletonLoader } from '../../SkeletonLoader';
import { useAppTheme, typography, spacing, radius } from '../../theme';
import { useAttendanceSessions, useSubmitAttendance } from '../../../hooks/attendance';
import { uploadApi } from '../../../lib/api';
import type { AttendanceSession } from '../../../lib/types';
import { styles } from './styles';

export function CampusAttendanceSection() {
  const { colors } = useAppTheme();
  const { sessions, loading, refresh } = useAttendanceSessions();
  const { submit } = useSubmitAttendance();
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const handleSubmit = async (session: AttendanceSession) => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission needed', 'Location permission is required for attendance');
        return;
      }
      const loc = await Location.getCurrentPositionAsync({});

      const photo = await ImagePicker.launchCameraAsync({
        mediaTypes: ['images'],
        quality: 0.5,
        base64: false,
      });
      if (photo.canceled) return;

      setSubmittingId(session.id);

      const photoUri = photo.assets[0].uri;
      const fileName = `selfie_${Date.now()}.jpg`;
      const response = await fetch(photoUri);
      const blob = await response.blob();
      const publicUrl = await uploadApi.uploadFile('selfies', fileName, blob);

      await submit({
        session_id: session.id,
        latitude: loc.coords.latitude,
        longitude: loc.coords.longitude,
        selfie_url: publicUrl || photoUri,
      });

      Alert.alert('Success', 'Attendance submitted successfully!');
      refresh();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to submit attendance');
    } finally {
      setSubmittingId(null);
    }
  };

  const renderSession = ({ item }: { item: AttendanceSession }) => (
    <Card style={styles.card}>
      <View style={styles.rowBetween}>
        <View style={{ flex: 1 }}>
          <Text style={{ ...typography.body, fontWeight: '600', color: colors.text }}>
            {item.subjects?.name}
          </Text>
          <Text style={{ ...typography.caption, color: colors.textSecondary }}>
            {item.session_date} | {item.start_time} - {item.end_time}
          </Text>
          {item.lab_number && <Badge label={`Lab ${item.lab_number}`} color={colors.info} />}
        </View>
        <Button
          title="Mark"
          onPress={() => handleSubmit(item)}
          disabled={submittingId === item.id || !item.is_active}
          loading={submittingId === item.id}
          size="sm"
        />
      </View>
    </Card>
  );

  return (
    <View>
      {/* Active Sessions */}
      <Text style={{ ...typography.bodyMedium, color: colors.text, marginBottom: spacing.sm }}>
        Active Sessions
      </Text>
      {loading ? (
        <View style={{ gap: spacing.sm }}>
          {[1, 2, 3, 4].map((i) => (
            <SkeletonLoader key={i} width="100%" height={72} borderRadius={radius.lg} />
          ))}
        </View>
      ) : sessions.filter((s) => s.is_active).length === 0 ? (
        <EmptyState
          icon="finger-print-outline"
          title="No active sessions"
          message="No attendance sessions right now"
        />
      ) : (
        <FlatList
          data={sessions.filter((s) => s.is_active)}
          keyExtractor={(item) => item.id}
          renderItem={renderSession}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
          scrollEnabled={false}
        />
      )}
    </View>
  );
}