import { ReactNode } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';
import { SproutIcon } from '@/components/icons';

interface GentleMessageProps {
  message: string;
  icon?: ReactNode;
}

export function GentleMessage({ message, icon }: GentleMessageProps) {
  return (
    <View style={styles.container}>
      <View style={styles.iconRow}>
        {icon ?? <SproutIcon width={16} height={16} color={Colors.green} />}
      </View>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FEF9EF',
    borderRadius: 10,
    padding: 12,
    alignItems: 'center',
    gap: 6,
  },
  iconRow: {
    alignItems: 'center',
  },
  message: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.primaryDark,
    textAlign: 'center',
    lineHeight: 20,
  },
});
