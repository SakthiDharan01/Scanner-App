import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import { ScannerScreen } from '@/features/scanner/ScannerScreen';
import { AdminScreen } from '@/features/admin/AdminScreen';
import { TacticalInput } from '@/components/ui/TacticalInput';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { TacticalButton } from '@/components/ui/TacticalButton';
import { useRoleStore } from '@/features/auth/roleStore';
import { appTheme } from '@/core/theme/theme';

const queryClient = new QueryClient();
const Tab = createBottomTabNavigator();

function SettingsScreen() {
  const scanKey = useRoleStore((s) => s.scanKey);
  const adminKey = useRoleStore((s) => s.adminKey);
  const role = useRoleStore((s) => s.role);
  const setScanKey = useRoleStore((s) => s.setScanKey);
  const setAdminKey = useRoleStore((s) => s.setAdminKey);
  const setRole = useRoleStore((s) => s.setRole);

  const [scanKeyInput, setScanKeyInput] = useState(scanKey);
  const [adminKeyInput, setAdminKeyInput] = useState(adminKey);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Settings</Text>

      <TacticalCard>
        <Text style={styles.label}>Current Role: {role.toUpperCase()}</Text>
        <View style={styles.row}>
          <TacticalButton label="Scanner" variant={role === 'scanner' ? 'primary' : 'outline'} onPress={() => setRole('scanner')} />
          <TacticalButton label="Admin" variant={role === 'admin' ? 'primary' : 'outline'} onPress={() => setRole('admin')} />
        </View>
      </TacticalCard>

      <TacticalCard>
        <TacticalInput
          label="Scanner Key (x-scan-key)"
          value={scanKeyInput}
          onChangeText={setScanKeyInput}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <View style={{ height: appTheme.spacing.md }} />
        <TacticalButton label="Save Scanner Key" onPress={() => setScanKey(scanKeyInput.trim())} />
      </TacticalCard>

      <TacticalCard>
        <TacticalInput
          label="Admin Key (x-admin-key)"
          value={adminKeyInput}
          onChangeText={setAdminKeyInput}
          autoCapitalize="none"
          autoCorrect={false}
        />
        <View style={{ height: appTheme.spacing.md }} />
        <TacticalButton label="Save Admin Key" onPress={() => setAdminKey(adminKeyInput.trim())} />
      </TacticalCard>
    </ScrollView>
  );
}

function RootTabs() {
  const role = useRoleStore((s) => s.role);

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: appTheme.colors.backgroundDeep },
        headerTitleStyle: { color: appTheme.colors.textPrimary, fontWeight: '700' },
        tabBarStyle: { backgroundColor: appTheme.colors.backgroundDeep, borderTopColor: appTheme.colors.border },
        tabBarActiveTintColor: appTheme.colors.primary,
        tabBarInactiveTintColor: appTheme.colors.textMuted,
      }}
    >
      <Tab.Screen name="Scanner" component={ScannerScreen} />
      {role === 'admin' ? <Tab.Screen name="Admin" component={AdminScreen} /> : null}
      <Tab.Screen name="Settings" component={SettingsScreen} />
    </Tab.Navigator>
  );
}

function Bootstrap() {
  const initialize = useRoleStore((s) => s.initialize);
  const initialized = useRoleStore((s) => s.initialized);

  useEffect(() => {
    initialize();
  }, [initialize]);

  if (!initialized) {
    return (
      <SafeAreaView style={styles.boot}>
        <StatusBar barStyle="light-content" />
        <Text style={styles.heading}>Initializing...</Text>
      </SafeAreaView>
    );
  }

  return (
    <NavigationContainer>
      <RootTabs />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Bootstrap />
    </QueryClientProvider>
  );
}

const styles = StyleSheet.create({
  boot: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  screen: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
  },
  content: {
    padding: appTheme.spacing.lg,
    gap: appTheme.spacing.lg,
    paddingBottom: 120,
  },
  heading: {
    ...appTheme.typography.title,
    color: appTheme.colors.textPrimary,
  },
  label: {
    ...appTheme.typography.label,
    color: appTheme.colors.accent,
    marginBottom: appTheme.spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: appTheme.spacing.sm,
  },
});
