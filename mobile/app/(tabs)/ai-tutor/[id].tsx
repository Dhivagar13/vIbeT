import {
  View,
  FlatList,
  Text,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Screen, Button } from '../../../components/ui';
import { EmptyState } from '../../../components/EmptyState';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../../components/theme';
import { useAIChatMessages, useAISendMessage } from '../../../hooks/aiChat';
import { aiChatApi } from '../../../lib/api';
import type { AIChatMessage, AIChatSession } from '../../../lib/types';

export default function AITutorChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors, isDark } = useAppTheme();

  const { messages, loading, refresh } = useAIChatMessages(id ?? null);
  const { send, loading: sending } = useAISendMessage();

  const [session, setSession] = useState<AIChatSession | null>(null);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [sessionError, setSessionError] = useState(false);

  const [input, setInput] = useState('');
  const [pendingMessages, setPendingMessages] = useState<AIChatMessage[]>([]);

  const listRef = useRef<FlatList<AIChatMessage> | null>(null);

  // Load session details for the header
  useEffect(() => {
    if (!id) return;
    let active = true;
    (async () => {
      try {
        const s = await aiChatApi.getSession(id);
        if (active) setSession(s as AIChatSession | null);
} catch (e) {
        console.error(e);
        if (active) setSessionError(true);
      } finally {
        if (active) setSessionLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

// Send: optimistically append the user message, await the AI reply
  // (the edge function stores it in the DB), then re-fetch.
  const handleSend = useCallback(async () => {
    const content = input.trim();
    if (!content || sending || !id) return;
    setInput('');
    const userMsg: AIChatMessage = {
      id: `temp-${Date.now()}`, session_id: id, role: 'user', content, created_at: new Date().toISOString(),
    };
    setPendingMessages((prev) => [...prev, userMsg]);
    try {
      await send(id, content);
      // Assistant is already in DB when send() resolves; clear optimistic user message
      setPendingMessages([]);
      await refresh();
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to send message');
      // Keep optimistic user message; refresh on next pull-to-refresh
    }
  }, [id, input, sending, send, refresh]);

  const renderMessage = useCallback(
    ({ item }: { item: AIChatMessage }) => {
      const isUser = item.role === 'user';
      return (
        <View style={{ alignItems: isUser ? 'flex-end' : 'flex-start', marginBottom: spacing.md }}>
          <View
            style={{
              maxWidth: '80%',
              padding: spacing.md,
              borderRadius: radius.lg,
              borderTopLeftRadius: isUser ? radius.lg : radius.sm,
              borderTopRightRadius: isUser ? radius.sm : radius.lg,
              backgroundColor: isUser ? colors.primary : (isDark ? colors.glassDark : colors.glassLight),
              borderWidth: isUser ? 0 : 1,
              borderColor: isDark ? colors.glassBorderDark : colors.glassBorderLight,
            }}
          >
            {!isUser && item.model_used ? (
              <Text style={{ ...typography.caption, color: colors.textTertiary, marginBottom: spacing.xs }}>
                {formatModelName(item.model_used)}
              </Text>
            ) : null}
            <Text style={{ ...typography.body, color: isUser ? colors.textInverse : colors.text }}>
              {item.content}
            </Text>
            <Text
              style={{
                ...typography.small,
                color: isUser ? withAlpha(colors.textInverse, 0.75) : colors.textTertiary,
                marginTop: spacing.xs,
                textAlign: 'right',
              }}
            >
              {formatRelativeTime(item.created_at)}
            </Text>
          </View>
        </View>
      );
    },
    [colors, isDark],
  );

  // --- Loading skeleton ---
  if (loading && messages.length === 0) {
    return (
      <Screen>
        <View style={{ padding: spacing.lg }}>
          <SkeletonLoader height={24} width="55%" style={{ marginBottom: spacing.sm }} />
          <SkeletonLoader height={13} width="25%" style={{ marginBottom: spacing.xl }} />
          <SkeletonLoader height={70} width="80%" borderRadius={radius.lg} style={{ alignSelf: 'flex-start', marginBottom: spacing.md }} />
          <SkeletonLoader height={70} width="60%" borderRadius={radius.lg} style={{ alignSelf: 'flex-end', marginBottom: spacing.md }} />
          <SkeletonLoader height={70} width="75%" borderRadius={radius.lg} style={{ alignSelf: 'flex-start' }} />
        </View>
      </Screen>
    );
  }

  // --- Session not found ---
  if (!sessionLoading && !session && !sessionError) {
    return (
      <Screen>
        <EmptyState
          icon="alert-circle-outline"
          title="Session not found"
          message="This AI chat session may have been deleted or you may not have access."
        />
      </Screen>
    );
  }

  const allMessages = [...messages, ...pendingMessages];

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
    >
      <Screen style={{ padding: 0, flex: 1 }}>
        {/* Header: session title + model */}
        <View
          style={{
            paddingHorizontal: spacing.lg,
            paddingTop: spacing.lg,
            paddingBottom: spacing.md,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
            backgroundColor: isDark ? colors.glassDark : colors.glassLight,
          }}
        >
          <Text style={{ ...typography.subtitle, color: colors.text }} numberOfLines={1}>
            {session?.title || 'AI Tutor'}
          </Text>
          {session?.model_used ? (
            <Text style={{ ...typography.caption, color: colors.textTertiary, marginTop: spacing.xs }}>
              Model: {formatModelName(session.model_used)}
            </Text>
          ) : null}
        </View>

        <FlatList
          ref={listRef}
          data={allMessages}
          keyExtractor={(item) => item.id}
          renderItem={renderMessage}
          contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xl, flexGrow: 1 }}
          ListEmptyComponent={
            !loading ? (
              <EmptyState
                icon="chatbubble-ellipses-outline"
                title="No messages yet"
                message="Ask your AI tutor anything to get started."
              />
            ) : null
          }
          ListFooterComponent={
            sending ? (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  alignSelf: 'flex-start',
                  padding: spacing.md,
                  borderRadius: radius.lg,
                  borderTopLeftRadius: radius.sm,
                  borderWidth: 1,
                  borderColor: isDark ? colors.glassBorderDark : colors.glassBorderLight,
                  backgroundColor: isDark ? colors.glassDark : colors.glassLight,
                  maxWidth: '80%',
                }}
              >
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={{ ...typography.caption, color: colors.textTertiary, marginLeft: spacing.sm }}>
                  Thinking...
                </Text>
              </View>
            ) : null
          }
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        />

        {/* Input bar */}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-end',
            padding: spacing.sm,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: isDark ? colors.glassDark : colors.glassLight,
          }}
        >
          <TextInput
            style={{
              flex: 1,
              ...typography.body,
              color: colors.text,
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.sm,
              maxHeight: 100,
              borderWidth: 1,
              borderColor: isDark ? colors.glassBorderDark : colors.glassBorderLight,
            }}
            placeholder="Ask your AI tutor..."
            placeholderTextColor={colors.textTertiary}
            value={input}
            onChangeText={setInput}
            multiline
          />
          <Button
            title="Send"
            size="sm"
            icon="send"
            neumorphic
            loading={sending}
            disabled={!input.trim()}
            onPress={handleSend}
            style={{ marginLeft: spacing.sm, alignSelf: 'flex-end' }}
          />
        </View>
      </Screen>
    </KeyboardAvoidingView>
  );
}

// --- Helpers ---

function formatModelName(model: string): string {
  const parts = model.split('/');
  return parts[parts.length - 1] || model;
}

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
