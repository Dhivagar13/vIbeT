import { useState, useMemo } from 'react';
import {
  View,
  FlatList,
  Text,
  TouchableOpacity,
  ScrollView,
  RefreshControl,
  Alert,
  TextInput,
  Modal,
  Pressable,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Card, Button } from '../../ui';
import { Avatar } from '../../Avatar';
import { Badge } from '../../Badge';
import { Chip } from '../../Chip';
import { EmptyState } from '../../EmptyState';
import { GlassCard } from '../../GlassCard';
import { CardSkeleton } from '../../SkeletonLoader';
import { useAppTheme, typography, spacing, neumorphicShadows } from '../../theme';
import { useDoubts } from '../../../hooks/doubts';
import { useAuthStore } from '../../../stores/authStore';
import { styles } from './styles';

export function LearnDoubtsSection() {
  const { colors, isDark } = useAppTheme();
  const profile = useAuthStore((s) => s.profile);
  const { doubts, loading, refetch: fetchDoubts, ask } = useDoubts();
  const [filter, setFilter] = useState<'all' | 'open' | 'answered' | 'mine'>('all');
  const [showAsk, setShowAsk] = useState(false);
  const [question, setQuestion] = useState('');
  const [difficulty, setDifficulty] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [submitting, setSubmitting] = useState(false);

  const handleAsk = async () => {
    if (!question.trim()) return;
    try {
      setSubmitting(true);
      await ask(question.trim(), difficulty);
      setShowAsk(false);
      setQuestion('');
      setDifficulty('medium');
    } catch {
      Alert.alert('Error', 'Failed to post doubt');
    } finally {
      setSubmitting(false);
    }
  };

  const filtered = useMemo(() => {
    if (filter === 'open') return doubts.filter((d) => !d.resolved);
    if (filter === 'answered') return doubts.filter((d) => d.resolved);
    if (filter === 'mine') return doubts.filter((d) => d.user_id === profile?.id);
    return doubts;
  }, [doubts, filter, profile?.id]);

  return (
    <View style={{ flex: 1 }}>
      {/* Filter Chips */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
        {(['all', 'open', 'answered', 'mine'] as const).map((f) => (
          <Chip
            key={f}
            label={f.charAt(0).toUpperCase() + f.slice(1)}
            selected={filter === f}
            onPress={() => setFilter(f)}
            style={{ marginRight: spacing.sm }}
          />
        ))}
      </ScrollView>

      {/* Doubt List */}
      {loading ? (
        <View style={{ gap: spacing.sm }}>
          {[1, 2, 3].map((i) => (
            <Card key={i} style={{ padding: spacing.md }}>
              <CardSkeleton />
            </Card>
          ))}
        </View>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="chatbubble-ellipses-outline"
          title="No doubts yet"
          message="Be the first to ask a doubt!"
          actionLabel="Ask Doubt"
          onAction={() => setShowAsk(true)}
        />
      ) : (
        <FlatList
          data={filtered}
          keyExtractor={(item) => item.id}
          refreshControl={<RefreshControl refreshing={loading} onRefresh={fetchDoubts} />}
          contentContainerStyle={{ paddingBottom: 110 }}
          renderItem={({ item }) => (
            <GlassCard style={{ padding: spacing.md, marginBottom: spacing.sm, borderWidth: 1, borderColor: colors.border }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs }}>
                <Badge label={item.difficulty} color={item.difficulty === 'easy' ? colors.success : item.difficulty === 'hard' ? colors.error : colors.warning} />
                <Badge label={item.resolved ? 'Answered' : 'Open'} color={item.resolved ? colors.success : colors.warning} />
              </View>
              <Text style={[typography.body, { color: colors.text, marginBottom: spacing.sm }]} numberOfLines={3}>
                {item.question}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                  <Avatar name={item.profiles?.full_name} size={18} />
                  <Text style={[typography.caption, { color: colors.textSecondary }]}>{item.profiles?.full_name}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Ionicons name="chatbubble-outline" size={12} color={colors.textTertiary} />
                  <Text style={[typography.caption, { color: colors.textTertiary }]}>{item.answers?.[0]?.count || 0}</Text>
                </View>
              </View>
            </GlassCard>
          )}
        />
      )}

      {/* FAB */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }, neumorphicShadows.raised(isDark)]}
        onPress={() => setShowAsk(true)}
      >
        <Ionicons name="add" size={28} color={colors.textInverse} />
      </TouchableOpacity>

      {/* Ask Doubt Modal */}
      <Modal visible={showAsk} animationType="slide" transparent>
        <View style={[styles.modalOverlay, { backgroundColor: colors.overlay }]}>
          <View style={[styles.modalSheet, { backgroundColor: colors.background }]}>
            <View style={styles.modalHeader}>
              <Text style={[typography.subtitle, { color: colors.text }]}>Ask a Doubt</Text>
              <Pressable onPress={() => setShowAsk(false)}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>
            <TextInput
              placeholder="What's your doubt?"
              placeholderTextColor={colors.textTertiary}
              value={question}
              onChangeText={setQuestion}
              multiline
              numberOfLines={4}
              style={[styles.modalInput, styles.modalTextarea, { borderColor: colors.border, color: colors.text, backgroundColor: colors.surface }]}
            />
            <Text style={[typography.captionMedium, { color: colors.textSecondary, marginBottom: spacing.sm }]}>Difficulty</Text>
            <View style={{ flexDirection: 'row', gap: spacing.sm, marginBottom: spacing.lg }}>
              {(['easy', 'medium', 'hard'] as const).map((d) => (
                <Chip
                  key={d}
                  label={d.charAt(0).toUpperCase() + d.slice(1)}
                  selected={difficulty === d}
                  onPress={() => setDifficulty(d)}
                />
              ))}
            </View>
            <Button
              title={submitting ? 'Posting...' : 'Post Doubt'}
              onPress={handleAsk}
              disabled={submitting || !question.trim()}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}