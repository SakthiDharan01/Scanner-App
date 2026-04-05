import React, { useMemo, useState } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { TacticalButton } from '@/components/ui/TacticalButton';
import { TacticalCard } from '@/components/ui/TacticalCard';
import { TacticalInput } from '@/components/ui/TacticalInput';
import { appTheme } from '@/core/theme/theme';
import { useRoleStore } from '@/features/auth/roleStore';
import { createShortlistTeam, deleteShortlistTeam, getShortlist, resendPaymentEmail, verifyPaidTeam } from '@/network/api';
import type { ShortlistInvite } from '@/network/types';

const queryKey = ['shortlist'];

export function AdminScreen() {
  const adminKey = useRoleStore((s) => s.adminKey);
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [teamName, setTeamName] = useState('');
  const [leaderName, setLeaderName] = useState('');
  const [leaderEmail, setLeaderEmail] = useState('');
  const [teamSize, setTeamSize] = useState('4');

  const shortlistQuery = useQuery({
    queryKey,
    queryFn: () => getShortlist(adminKey),
    enabled: !!adminKey,
  });

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey });
  };

  const addMutation = useMutation({
    mutationFn: () =>
      createShortlistTeam(
        {
          teamName,
          leaderName,
          leaderEmail,
          teamSize: Number(teamSize),
        },
        adminKey
      ),
    onSuccess: async () => {
      setTeamName('');
      setLeaderName('');
      setLeaderEmail('');
      await refresh();
      Alert.alert('Team added', 'Shortlisted team was created successfully.');
    },
    onError: (error: Error) => Alert.alert('Add failed', error.message),
  });

  const filtered = useMemo(() => {
    const invites = shortlistQuery.data?.invites ?? [];
    const q = search.trim().toLowerCase();
    if (!q) return invites;
    return invites.filter((item) => {
      return item.team_name.toLowerCase().includes(q) || item.leader_name.toLowerCase().includes(q);
    });
  }, [shortlistQuery.data?.invites, search]);

  if (!adminKey) {
    return (
      <View style={styles.center}>
        <Text style={styles.heading}>Admin Mode</Text>
        <Text style={styles.muted}>Admin key missing. Add it in Settings to continue.</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      data={filtered}
      keyExtractor={(item) => item.id}
      onRefresh={refresh}
      refreshing={shortlistQuery.isRefetching}
      ListHeaderComponent={
        <View style={{ gap: appTheme.spacing.lg }}>
          <Text style={styles.heading}>Admin Controls</Text>

          <TacticalCard>
            <Text style={styles.subHeading}>Add Team</Text>
            <View style={{ gap: appTheme.spacing.sm }}>
              <TacticalInput label="Team Name" value={teamName} onChangeText={setTeamName} />
              <TacticalInput label="Leader Name" value={leaderName} onChangeText={setLeaderName} />
              <TacticalInput
                label="Leader Email"
                value={leaderEmail}
                onChangeText={setLeaderEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
              <TacticalInput label="Team Size (1-4)" value={teamSize} onChangeText={setTeamSize} keyboardType="numeric" />
              <TacticalButton
                label="Create Shortlist Team"
                loading={addMutation.isPending}
                onPress={() => addMutation.mutate()}
              />
            </View>
          </TacticalCard>

          <TacticalInput label="Search Team / Leader" value={search} onChangeText={setSearch} />
        </View>
      }
      renderItem={({ item }) => <InviteRow item={item} adminKey={adminKey} onUpdated={refresh} />}
      ListEmptyComponent={
        <TacticalCard>
          <Text style={styles.muted}>{shortlistQuery.isLoading ? 'Loading teams...' : 'No teams found.'}</Text>
        </TacticalCard>
      }
    />
  );
}

type InviteRowProps = {
  item: ShortlistInvite;
  adminKey: string;
  onUpdated: () => Promise<void>;
};

function InviteRow({ item, adminKey, onUpdated }: InviteRowProps) {
  const verifyMutation = useMutation({
    mutationFn: () => verifyPaidTeam(item.id, adminKey),
    onSuccess: async () => {
      await onUpdated();
      Alert.alert('Verified', 'Team verification completed.');
    },
    onError: (error: Error) => Alert.alert('Verify failed', error.message),
  });

  const resendMutation = useMutation({
    mutationFn: () => resendPaymentEmail(item.id, adminKey),
    onSuccess: () => Alert.alert('Email sent', 'Payment link email was sent.'),
    onError: (error: Error) => Alert.alert('Email failed', error.message),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteShortlistTeam(item.id, adminKey),
    onSuccess: async () => {
      await onUpdated();
      Alert.alert('Deleted', 'Team removed from shortlist.');
    },
    onError: (error: Error) => Alert.alert('Delete failed', error.message),
  });

  return (
    <TacticalCard style={{ marginBottom: appTheme.spacing.md }}>
      <Text style={styles.team}>{item.team_name}</Text>
      <Text style={styles.value}>Leader: {item.leader_name}</Text>
      <Text style={styles.value}>Size: {item.team_size}</Text>
      <Text style={styles.value}>Status: {item.payment_status || 'pending'}</Text>

      <View style={styles.rowActions}>
        <TacticalButton label="Verify" onPress={() => verifyMutation.mutate()} loading={verifyMutation.isPending} />
        <TacticalButton label="Resend" variant="outline" onPress={() => resendMutation.mutate()} loading={resendMutation.isPending} />
      </View>

      <View style={{ marginTop: appTheme.spacing.sm }}>
        <TacticalButton
          label="Delete Team"
          variant="outline"
          onPress={() => deleteMutation.mutate()}
          loading={deleteMutation.isPending}
        />
      </View>
    </TacticalCard>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: appTheme.colors.background },
  content: { padding: appTheme.spacing.lg, paddingBottom: 100 },
  heading: { ...appTheme.typography.title, color: appTheme.colors.textPrimary },
  subHeading: { ...appTheme.typography.label, color: appTheme.colors.accent, marginBottom: appTheme.spacing.md },
  muted: { color: appTheme.colors.textMuted },
  team: { ...appTheme.typography.title, color: appTheme.colors.textPrimary, fontSize: 18, marginBottom: appTheme.spacing.sm },
  value: { color: appTheme.colors.textPrimary, marginBottom: 4 },
  rowActions: {
    marginTop: appTheme.spacing.md,
    flexDirection: 'row',
    gap: appTheme.spacing.sm,
  },
  center: {
    flex: 1,
    backgroundColor: appTheme.colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: appTheme.spacing.xl,
    gap: appTheme.spacing.md,
  },
});
