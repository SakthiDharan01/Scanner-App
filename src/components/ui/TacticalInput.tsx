import React from 'react';
import { StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { appTheme } from '@/core/theme/theme';

type Props = TextInputProps & {
  label: string;
};

export function TacticalInput({ label, ...props }: Props) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        placeholderTextColor={appTheme.colors.textMuted}
        style={styles.input}
        {...props}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: appTheme.spacing.sm,
  },
  label: {
    ...appTheme.typography.label,
    color: appTheme.colors.accent,
  },
  input: {
    backgroundColor: appTheme.colors.cardAlt,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    color: appTheme.colors.textPrimary,
    paddingHorizontal: appTheme.spacing.lg,
    paddingVertical: appTheme.spacing.md,
    borderRadius: appTheme.radius.md,
  },
});
