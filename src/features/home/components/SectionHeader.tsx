import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, space } from '@/theme';

export function SectionHeader({ title, detail }: { title: string; detail?: string }) {
  return (
    <View style={styles.row}>
      <AppText variant="headline" accessibilityRole="header">
        {title}
      </AppText>
      {detail ? (
        <AppText variant="caption" color={colors.textSecondary}>
          {detail}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: space.md,
  },
});
