import { useState, useCallback } from 'react';
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
  Modal,
  Pressable,
} from 'react-native';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import { Screen, Card, Button, Input } from '../../components/ui';
import { Avatar } from '../../components/Avatar';
import { Badge } from '../../components/Badge';
import { EmptyState } from '../../components/EmptyState';
import { SkeletonLoader } from '../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, shadows } from '../../components/theme';
import { useAttendanceSessions, useSubmitAttendance, useAttendanceStats } from '../../hooks/attendance';
import { useMentoringRequests, useRequestMentoring, useUpdateMentoringStatus } from '../../hooks/mentoring';
import { usePlacementDrives, useApplyToDrive } from '../../hooks/placement';
import { useAuthStore } from '../../stores/authStore';
import { mentoringApi, uploadApi } from '../../lib/api';
import { Ionicons } from '@expo/vector-icons';
import type { AttendanceSession, MentoringRequest, PlacementDrive } from '../../lib/types';

// ---- Types ----
type CampusTab = 'attendance' | 'mentoring' | 'placement';

interface Chip {
  key: CampusTab;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}

const CHIPS: Chip[] = [
  { key: 'attendance', label: 'Attendance', icon: 'finger-print-outline' },
  { key: 'mentoring', label: 'Mentoring', icon: 'people-outline' },
  { key: 'placement', label: 'Placement', icon: 'briefcase-outline' },
];

const STATUS_COLORS: Record<string, string> = {
  pending: '#F59E0B',
  accepted: '#10B981',
  rejected: '#EF4444',
  completed: '#0EA5E9',
};

// ---- Mentor type (for create modal) ----
interface Mentor {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  domain?: string | null;
}

// ---- Main Screen ----
export default function CampusScreen() {
  const { colors, isDark } = useAppTheme();
  const [activeTab, setActiveTab] = useState<CampusTab>('attendance');

  return (
    <Screen>
      {/* Header */}
      <Text style={[typography.subtitle, { color: colors.text, marginBottom: spacing.md }]}>
        Campus
      </Text>

      {/* Chip Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: spacing.sm, marginBottom: spacing.lg }}
      >
        {CHIPS.map((chip) => {
          const isActive = activeTab === chip.key;
          return (
            <TouchableOpacity
              key={chip.key}
              onPress={() => setActiveTab(chip.key)}
              activeOpacity={0.7}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.xs,
                minHeight: 40,
                paddingVertical: spacing.xs,
                paddingHorizontal: spacing.md,
                borderRadius: radius.full,
                backgroundColor: isActive ? colors.primary : (isDark ? colors.glassDark : colors.glassLight),
                borderWidth: 1,
                borderColor: isActive ? colors.primary : colors.border,
                ...(isActive ? {} : shadows.sm),
              }}
            >
              <Ionicons
                name={chip.icon}
                size={16}
                color={isActive ? colors.textInverse : colors.textSecondary}
              />
              <Text
                style={{
                  ...typography.captionMedium,
                  color: isActive ? colors.textInverse : colors.text,
                }}
              >
                {chip.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Content Area */}
      {activeTab === 'attendance' && <AttendanceSection />}
      {activeTab === 'mentoring' && <MentoringSection />}
      {activeTab === 'placement' && <PlacementSection />}
    </Screen>
  );
}

// ============================================================
// Attendance Section
// ============================================================
function AttendanceSection() {
  const { colors, isDark } = useAppTheme();
  const { sessions, loading, refresh } = useAttendanceSessions();
  const { submit } = useSubmitAttendance();
  const { stats, loading: statsLoading } = useAttendanceStats(null);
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
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setSubmittingId(null);
    }
  };

  const renderSession = ({ item }: { item: AttendanceSession }) => (
    <Card style={{ padding: spacing.md, marginBottom: spacing.sm }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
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
      {/* Stats Summary */}
      {!statsLoading && stats && (
        <Card
          style={{
            padding: spacing.md,
            marginBottom: spacing.md,
            flexDirection: 'row',
            justifyContent: 'space-around',
          }}
        >
          <View style={{ alignItems: 'center' }}>
            <Text style={{ ...typography.heading, color: colors.primary }}>{stats.percentage}%</Text>
            <Text style={{ ...typography.caption, color: colors.textSecondary }}>Attendance</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ ...typography.heading, color: colors.text }}>{stats.present_count}</Text>
            <Text style={{ ...typography.caption, color: colors.textSecondary }}>Present</Text>
          </View>
          <View style={{ alignItems: 'center' }}>
            <Text style={{ ...typography.heading, color: colors.error }}>{stats.absent_count}</Text>
            <Text style={{ ...typography.caption, color: colors.textSecondary }}>Absent</Text>
          </View>
        </Card>
      )}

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

// ============================================================
// Mentoring Section
// ============================================================
function MentoringSection() {
  const { colors, isDark } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const isStudent = profile?.role === 'student';
  const { requests, loading, refresh } = useMentoringRequests(isStudent);
  const { request, loading: requesting } = useRequestMentoring();
  const { updateStatus, loading: updatingStatus } = useUpdateMentoringStatus();

  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Create modal state
  const [showCreate, setShowCreate] = useState(false);
  const [mentors, setMentors] = useState<Mentor[]>([]);
  const [loadingMentors, setLoadingMentors] = useState(false);
  const [selectedMentor, setSelectedMentor] = useState<Mentor | null>(null);
  const [showMentorPicker, setShowMentorPicker] = useState(false);
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [durationMins, setDurationMins] = useState('30');

  const loadMentors = async () => {
    try {
      setLoadingMentors(true);
      const data = await mentoringApi.listMentors();
      setMentors(data as Mentor[]);
    } catch {
      Alert.alert('Error', 'Failed to load mentors');
    } finally {
      setLoadingMentors(false);
    }
  };

  const openCreateModal = () => {
    setShowCreate(true);
    if (mentors.length === 0) loadMentors();
  };

  const resetForm = () => {
    setTopic('');
    setDescription('');
    setPreferredDate('');
    setDurationMins('30');
    setSelectedMentor(null);
  };

  const handleCreate = async () => {
    if (!selectedMentor) {
      Alert.alert('Required', 'Please select a mentor');
      return;
    }
    if (!topic.trim()) {
      Alert.alert('Required', 'Please enter a topic');
      return;
    }
    try {
      await request({
        mentor_id: selectedMentor.id,
        topic: topic.trim(),
        description: description.trim() || undefined,
        preferred_date: preferredDate.trim() || undefined,
        duration_mins: parseInt(durationMins, 10) || 30,
      });
      setShowCreate(false);
      resetForm();
      refresh();
    } catch (e: any) {
      Alert.alert('Error', e.message || 'Failed to create request');
    }
  };

  const handleAccept = (item: MentoringRequest) => {
    Alert.alert(
      'Accept Request',
      `Accept the mentoring request from ${item.student?.full_name || 'student'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: async () => {
            try {
              setUpdatingId(item.id);
              await updateStatus(item.id, 'accepted');
              refresh();
            } catch (e: any) {
              Alert.alert('Error', e.message || 'Failed to accept request');
            } finally {
              setUpdatingId(null);
            }
          },
        },
      ],
    );
  };

  const handleReject = (item: MentoringRequest) => {
    Alert.alert(
      'Reject Request',
      `Reject the mentoring request from ${item.student?.full_name || 'student'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              setUpdatingId(item.id);
              await updateStatus(item.id, 'rejected');
              refresh();
            } catch (e: any) {
              Alert.alert('Error', e.message || 'Failed to reject request');
            } finally {
              setUpdatingId(null);
            }
          },
        },
      ],
    );
  };

  const renderRequest = ({ item }: { item: MentoringRequest }) => (
    <Card style={{ padding: spacing.md, marginBottom: spacing.sm }}>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: spacing.xs,
        }}
      >
        <Text
          style={{ ...typography.body, fontWeight: '600', color: colors.text, flex: 1 }}
          numberOfLines={1}
        >
          {item.topic}
        </Text>
        <Badge label={item.status} color={STATUS_COLORS[item.status] || colors.textTertiary} />
      </View>
      {item.description && (
        <Text
          style={{ ...typography.caption, color: colors.textSecondary, marginBottom: spacing.xs }}
          numberOfLines={2}
        >
          {item.description}
        </Text>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.xs }}>
        <Avatar
          size={20}
          name={
            isStudent
              ? item.mentor?.full_name ?? undefined
              : item.student?.full_name ?? undefined
          }
        />
        <Text style={{ ...typography.caption, color: colors.textSecondary, marginLeft: 4 }}>
          {isStudent ? item.mentor?.full_name : item.student?.full_name}
        </Text>
        <View style={{ flex: 1 }} />
        <Ionicons name="time-outline" size={14} color={colors.textSecondary} />
        <Text style={{ ...typography.caption, color: colors.textSecondary, marginLeft: 4 }}>
          {item.duration_mins} min
        </Text>
      </View>
      {item.preferred_date && (
        <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
          <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
          <Text style={{ ...typography.caption, color: colors.textSecondary, marginLeft: 4 }}>
            {item.preferred_date}
          </Text>
        </View>
      )}
      {!isStudent && item.status === 'pending' && (
        <View style={{ flexDirection: 'row', marginTop: spacing.sm, gap: spacing.sm }}>
          <Button
            title="Accept"
            onPress={() => handleAccept(item)}
            size="sm"
            loading={updatingStatus && updatingId === item.id}
            style={{ flex: 1 }}
          />
          <Button
            title="Reject"
            onPress={() => handleReject(item)}
            size="sm"
            variant="danger"
            loading={updatingStatus && updatingId === item.id}
            style={{ flex: 1 }}
          />
        </View>
      )}
    </Card>
  );

  const renderSkeletons = () => (
    <View style={{ gap: spacing.sm }}>
      {[1, 2, 3, 4].map((i) => (
        <View
          key={i}
          style={{
            padding: spacing.md,
            backgroundColor: isDark ? colors.glassDark : colors.glassLight,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: spacing.sm }}>
            <SkeletonLoader width="60%" height={16} />
            <SkeletonLoader width={60} height={20} borderRadius={radius.sm} />
          </View>
          <SkeletonLoader width="100%" height={12} />
          <SkeletonLoader width="40%" height={12} style={{ marginTop: spacing.xs }} />
        </View>
      ))}
    </View>
  );

  return (
    <View>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: spacing.md,
        }}
      >
        <Text style={{ ...typography.bodyMedium, color: colors.text }}>Mentoring Requests</Text>
        {isStudent && (
          <Button title="New Request" onPress={openCreateModal} size="sm" icon="add" />
        )}
      </View>

      {loading ? (
        renderSkeletons()
      ) : requests.length === 0 ? (
        <EmptyState
          icon="people-outline"
          title="No mentoring requests"
          message={isStudent ? 'Request a mentor to get started' : 'No mentoring requests yet'}
          actionLabel={isStudent ? 'Create Request' : undefined}
          onAction={isStudent ? openCreateModal : undefined}
        />
      ) : (
        <FlatList
          data={requests}
          keyExtractor={(item) => item.id}
          renderItem={renderRequest}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
          scrollEnabled={false}
        />
      )}

      {/* Create Request Modal */}
      <Modal visible={showCreate} animationType="slide" transparent>
        <View style={{ flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' }}>
          <View
            style={{
              backgroundColor: colors.background,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              padding: spacing.lg,
              maxHeight: '85%',
            }}
          >
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: spacing.lg,
              }}
            >
              <Text style={{ ...typography.subtitle, color: colors.text }}>
                New Mentoring Request
              </Text>
              <Pressable
                onPress={() => {
                  setShowCreate(false);
                  resetForm();
                }}
              >
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>
            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Mentor Picker */}
              <Text style={{ ...typography.bodyMedium, color: colors.text, marginBottom: spacing.xs }}>
                Mentor *
              </Text>
              <TouchableOpacity
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  padding: spacing.md,
                  backgroundColor: isDark ? colors.glassDark : colors.glassLight,
                  marginBottom: spacing.lg,
                }}
                onPress={() => setShowMentorPicker(!showMentorPicker)}
              >
                <Text
                  style={{
                    ...typography.body,
                    color: selectedMentor ? colors.text : colors.textTertiary,
                  }}
                >
                  {selectedMentor
                    ? selectedMentor.full_name || selectedMentor.username
                    : 'Select a mentor'}
                </Text>
                <Ionicons
                  name={showMentorPicker ? 'chevron-up' : 'chevron-down'}
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
              {showMentorPicker && (
                <View
                  style={{
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: radius.md,
                    backgroundColor: isDark ? colors.glassDark : colors.glassLight,
                    marginBottom: spacing.lg,
                    maxHeight: 200,
                  }}
                >
                  {loadingMentors ? (
                    <View style={{ padding: spacing.md }}>
                      <SkeletonLoader width="100%" height={16} />
                      <SkeletonLoader width="80%" height={16} style={{ marginTop: spacing.sm }} />
                    </View>
                  ) : mentors.length === 0 ? (
                    <Text
                      style={{
                        ...typography.caption,
                        color: colors.textSecondary,
                        padding: spacing.md,
                        textAlign: 'center',
                      }}
                    >
                      No mentors available
                    </Text>
                  ) : (
                    <ScrollView nestedScrollEnabled>
                      {mentors.map((mentor) => (
                        <TouchableOpacity
                          key={mentor.id}
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            padding: spacing.md,
                            borderBottomWidth: 1,
                            borderBottomColor: colors.borderLight,
                            backgroundColor:
                              selectedMentor?.id === mentor.id
                                ? colors.primaryLight + '20'
                                : 'transparent',
                          }}
                          onPress={() => {
                            setSelectedMentor(mentor);
                            setShowMentorPicker(false);
                          }}
                        >
                          <Avatar uri={mentor.avatar_url} name={mentor.full_name} size={32} />
                          <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                            <Text style={{ ...typography.body, color: colors.text }}>
                              {mentor.full_name || mentor.username}
                            </Text>
                            {mentor.domain && (
                              <Text style={{ ...typography.caption, color: colors.textSecondary }}>
                                {mentor.domain}
                              </Text>
                            )}
                          </View>
                          {selectedMentor?.id === mentor.id && (
                            <Ionicons name="checkmark-circle" size={20} color={colors.primary} />
                          )}
                        </TouchableOpacity>
                      ))}
                    </ScrollView>
                  )}
                </View>
              )}

              {/* Topic */}
              <Input
                label="Topic *"
                placeholder="e.g. Data Structures, Career Guidance"
                value={topic}
                onChangeText={setTopic}
                leftIcon="chatbubble-outline"
              />

              {/* Description */}
              <Input
                label="Description"
                placeholder="What do you need help with?"
                value={description}
                onChangeText={setDescription}
                multiline
                numberOfLines={3}
                leftIcon="document-text-outline"
              />

              {/* Preferred Date */}
              <Input
                label="Preferred Date"
                placeholder="e.g. Tomorrow, Friday 3pm"
                value={preferredDate}
                onChangeText={setPreferredDate}
                leftIcon="calendar-outline"
              />

              {/* Duration */}
              <Input
                label="Duration (minutes)"
                placeholder="30"
                value={durationMins}
                onChangeText={setDurationMins}
                keyboardType="numeric"
                leftIcon="time-outline"
              />

              <View
                style={{
                  flexDirection: 'row',
                  gap: spacing.sm,
                  marginTop: spacing.md,
                  marginBottom: spacing.xl,
                }}
              >
                <Button
                  title="Cancel"
                  variant="secondary"
                  onPress={() => {
                    setShowCreate(false);
                    resetForm();
                  }}
                  style={{ flex: 1 }}
                />
                <Button
                  title="Submit Request"
                  onPress={handleCreate}
                  disabled={requesting || !selectedMentor || !topic.trim()}
                  loading={requesting}
                  style={{ flex: 1 }}
                />
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ============================================================
// Placement Section
// ============================================================
function PlacementSection() {
  const { colors, isDark } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const isPlacementCoord = profile?.role === 'placement_coordinator';
  const { drives, loading, refresh } = usePlacementDrives();
  const { apply } = useApplyToDrive();
  const [applyingId, setApplyingId] = useState<string | null>(null);

  const handleApply = async (driveId: string) => {
    Alert.alert('Apply', 'Are you sure you want to apply?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Apply',
        onPress: async () => {
          setApplyingId(driveId);
          try {
            await apply(driveId);
            Alert.alert('Success', 'Application submitted!');
            refresh();
          } catch (e: any) {
            Alert.alert('Error', e.message);
          } finally {
            setApplyingId(null);
          }
        },
      },
    ]);
  };

  const renderDrive = ({ item }: { item: PlacementDrive }) => (
    <Card style={{ padding: spacing.md, marginBottom: spacing.sm }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm }}>
        {item.companies?.logo_url ? (
          <Avatar uri={item.companies.logo_url} size={40} />
        ) : (
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: colors.primaryLight,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ ...typography.body, color: colors.primary, fontWeight: '700' }}>
              {item.companies?.name?.[0]}
            </Text>
          </View>
        )}
        <View style={{ marginLeft: spacing.sm, flex: 1 }}>
          <Text style={{ ...typography.body, fontWeight: '600', color: colors.text }}>
            {item.companies?.name}
          </Text>
          <Text style={{ ...typography.caption, color: colors.textSecondary }}>
            {item.companies?.ctc_min && item.companies?.ctc_max
              ? `${(item.companies.ctc_min / 100000).toFixed(1)} - ${(item.companies.ctc_max / 100000).toFixed(1)} LPA`
              : 'CTC TBD'}
          </Text>
        </View>
        <Badge
          label={item.status}
          color={
            item.status === 'scheduled'
              ? colors.info
              : item.status === 'completed'
                ? colors.success
                : colors.textTertiary
          }
        />
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View>
          <Text style={{ ...typography.caption, color: colors.textSecondary }}>
            Drive: {item.drive_date}
          </Text>
          {item.venue && (
            <Text style={{ ...typography.caption, color: colors.textSecondary }}>
              Venue: {item.venue}
            </Text>
          )}
        </View>
        {!isPlacementCoord && item.status === 'scheduled' && (
          <Button
            title="Apply"
            onPress={() => handleApply(item.id)}
            disabled={applyingId === item.id}
            loading={applyingId === item.id}
            size="sm"
          />
        )}
      </View>
    </Card>
  );

  return (
    <View>
      <Text style={{ ...typography.bodyMedium, color: colors.text, marginBottom: spacing.md }}>
        Placement Drives
      </Text>
      {loading ? (
        <View style={{ gap: spacing.sm }}>
          {[1, 2, 3, 4, 5].map((i) => (
            <SkeletonLoader key={i} width="100%" height={80} borderRadius={radius.lg} />
          ))}
        </View>
      ) : drives.length === 0 ? (
        <EmptyState
          icon="briefcase-outline"
          title="No placement drives"
          message="Check back later for upcoming drives"
        />
      ) : (
        <FlatList
          data={drives}
          keyExtractor={(item) => item.id}
          renderItem={renderDrive}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
          scrollEnabled={false}
        />
      )}
    </View>
  );
}
