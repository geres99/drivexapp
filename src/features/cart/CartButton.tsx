import { router } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSequence, withSpring } from 'react-native-reanimated';

import { AppText } from '@/components/AppText';
import { Icon } from '@/components/Icon';
import { PressableScale } from '@/components/PressableScale';
import { pluralizePl, WORDS } from '@/domain';
import { colors, radius, springs } from '@/theme';

import { useCart } from './CartProvider';

/** Cart icon with a count badge that pops whenever the count changes. */
export function CartButton() {
  const { count } = useCart();
  const pop = useSharedValue(1);

  useEffect(() => {
    if (count > 0) pop.set(withSequence(withSpring(1.35, springs.press), withSpring(1, springs.press)));
  }, [count, pop]);

  const badgeStyle = useAnimatedStyle(() => ({ transform: [{ scale: pop.get() }] }));

  return (
    <PressableScale
      onPress={() => router.push('/cart')}
      accessibilityLabel={count > 0 ? `Koszyk, ${pluralizePl(count, WORDS.product)}` : 'Koszyk, pusty'}
      hitSlop={6}
      style={styles.button}>
      <Icon name="cart-outline" size={22} color={colors.text} />
      {count > 0 ? (
        <Animated.View style={[styles.badge, badgeStyle]}>
          <AppText variant="overline" color={colors.onPrimary} style={styles.badgeText}>
            {count > 99 ? '99+' : count}
          </AppText>
        </Animated.View>
      ) : (
        <View />
      )}
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
  },
  badge: {
    position: 'absolute',
    top: -2,
    right: -2,
    minWidth: 20,
    height: 20,
    paddingHorizontal: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.background,
  },
  badgeText: { fontSize: 10, lineHeight: 12, letterSpacing: 0 },
});
