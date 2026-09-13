import { StyleSheet } from 'react-native';
import { spacing, radius } from '../../../components/theme';

export const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: spacing.lg,
  },
  chipRow: {
    maxHeight: 40,
  },
  sectionTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },

  // Discussions
  threadCard: {
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
  },
  threadBadges: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  threadMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.sm,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 96,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: spacing.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  modalInput: {
    borderWidth: 1,
    borderRadius: radius.sm,
    padding: spacing.sm,
    marginBottom: spacing.sm,
    fontSize: 16,
  },
  modalTextarea: {
    minHeight: 100,
    textAlignVertical: 'top',
    marginBottom: spacing.md,
  },

  // Grades
  cgpaCard: {
    padding: spacing.lg,
    marginBottom: spacing.md,
    alignItems: 'center',
  },
  cgpaRow: {
    flexDirection: 'row',
    marginTop: spacing.md,
    gap: spacing.xxl,
  },
  cgpaStat: {
    alignItems: 'center',
  },
  gradeCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  gradeCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  gradeMarksRow: {
    flexDirection: 'row',
    marginTop: spacing.sm,
    gap: spacing.md,
    flexWrap: 'wrap',
  },

  // AI Tutor
  chatSessionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderRadius: radius.md,
    marginBottom: spacing.sm,
    borderWidth: 1,
  },
  chatSessionIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },

  // Lab
  labCard: {
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  labCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  labInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: spacing.xs,
  },
});