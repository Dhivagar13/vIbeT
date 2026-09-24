import { Text, View, StyleSheet, ScrollView, Linking, Alert } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePaperDetail } from '../../../hooks/academic';
import { useAppTheme } from '../../../components/theme';
import { Screen, Card, Button } from '../../../components/ui';
import { Avatar } from '../../../components/Avatar';
import { Badge } from '../../../components/Badge';
import { SkeletonLoader } from '../../../components/SkeletonLoader';
import { spacing, typography } from '../../../components/theme';

export default function PaperDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useAppTheme();
  const { paper, loading, error } = usePaperDetail(id);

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

  if (error || !paper) {
    return (
      <Screen style={styles.centered}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[typography.body, { color: colors.error, marginTop: spacing.md, textAlign: 'center' }]}>{error || 'Paper not found'}</Text>
      </Screen>
    );
  }

  const authorName = paper.profiles?.full_name || paper.profiles?.username || 'Unknown';

  const openFile = async () => {
    if (!paper.file_url) return;
    try {
      const supported = await Linking.canOpenURL(paper.file_url);
      if (supported) await Linking.openURL(paper.file_url);
      else Alert.alert('Cannot open file', paper.file_url);
    } catch {
      Alert.alert('Error', 'Failed to open file');
    }
  };

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Card style={styles.mainCard}>
          <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
            <Badge label={String(paper.year)} color={colors.primary} />
            <Badge label={paper.exam_type} color={paper.exam_type.toLowerCase().includes('final') ? colors.error : colors.warning} />
            {paper.subjects ? <Badge label={paper.subjects.name} color={colors.info} /> : null}
          </View>
          <Text style={[typography.heading, { color: colors.text, marginTop: spacing.md }]}>
            {paper.subjects?.name ? `${paper.subjects.name} - ${paper.exam_type}` : paper.exam_type}
          </Text>
          {paper.university ? (
            <Text style={[typography.body, { color: colors.textSecondary, marginTop: spacing.xs }]}>{paper.university}</Text>
          ) : null}
          <View style={[styles.divider, { backgroundColor: colors.divider, marginTop: spacing.lg }]} />
          <View style={styles.authorRow}>
            <Avatar uri={paper.profiles?.avatar_url} name={authorName} size={24} />
            <Text style={[typography.captionMedium, { color: colors.textSecondary }]}>{authorName}</Text>
          </View>
          <View style={styles.dateRow}>
            <Ionicons name="calendar-outline" size={14} color={colors.textTertiary} />
            <Text style={[typography.caption, { color: colors.textTertiary }]}>Added {new Date(paper.created_at).toLocaleDateString()}</Text>
          </View>
          <View style={styles.dateRow}>
            <Ionicons name="time-outline" size={14} color={colors.textTertiary} />
            <Text style={[typography.caption, { color: colors.textTertiary }]}>Year {paper.year} • {paper.exam_type}</Text>
          </View>
        </Card>

        {paper.file_url ? (
          <Card style={styles.attachmentCard}>
            <View style={styles.attachmentLeft}>
              <View style={[styles.fileBadge, { backgroundColor: colors.warningLight }]}>
                <Ionicons name="document-outline" size={20} color={colors.warning} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[typography.bodyMedium, { color: colors.text }]} numberOfLines={1}>
                  Question Paper PDF
                </Text>
                <Text style={[typography.caption, { color: colors.textTertiary }]} numberOfLines={1}>
                  {paper.file_url}
                </Text>
              </View>
            </View>
            <Button title="Open Paper" size="sm" icon="download-outline" onPress={openFile} style={{ marginTop: spacing.md }} />
          </Card>
        ) : (
          <Card style={{ marginTop: spacing.lg }}>
            <Text style={[typography.caption, { color: colors.textTertiary, textAlign: 'center' }]}>No file attached for this paper</Text>
          </Card>
        )}

        <Card style={{ marginTop: spacing.lg }}>
          <Text style={[typography.bodyMedium, { color: colors.text }]}>Paper Info</Text>
          <View style={{ marginTop: spacing.sm, gap: spacing.xs }}>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Year: {paper.year}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary }]}>Exam: {paper.exam_type}</Text>
            {paper.university ? <Text style={[typography.caption, { color: colors.textSecondary }]}>University: {paper.university}</Text> : null}
            {paper.subjects ? (
              <Text style={[typography.caption, { color: colors.textSecondary }]}>
                Subject: {paper.subjects.name} {paper.subjects.code ? `(${paper.subjects.code})` : ''}
              </Text>
            ) : null}
          </View>
        </Card>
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
