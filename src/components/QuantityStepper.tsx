import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { colors, radius, space } from '@/theme';

type Props = {
  quantity: number;
  max: number;
  onChange: (quantity: number) => void;
  /** Used in accessibility labels, e.g. the part name. */
  label: string;
};

/** − n + control. At 1 the minus becomes a bin, so the same button removes the item. */
export function QuantityStepper({ quantity, max, onChange, label }: Props) {
  const atMax = quantity >= max;
  return (
    <View style={styles.row}>
      <PressableScale
        haptic={null}
        scaleTo={0.85}
        hitSlop={6}
        onPress={() => onChange(quantity - 1)}
        accessibilityLabel={quantity === 1 ? `Usuń z koszyka: ${label}` : `Zmniejsz ilość: ${label}`}
        style={styles.button}>
        <Icon name={quantity === 1 ? 'trash-can-outline' : 'minus'} size={18} color={colors.text} />
      </PressableScale>
      <Animated.View key={quantity} entering={FadeIn.duration(140)} style={styles.value}>
        <AppText variant="bodyStrong" style={styles.tabular} accessibilityLabel={`Ilość: ${quantity}`}>
          {quantity}
        </AppText>
      </Animated.View>
      <PressableScale
        haptic={null}
        scaleTo={0.85}
        hitSlop={6}
        disabled={atMax}
        onPress={() => onChange(quantity + 1)}
        accessibilityLabel={`Zwiększ ilość: ${label}`}
        style={[styles.button, atMax && styles.disabled]}>
        <Icon name="plus" size={18} color={colors.text} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    padding: space.xxs,
  },
  button: { width: 34, height: 34, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  value: { minWidth: 24, alignItems: 'center' },
  tabular: { fontVariant: ['tabular-nums'] },
  disabled: { opacity: 0.35 },
});
