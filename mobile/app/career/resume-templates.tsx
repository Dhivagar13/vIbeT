import { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen, Card, Button } from '../../components/ui';
import { useAppTheme, typography, spacing, radius, withAlpha } from '../../components/theme';

type TemplateId = 'modern' | 'classic' | 'creative' | 'minimal';

interface Template {
  id: TemplateId;
  name: string;
  description: string;
  accent: string;
  icon: keyof typeof Ionicons.glyphMap;
  features: string[];
}

const TEMPLATES: Template[] = [
  { id: 'modern', name: 'Modern', description: 'Clean two-column with accent header', accent: '#E400C4', icon: 'layers-outline', features: ['ATS-friendly', 'Accent header', 'Skill pills'] },
  { id: 'classic', name: 'Classic', description: 'Single column, timeless serif headings', accent: '#111827', icon: 'document-text-outline', features: ['Formal', 'Single column', 'Dense layout'] },
  { id: 'creative', name: 'Creative', description: 'Asymmetric color block for portfolios', accent: '#7C3AED', icon: 'color-palette-outline', features: ['Portfolio ready', 'Color block', 'Visual'] },
  { id: 'minimal', name: 'Minimal', description: 'White space focus, subtle dividers', accent: '#6B7280', icon: 'remove-outline', features: ['Whitespace', 'Subtle dividers', 'Elegant'] },
];

function TemplatePreview({ template, selected, onSelect }: { template: Template; selected: boolean; onSelect: () => void }) {
  const { colors } = useAppTheme();
  return (
    <Pressable onPress={onSelect} style={[styles.previewCard, { backgroundColor: colors.surface, borderColor: selected ? template.accent : colors.border, borderWidth: selected ? 2 : 1 }]}>
      <View style={[styles.previewHead, { backgroundColor: withAlpha(template.accent, 0.12) }]}>
        <View style={[styles.previewIcon, { backgroundColor: template.accent }]}>
          <Ionicons name={template.icon} size={18} color="#FFFFFF" />
        </View>
        <Text style={[typography.bodyMedium, { color: colors.text }]}>{template.name}</Text>
        {selected ? <View style={[styles.check, { backgroundColor: template.accent }]}><Ionicons name="checkmark" size={12} color="#FFF" /></View> : null}
      </View>
      <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm, paddingHorizontal: spacing.md }]} numberOfLines={2}>{template.description}</Text>
      <View style={styles.skeletonArea}>
        <View style={[styles.skelLine, { backgroundColor: colors.borderLight, width: '85%' }]} />
        <View style={[styles.skelLine, { backgroundColor: colors.borderLight, width: '70%' }]} />
        <View style={[styles.skelLine, { backgroundColor: withAlpha(template.accent, 0.18), width: '55%' }]} />
      </View>
      <View style={styles.featureRow}>
        {template.features.map((f) => (
          <View key={f} style={[styles.featurePill, { backgroundColor: colors.borderLight, borderColor: colors.border }]}>
            <Text style={[typography.small, { color: colors.textTertiary }]}>{f}</Text>
          </View>
        ))}
      </View>
    </Pressable>
  );
}

export default function ResumeTemplatesScreen() {
  const { colors } = useAppTheme();
  const router = useRouter();
  const [selected, setSelected] = useState<TemplateId>('modern');

  return (
    <Screen>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.xl }}>
        <View style={styles.header}>
          <View style={[styles.headerIcon, { backgroundColor: withAlpha(colors.warning, 0.14) }]}>
            <Ionicons name="document-text-outline" size={28} color={colors.warning} />
          </View>
          <Text style={[typography.heading, { color: colors.text, textAlign: 'center' }]}>Resume Templates</Text>
          <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>Pick a template - profile data auto-fills</Text>
        </View>

        <View style={styles.grid}>
          {TEMPLATES.map((t) => (
            <TemplatePreview key={t.id} template={t} selected={selected === t.id} onSelect={() => setSelected(t.id)} />
          ))}
        </View>

        <Card style={{ marginTop: spacing.lg }}>
          <View style={styles.previewDetail}>
            <View style={[styles.largeIcon, { backgroundColor: withAlpha(TEMPLATES.find((x) => x.id === selected)!.accent, 0.14) }]}>
              <Ionicons name={TEMPLATES.find((x) => x.id === selected)!.icon} size={28} color={TEMPLATES.find((x) => x.id === selected)!.accent} />
            </View>
            <Text style={[typography.subtitle, { color: colors.text, marginTop: spacing.md }]}>{TEMPLATES.find((x) => x.id === selected)!.name}</Text>
            <Text style={[typography.caption, { color: colors.textSecondary, textAlign: 'center', marginTop: spacing.xs }]}>{TEMPLATES.find((x) => x.id === selected)!.description}</Text>
          </View>
          <View style={styles.actionRow}>
            <Button title="Use This Template" style={{ flex: 1 }} onPress={() => Alert.alert('Template Selected', `${TEMPLATES.find((x) => x.id === selected)!.name} applied. Builder will open with your profile data.`)} />
            <Button title="Preview PDF" variant="secondary" size="md" style={{ flex: 1 }} onPress={() => Alert.alert('Preview', 'PDF preview coming soon')} />
          </View>
        </Card>

        <Card glass style={{ marginTop: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm } as never}>
          <Ionicons name="information-circle-outline" size={18} color={colors.info} />
          <Text style={[typography.caption, { color: colors.textSecondary, flex: 1 }]}>Export to PDF and share directly with placement drives.</Text>
        </Card>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center', marginBottom: spacing.lg },
  headerIcon: { width: 64, height: 64, borderRadius: 20, alignItems: 'center', justifyContent: 'center', marginBottom: spacing.md },
  grid: { gap: spacing.md },
  previewCard: { borderRadius: radius.lg, overflow: 'hidden', paddingBottom: spacing.md },
  previewHead: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md },
  previewIcon: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  check: { marginLeft: 'auto', width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  skeletonArea: { paddingHorizontal: spacing.md, marginTop: spacing.md, gap: 6 },
  skelLine: { height: 8, borderRadius: radius.full },
  featureRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, paddingHorizontal: spacing.md, marginTop: spacing.md },
  featurePill: { paddingHorizontal: spacing.sm, paddingVertical: 4, borderRadius: radius.full, borderWidth: 1 },
  previewDetail: { alignItems: 'center' },
  largeIcon: { width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  actionRow: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.lg },
});
