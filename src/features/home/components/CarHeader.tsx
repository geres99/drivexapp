import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import type { Car } from '@/domain';
import { CartButton } from '@/features/cart/CartButton';
import { colors, space } from '@/theme';

import { LicensePlate } from './LicensePlate';

export function CarHeader({ car }: { car: Car }) {
  return (
    <View style={styles.row}>
      <View style={styles.text}>
        <AppText variant="overline" color={colors.textSecondary}>
          Twoje auto
        </AppText>
        <AppText variant="display" accessibilityRole="header">
          {car.make} {car.model}
        </AppText>
        <View style={styles.meta}>
          <LicensePlate plate={car.plate} />
          <AppText variant="caption" color={colors.textSecondary}>
            {car.generation} · {car.engine} · {car.year}
          </AppText>
        </View>
      </View>
      <CartButton />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md },
  text: { flex: 1, gap: space.xs },
  meta: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.xxs },
});
