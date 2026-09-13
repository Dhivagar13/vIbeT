import { useState } from 'react';
import { View, Text, Alert, Modal, Pressable, ScrollView, TouchableOpacity, FlatList, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Button, Input } from '../../ui';
import { Avatar } from '../../Avatar';
import { Badge } from '../../Badge';
import { EmptyState } from '../../EmptyState';
import { SkeletonLoader } from '../../SkeletonLoader';
import { useAppTheme, typography, spacing, radius, type ThemeColors } from '../../theme';
import { useMentoringRequests, useRequestMentoring, useUpdateMentoringStatus } from '../../../hooks/mentoring';
import { mentoringApi } from '../../../lib/api';
import { useAuthStore } from '../../../stores/authStore';
import type { MentoringRequest } from '../../../lib/types';
import { styles } from './styles';

const STATUS_COLORS = (colors: ThemeColors) =>
  ({
    pending: colors.warning,
    accepted: colors.success,
    rejected: colors.error,
    completed: colors.info,
    cancelled: colors.textTertiary,
  } as Record<MentoringRequest['status'], string>);

// ---- Mentor type (for create modal) ----
interface Mentor {
  id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  domain?: string | null;
}

export function CampusMentoringSection() {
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
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to create request');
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
            } catch (e) {
              Alert.alert('Error', e instanceof Error ? e.message : 'Failed to accept request');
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
            } catch (e) {
              Alert.alert('Error', e instanceof Error ? e.message : 'Failed to reject request');
            } finally {
              setUpdatingId(null);
            }
          },
        },
      ],
    );
  };

  const renderRequest = ({ item }: { item: MentoringRequest }) => (
    <Card style={styles.card}>
      <View style={[styles.rowBetween, { marginBottom: spacing.xs }]}>
        <Text
          style={{ ...typography.body, fontWeight: '600', color: colors.text, flex: 1 }}
          numberOfLines={1}
        >
          {item.topic}
        </Text>
        <Badge label={item.status} color={STATUS_COLORS(colors)[item.status] || colors.textTertiary} />
      </View>
      {item.description && (
        <Text
          style={{ ...typography.caption, color: colors.textSecondary, marginBottom: spacing.xs }}
          numberOfLines={2}
        >
          {item.description}
        </Text>
      )}
      <View style={styles.rowTopXs}>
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
        <View style={styles.rowTop4}>
          <Ionicons name="calendar-outline" size={14} color={colors.textSecondary} />
          <Text style={{ ...typography.caption, color: colors.textSecondary, marginLeft: 4 }}>
            {item.preferred_date}
          </Text>
        </View>
      )}
      {!isStudent && item.status === 'pending' && (
        <View style={styles.actionsRow}>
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
          style={[
            styles.skeletonCard,
            {
              backgroundColor: isDark ? colors.glassDark : colors.glassLight,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={styles.skeletonHeader}>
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
      <View style={styles.sectionHeader}>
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
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.modalSheet, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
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
                style={[
                  styles.mentorPicker,
                  {
                    borderColor: colors.border,
                    backgroundColor: isDark ? colors.glassDark : colors.glassLight,
                  },
                ]}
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
                  style={[
                    styles.mentorList,
                    {
                      borderColor: colors.border,
                      backgroundColor: isDark ? colors.glassDark : colors.glassLight,
                    },
                  ]}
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
                          style={[
                            styles.mentorRow,
                            {
                              borderBottomColor: colors.borderLight,
                              backgroundColor:
                                selectedMentor?.id === mentor.id
                                  ? colors.primaryTint
                                  : 'transparent',
                            },
                          ]}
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

              <View style={styles.buttonsRow}>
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