import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { useBottomSheet } from '@/components/BottomSheet';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { formatPln, pluralizePl, WORDS } from '@/domain';
import { useCart } from '@/features/cart/CartProvider';
import { colors, radius, screenPadding, space } from '@/theme';

/** Sticky summary at the bottom of the drawer; closes the drawer and opens the cart. */
export function CartBar({ onOpenCart }: { onOpenCart: () => void }) {
  const { count, total } = useCart();
  const sheet = useBottomSheet();
  return (
    <View style={styles.wrap}>
      <PressableScale
        onPress={() => {
          onOpenCart();
          sheet.dismiss();
        }}
        accessibilityLabel={`Przejdź do koszyka: ${pluralizePl(count, WORDS.product)}, ${formatPln(total)}`}
        style={styles.bar}>
        <Icon name="cart-outline" size={20} color={colors.onPrimary} />
        <AppText variant="bodyStrong" color={colors.onPrimary} style={styles.summary}>
          {pluralizePl(count, WORDS.product)} · {formatPln(total)}
        </AppText>
        <AppText variant="bodyStrong" color={colors.onPrimary}>
          Koszyk
        </AppText>
        <Icon name="chevron-right" size={20} color={colors.onPrimary} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingHorizontal: screenPadding },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    height: 56,
    paddingHorizontal: space.lg,
    borderRadius: radius.sm,
    backgroundColor: colors.primary,
  },
  summary: { flex: 1, fontVariant: ['tabular-nums'] },
});
