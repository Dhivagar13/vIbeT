import { useState, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { RequireRole } from '../../../components/RequireRole';
import { Screen } from '../../../components/ui';
import { SegmentedControl } from '../../../components/SegmentedControl';
import { StaffDashboardSection, StaffCreateSection } from '../../../components/features/staff';
import { spacing } from '../../../components/theme';

type StaffTab = 'dashboard' | 'create';

const TABS = [
  { value: 'dashboard', label: 'Dashboard', icon: 'grid-outline' as const },
  { value: 'create', label: 'Create', icon: 'add-circle-outline' as const },
] as const;

export default function StaffDashboard() {
  return (
    <RequireRole roles={['faculty', 'admin']}>
      <StaffDashboardContent />
    </RequireRole>
  );
}

function StaffDashboardContent() {
  const params = useLocalSearchParams<{ tab?: string }>();
  const [activeTab, setActiveTab] = useState<StaffTab>(
    params.tab === 'create' ? 'create' : 'dashboard'
  );

  useEffect(() => {
    if (params.tab === 'create' || params.tab === 'dashboard') {
      setActiveTab(params.tab);
    }
  }, [params.tab]);

  return (
    <Screen style={styles.container}>
      <View style={styles.tabBarContainer}>
        <SegmentedControl
          options={TABS}
          selected={activeTab}
          onSelect={(val) => setActiveTab(val as StaffTab)}
          style={styles.segmented}
        />
      </View>

      <View style={styles.contentContainer}>
        {activeTab === 'dashboard' ? (
          <StaffDashboardSection onSwitchToCreate={() => setActiveTab('create')} />
        ) : (
          <StaffCreateSection onSuccessNavigate={() => setActiveTab('dashboard')} />
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabBarContainer: {
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.xs,
    paddingBottom: spacing.sm,
  },
  segmented: {
    marginBottom: spacing.xs,
  },
  contentContainer: {
    flex: 1,
  },
});
