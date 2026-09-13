import {
  View,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  RefreshControl,
} from 'react-native';
import { useState, useCallback } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '../../../components/ui';
import { Avatar } from '../../../components/Avatar';
import { Badge } from '../../../components/Badge';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../../components/theme';
import { useDiscussionThread, useReplyToThread } from '../../../hooks/discussion';
import { useAuthStore } from '../../../stores/authStore';
import { discussionApi } from '../../../lib/api';
import type { DiscussionReply } from '../../../lib/types';

export default function ThreadDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const isStaff = profile?.role === 'faculty' || profile?.role === 'admin';

  const { thread, replies, loading, refresh } = useDiscussionThread(id ?? null);
  const { reply: sendReply, loading: sending } = useReplyToThread();

  const [replyText, setReplyText] = useState('');
  const [likedReplies, setLikedReplies] = useState<Set<string>>(new Set());

  // --- Staff actions ---
  const [togglingPin, setTogglingPin] = useState(false);
  const [togglingLock, setTogglingLock] = useState(false);

  const handleTogglePin = useCallback(async () => {
    if (!id || togglingPin) return;
    setTogglingPin(true);
    try {
      await discussionApi.pinThread(id, !thread?.is_pinned);
      refresh();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to toggle pin');
    } finally {
      setTogglingPin(false);
    }
  }, [id, thread?.is_pinned, togglingPin, refresh]);

  const handleToggleLock = useCallback(async () => {
    if (!id || togglingLock) return;
    setTogglingLock(true);
    try {
      await discussionApi.lockThread(id, !thread?.is_locked);
      refresh();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to toggle lock');
    } finally {
      setTogglingLock(false);
    }
  }, [id, thread?.is_locked, togglingLock, refresh]);

  // --- Reply ---
  const handleSendReply = useCallback(async () => {
    if (!id || !replyText.trim() || sending) return;
    const body = replyText.trim();
    setReplyText('');
    try {
      await sendReply(id, body);
      refresh();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to send reply');
      setReplyText(body);
    }
  }, [id, replyText, sending, sendReply, refresh]);

  // --- Like (local optimistic) ---
  const handleToggleLike = useCallback((replyId: string) => {
    setLikedReplies((prev) => {
      const next = new Set(prev);
      if (next.has(replyId)) {
        next.delete(replyId);
      } else {
        next.add(replyId);
      }
      return next;
    });
  }, []);

  // --- Render reply ---
  const renderReply = useCallback(({ item }: { item: DiscussionReply }) => {
    const isLiked = likedReplies.has(item.id);
    return (
      <View
        style={{
          backgroundColor: colors.surface,
          padding: spacing.md,
          borderRadius: radius.md,
          marginBottom: spacing.sm,
          borderWidth: 1,
          borderColor: colors.border,
        }}
      >
        {/* Reply header */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm }}>
          <Avatar uri={item.profiles?.avatar_url} name={item.profiles?.full_name} size={28} />
          <Text
            style={{
              ...typography.captionMedium,
              color: colors.text,
              marginLeft: spacing.sm,
              flex: 1,
            }}
            numberOfLines={1}
          >
            {item.profiles?.full_name || 'Anonymous'}
          </Text>
          {item.is_staff_answer && (
            <Badge label="Staff" color={colors.success} style={{ marginLeft: spacing.xs }} />
          )}
          <Text style={{ ...typography.caption, color: colors.textTertiary, marginLeft: spacing.sm }}>
            {formatRelativeTime(item.created_at)}
          </Text>
        </View>

        {/* Reply body */}
        <Text style={{ ...typography.body, color: colors.text }}>{item.body}</Text>

        {/* Like button */}
        <TouchableOpacity
          style={{ flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm, alignSelf: 'flex-start' }}
          onPress={() => handleToggleLike(item.id)}
          activeOpacity={0.6}
        >
          <Ionicons
            name={isLiked ? 'heart' : 'heart-outline'}
            size={18}
            color={isLiked ? colors.error : colors.textSecondary}
          />
          <Text
            style={{
              ...typography.caption,
              color: isLiked ? colors.error : colors.textSecondary,
              marginLeft: 4,
            }}
          >
            {isLiked ? 'Liked' : 'Like'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  }, [colors, likedReplies, handleToggleLike]);

  // --- Thread header ---
  const renderHeader = () => {
    if (!thread) return null;
    return (
      <View style={{ marginBottom: spacing.lg }}>
        {/* Badges row */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm, flexWrap: 'wrap' }}>
          {thread.is_pinned && <Ionicons name="pin" size={14} color={colors.primary} style={{ marginRight: 4 }} />}
          {thread.is_pinned && <Badge label="Pinned" color={colors.primary} style={{ marginRight: spacing.xs }} />}
          {thread.is_locked && <Badge label="Locked" color={colors.warning} style={{ marginRight: spacing.xs }} />}
          <Badge label={thread.category} />
          {thread.subjects?.name && (
            <Badge label={thread.subjects.name} color={colors.info} style={{ marginLeft: spacing.xs }} />
          )}
        </View>

        {/* Title */}
        <Text style={{ ...typography.heading, color: colors.text, marginBottom: spacing.sm }}>
          {thread.title}
        </Text>

        {/* Author */}
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: spacing.md }}>
          <Avatar uri={thread.profiles?.avatar_url} name={thread.profiles?.full_name} size={32} />
          <View style={{ marginLeft: spacing.sm }}>
            <Text style={{ ...typography.captionMedium, color: colors.text }}>
              {thread.profiles?.full_name || 'Anonymous'}
            </Text>
            <Text style={{ ...typography.caption, color: colors.textTertiary }}>
              {formatRelativeTime(thread.created_at)}
            </Text>
          </View>
        </View>

        {/* Body */}
        {thread.body ? (
          <Text style={{ ...typography.body, color: colors.text, marginBottom: spacing.lg }}>
            {thread.body}
          </Text>
        ) : null}

        {/* Staff actions */}
        {isStaff && (
          <View style={{ flexDirection: 'row', marginBottom: spacing.md, gap: spacing.sm }}>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: spacing.xs,
                paddingHorizontal: spacing.md,
                borderRadius: radius.sm,
                borderWidth: 1,
                borderColor: thread.is_pinned ? colors.primary : colors.border,
                backgroundColor: thread.is_pinned ? withAlpha(colors.primary, 0.15) : 'transparent',
                opacity: togglingPin ? 0.5 : 1,
              }}
              onPress={handleTogglePin}
              disabled={togglingPin}
              activeOpacity={0.6}
            >
              <Ionicons
                name={thread.is_pinned ? 'pin' : 'pin-outline'}
                size={16}
                color={thread.is_pinned ? colors.primary : colors.textSecondary}
              />
              <Text
                style={{
                  ...typography.captionMedium,
                  color: thread.is_pinned ? colors.primary : colors.textSecondary,
                  marginLeft: 4,
                }}
              >
                {thread.is_pinned ? 'Unpin' : 'Pin'}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: spacing.xs,
                paddingHorizontal: spacing.md,
                borderRadius: radius.sm,
                borderWidth: 1,
                borderColor: thread.is_locked ? colors.warning : colors.border,
                backgroundColor: thread.is_locked ? withAlpha(colors.warning, 0.15) : 'transparent',
                opacity: togglingLock ? 0.5 : 1,
              }}
              onPress={handleToggleLock}
              disabled={togglingLock}
              activeOpacity={0.6}
            >
              <Ionicons
                name={thread.is_locked ? 'lock-closed' : 'lock-open-outline'}
                size={16}
                color={thread.is_locked ? colors.warning : colors.textSecondary}
              />
              <Text
                style={{
                  ...typography.captionMedium,
                  color: thread.is_locked ? colors.warning : colors.textSecondary,
                  marginLeft: 4,
                }}
              >
                {thread.is_locked ? 'Unlock' : 'Lock'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Divider */}
        <View style={{ height: 1, backgroundColor: colors.border, marginBottom: spacing.md }} />

        {/* Replies count */}
        <Text style={{ ...typography.captionMedium, color: colors.textSecondary, marginBottom: spacing.sm }}>
          {replies.length} {replies.length === 1 ? 'Reply' : 'Replies'}
        </Text>
      </View>
    );
  };

  // --- Loading skeleton ---
  if (loading && !thread) {
    return (
      <Screen>
        <View style={{ padding: spacing.lg }}>
          <SkeletonLoader height={20} width="30%" style={{ marginBottom: spacing.sm }} />
          <SkeletonLoader height={28} width="80%" style={{ marginBottom: spacing.md }} />
          <SkeletonLoader height={16} width="50%" style={{ marginBottom: spacing.lg }} />
          <SkeletonLoader height={120} style={{ marginBottom: spacing.md }} />
          <SkeletonLoader height={12} width="25%" style={{ marginBottom: spacing.md }} />
          <SkeletonLoader height={80} style={{ marginBottom: spacing.sm }} />
          <SkeletonLoader height={80} style={{ marginBottom: spacing.sm }} />
          <SkeletonLoader height={80} />
        </View>
      </Screen>
    );
  }

  // --- Error / not found ---
  if (!loading && !thread) {
    return (
      <Screen>
        <EmptyState
          icon="alert-circle-outline"
          title="Thread not found"
          message="This discussion may have been deleted or you may not have access."
        />
      </Screen>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <Screen style={{ padding: 0, flex: 1 }}>
        <FlatList
          data={replies}
          keyExtractor={(item) => item.id}
          renderItem={renderReply}
          ListHeaderComponent={
            <View style={{ padding: spacing.lg }}>{renderHeader()}</View>
          }
          contentContainerStyle={{ paddingBottom: spacing.sm }}
          ListEmptyComponent={
            !loading ? (
              <View style={{ padding: spacing.lg }}>
                <EmptyState
                  icon="chatbubble-outline"
                  title="No replies yet"
                  message={thread?.is_locked ? 'This thread is locked.' : 'Be the first to reply!'}
                />
              </View>
            ) : null
          }
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
        />

        {/* Reply input */}
        {!thread?.is_locked && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'flex-end',
              padding: spacing.sm,
              borderTopWidth: 1,
              borderTopColor: colors.border,
              backgroundColor: colors.surface,
            }}
          >
            <TextInput
              style={{
                flex: 1,
                ...typography.body,
                color: colors.text,
                backgroundColor: colors.background,
                borderRadius: radius.lg,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm,
                maxHeight: 100,
                borderWidth: 1,
                borderColor: colors.border,
              }}
              placeholder="Write a reply..."
              placeholderTextColor={colors.textTertiary}
              value={replyText}
              onChangeText={setReplyText}
              multiline
            />
            <TouchableOpacity
              style={{
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: replyText.trim() ? colors.primary : colors.border,
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: spacing.sm,
              }}
              onPress={handleSendReply}
              disabled={!replyText.trim() || sending}
              activeOpacity={0.6}
            >
              {sending ? (
                <Ionicons name="hourglass" size={18} color={colors.textSecondary} />
              ) : (
                <Ionicons
                  name="send"
                  size={18}
                  color={replyText.trim() ? colors.textInverse : colors.textSecondary}
                />
              )}
            </TouchableOpacity>
          </View>
        )}

        {thread?.is_locked && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              padding: spacing.md,
              borderTopWidth: 1,
              borderTopColor: colors.border,
              backgroundColor: colors.surface,
            }}
          >
            <Ionicons name="lock-closed" size={16} color={colors.textTertiary} />
            <Text style={{ ...typography.caption, color: colors.textTertiary, marginLeft: spacing.sm }}>
              This thread is locked
            </Text>
          </View>
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

// --- Helpers ---

function formatRelativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(dateStr).toLocaleDateString();
}
