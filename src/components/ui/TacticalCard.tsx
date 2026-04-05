import React from 'react';
import { StyleSheet, View, ViewStyle } from 'react-native';
import { appTheme } from '@/core/theme/theme';

type Props = {
  children: React.ReactNode;
  style?: ViewStyle;
};

export function TacticalCard({ children, style }: Props) {
  return <View style={[styles.card, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: appTheme.colors.cardAlt,
    borderWidth: 1,
    borderColor: 'rgba(129, 189, 241, 0.25)',
    padding: appTheme.spacing.lg,
    borderRadius: appTheme.radius.md,
  },
});
