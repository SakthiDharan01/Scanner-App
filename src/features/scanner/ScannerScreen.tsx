import React, { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CameraView, CameraType, useCameraPermissions } from 'expo-camera';
import { useMutation } from '@tanstack/react-query';
import { verifyQr } from '@/network/api';
import { TacticalButton } from '@/components/ui/TacticalButton';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { appTheme } from '@/core/theme/theme';
import { useRoleStore } from '@/features/auth/roleStore';
import type { VerifyQrResponse } from '@/network/types';

export function ScannerScreen() {
  const [facing] = useState<CameraType>('back');
  const [permission, requestPermission] = useCameraPermissions();
  const [lastPayload, setLastPayload] = useState('');
  const [scanEnabled, setScanEnabled] = useState(true);
  const [result, setResult] = useState<VerifyQrResponse | null>(null);
  const scanKey = useRoleStore((s) => s.scanKey);

  const mutation = useMutation({
    mutationFn: (qrData: string) => verifyQr({ qrData }, scanKey),
    onSuccess: (data) => setResult(data),
    onError: (error: Error) => {
      Alert.alert('Verification failed', error.message);
    },
  });

  const canScan = useMemo(() => {
    return scanEnabled && !!scanKey && !mutation.isPending;
  }, [scanEnabled, scanKey, mutation.isPending]);

  if (!permission) {
    return <View style={styles.center}><Text style={styles.muted}>Checking camera permission...</Text></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>Camera Access Required</Text>
        <Text style={styles.muted}>Allow camera permission to scan entry QR codes.</Text>
        <View style={{ height: 12 }} />
        <TacticalButton label="Enable Camera" onPress={requestPermission} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Scanner Mode</Text>
      {!scanKey ? (
        <TacticalCard>
          <Text style={styles.error}>Scanner key missing. Add it in Settings.</Text>
        </TacticalCard>
      ) : null}

      <View style={styles.cameraWrap}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing={facing}
          barcodeScannerSettings={{
            barcodeTypes: ['qr'],
          }}
          onBarcodeScanned={
            canScan
              ? (event) => {
                  setScanEnabled(false);
                  setLastPayload(event.data);
                  mutation.mutate(event.data);
                }
              : undefined
          }
        />
      </View>

      <TacticalButton
        label={scanEnabled ? 'Scanning Enabled' : 'Tap to Scan Again'}
        onPress={() => {
          setResult(null);
          setScanEnabled(true);
        }}
        variant={scanEnabled ? 'outline' : 'primary'}
      />

      {lastPayload ? (
        <TacticalCard>
          <Text style={styles.label}>Last QR Payload</Text>
          <Text style={styles.code}>{lastPayload}</Text>
        </TacticalCard>
      ) : null}

      {result ? (
        <TacticalCard style={{ borderColor: result.valid ? appTheme.colors.success : appTheme.colors.error }}>
          <Text style={[styles.status, { color: result.valid ? appTheme.colors.success : appTheme.colors.error }]}>
            {result.valid ? 'VALID ENTRY' : 'INVALID ENTRY'}
          </Text>
          {result.valid && result.team ? (
            <>
              <Text style={styles.value}>Team: {result.team.teamName}</Text>
              <Text style={styles.value}>Leader: {result.team.leaderName}</Text>
              <Text style={styles.value}>Size: {result.team.teamSize}</Text>
            </>
          ) : (
            <Text style={styles.value}>{result.reason || 'QR could not be verified.'}</Text>
          )}
        </TacticalCard>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: appTheme.colors.background },
  content: { padding: appTheme.spacing.lg, gap: appTheme.spacing.lg },
  heading: { ...appTheme.typography.title, color: appTheme.colors.textPrimary },
  cameraWrap: {
    height: 320,
    borderRadius: appTheme.radius.md,
    overflow: 'hidden',
    borderColor: appTheme.colors.border,
    borderWidth: 1,
    backgroundColor: appTheme.colors.backgroundDeep,
  },
  label: { ...appTheme.typography.label, color: appTheme.colors.accent, marginBottom: appTheme.spacing.sm },
  code: { color: appTheme.colors.textMuted, fontSize: 12 },
  status: { ...appTheme.typography.title, fontSize: 18, marginBottom: appTheme.spacing.sm },
  value: { color: appTheme.colors.textPrimary, marginBottom: 4 },
  muted: { color: appTheme.colors.textMuted, textAlign: 'center' },
  error: { color: appTheme.colors.error },
  title: { ...appTheme.typography.title, color: appTheme.colors.textPrimary, textAlign: 'center' },
  center: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: appTheme.spacing.xl,
    gap: appTheme.spacing.md,
  },
});
