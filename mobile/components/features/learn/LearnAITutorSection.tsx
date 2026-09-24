import { View, FlatList, Text, Pressable, RefreshControl, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import type { Href } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Card, Button } from '../../ui';
import { GlassCard } from '../../GlassCard';
import { EmptyState } from '../../EmptyState';
import { CardSkeleton } from '../../SkeletonLoader';
import { useAppTheme, typography, spacing } from '../../theme';
import { useAIChatSessions, useCreateAIChat } from '../../../hooks/aiChat';
import type { AIChatSession } from '../../../lib/types';
import { styles } from './styles';

export function LearnAITutorSection() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const { sessions, loading, refresh } = useAIChatSessions();
  const { create } = useCreateAIChat();

  const handleNewChat = async () => {
    try {
      const session = await create({ model: 'openai/gpt-4o-mini' });
      if (session?.id) {
        router.push(`/ai-tutor/${session.id}` as Href);
      } else {
        refresh();
      }
    } catch (e) {
      Alert.alert('Error', e instanceof Error ? e.message : 'Failed to create chat');
    }
  };

  const renderSession = ({ item }: { item: AIChatSession }) => (
    <Pressable onPress={() => router.push(`/ai-tutor/${item.id}` as Href)}>
      <GlassCard style={[styles.chatSessionCard, { borderColor: colors.border }]}>
        <View style={[styles.chatSessionIcon, { backgroundColor: colors.primaryTint }]}>
          <Ionicons name="chatbubble-ellipses-outline" size={20} color={colors.primary} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[typography.body, { fontWeight: '600', color: colors.text }]} numberOfLines={1}>
            {item.title || 'New Chat'}
          </Text>
          <Text style={[typography.caption, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.model_used}
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
      </GlassCard>
    </Pressable>
  );

  return (
    <View style={{ flex: 1 }}>
      <View style={styles.sectionTopBar}>
        <View style={{ flex: 1 }} />
        <Button title="New Chat" onPress={handleNewChat} size="sm" icon="add" neumorphic />
      </View>

      {loading ? (
        <View style={{ gap: spacing.sm }}>
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} style={{ padding: spacing.md }}>
              <CardSkeleton />
            </Card>
          ))}
        </View>
      ) : sessions.length === 0 ? (
        <EmptyState
          icon="sparkles-outline"
          title="No chats yet"
          message="Start a conversation with your AI tutor"
          actionLabel="New Chat"
          onAction={handleNewChat}
        />
      ) : (
        <FlatList
          data={sessions}
          keyExtractor={(item) => item.id}
          renderItem={renderSession}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
          contentContainerStyle={{ paddingBottom: 110 }}
        />
      )}
    </View>
  );
}