import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '@/constants/colors';
import { Fonts } from '@/constants/fonts';

interface AnnotationProps {
  message: string;
}

export function Annotation({ message }: AnnotationProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.message}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FEF9EF',
    borderLeftWidth: 3,
    borderLeftColor: Colors.sun,
    borderRadius: 8,
    borderTopLeftRadius: 0,
    borderBottomLeftRadius: 0,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  message: {
    fontFamily: Fonts.body,
    fontSize: 11,
    color: Colors.primaryDark,
    lineHeight: 18,
  },
});
