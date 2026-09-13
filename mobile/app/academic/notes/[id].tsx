import { Text, View, StyleSheet, ScrollView, Linking, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useNoteDetail } from '../../../hooks/academic';
import { useAppTheme } from '../../../components/theme';
import { Screen, Card, Button } from '../../../components/ui';
import { Avatar } from '../../../components/Avatar';
import { Badge } from '../../../components/Badge';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { spacing, typography } from '../../../components/theme';

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const { note, loading, error } = useNoteDetail(id);

  if (loading) {
    return (
      <Screen>
        <Card>
          <SkeletonLoader height={20} width="30%" />
          <SkeletonLoader height={28} width="80%" style={{ marginTop: spacing.md }} />
          <SkeletonLoader height={16} width="100%" style={{ marginTop: spacing.lg }} />
          <SkeletonLoader height={16} width="70%" style={{ marginTop: spacing.sm }} />
          <View style={styles.skeletonAuthor}>
            <SkeletonLoader height={24} width={24} borderRadius={12} />
            <SkeletonLoader height={14} width="40%" />
          </View>
        </Card>
      </Screen>
    );
  }

  if (error || !note) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>{error || 'Note not found'}</Text>
      </Screen>
    );
  }

  const authorName = note.profiles?.full_name || note.profiles?.username || 'Unknown';

  const openFile = async () => {
    if (!note.file_url) return;
    try {
      const supported = await Linking.canOpenURL(note.file_url);
      if (supported) await Linking.openURL(note.file_url);
      else Alert.alert('Cannot open file', note.file_url);
    } catch {
      Alert.alert('Error', 'Failed to open file');
    }
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Card style={styles.mainCard}>
          {note.subjects ? <Badge label={note.subjects.name} color={colors.info} /> : null}
          {note.category ? <Badge label={note.category} color={colors.primary} style={{ marginTop: spacing.sm }} /> : null}
          <Text style={[typography.heading, { color: colors.text, marginTop: spacing.md }]}>{note.title}</Text>
          {note.description ? (
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.md }]}>{note.description}</Text>
          ) : null}
          <View style={[styles.divider, { backgroundColor: colors.divider, marginTop: spacing.lg }]} />
          <View style={styles.authorRow}>
            <Avatar uri={note.profiles?.avatar_url} name={authorName} size={24} />
            <Text style={[typography.captionMedium, { color: colors.textSecondary }]}>{authorName}</Text>
          </View>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={14} color={colors.textTertiary} />
            <Text style={[typography.caption, { color: colors.textTertiary }]}>Uploaded {new Date(note.created_at).toLocaleDateString()}</Text>
          </View>
          {note.semester ? (
            <View style={styles.dateRow}>
              <Ionicons name="school-outline" size={14} color={colors.textTertiary} />
              <Text style={[typography.caption, { color: colors.textTertiary }]}>Semester {note.semester}</Text>
            </View>
          ) : null}
        </Card>

        {note.file_url ? (
          <Card style={styles.attachmentCard}>
            <View style={styles.attachmentLeft}>
              <View style={[styles.fileBadge, { backgroundColor: colors.warningLight }]}>
                <Ionicons name="document-outline" size={20} color={colors.warning} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
                  Attachment
                </Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]} numberOfLines={1}>
                  {note.file_url}
                </Text>
              </View>
            </View>
            <Button title="Open" size="sm" icon="open-outline" onPress={openFile} style={{ marginTop: spacing.md }} />
          </Card>
        ) : null}

        {note.category || note.subjects ? (
          <Card style={{ marginTop: spacing.lg }}>
            <Text style={[typography.bodyMedium, { color: colors.text }]}>Details</Text>
            <View style={{ marginTop: spacing.sm, gap: spacing.xs }}>
              {note.subjects ? (
                <Text style={[typography.caption, { color: colors.textSecondary }]}>
                  Subject: {note.subjects.name} {note.subjects.code ? `(${note.subjects.code})` : ''}
                </Text>
              ) : null}
              {note.category ? (
                <Text style={[typography.caption, { color: colors.textSecondary }]}>Category: {note.category}</Text>
              ) : null}
            </View>
          </Card>
        ) : null}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  centered: { justifyContent: 'center', alignItems: 'center' },
  mainCard: { gap: spacing.xs },
  skeletonAuthor: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg },
  divider: { height: StyleSheet.hairlineWidth, marginVertical: spacing.sm },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, marginTop: spacing.sm },
  attachmentCard: { marginTop: spacing.lg },
  attachmentLeft: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  fileBadge: { width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
});
