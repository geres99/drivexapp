import { createContext, use, useEffect, type ReactNode } from 'react';
import { BackHandler, Pressable, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { haptics } from '@/lib/haptics';
import { colors, radius, space, springs } from '@/theme';

/** Dragging past this share of the sheet's height and letting go closes it. */
const CLOSE_DISTANCE_RATIO = 0.25;
/** A downward flick faster than this (pt/s) closes regardless of distance. */
const CLOSE_VELOCITY = 900;
const BACKDROP_OPACITY = 0.45;

type SheetApi = {
  /** Animate the sheet away; `onClose` fires when it is gone. */
  dismiss: () => void;
};

const SheetContext = createContext<SheetApi | null>(null);

/** Access the enclosing sheet from its content, e.g. to close it after an action. */
export function useBottomSheet(): SheetApi {
  const api = use(SheetContext);
  if (!api) throw new Error('useBottomSheet must be used inside <BottomSheet>');
  return api;
}

type Props = {
  /** Called once the closing animation has finished; the parent should unmount the sheet. */
  onClose: () => void;
  /** Drag area together with the handle: dragging it down closes the sheet. */
  header?: ReactNode;
  /** Content below the header; may scroll. */
  children: ReactNode;
  /** Pinned under the content, above the safe-area inset. */
  footer?: ReactNode;
  /** Take the full available height (for content that changes size between steps). */
  fullHeight?: boolean;
  accessibilityLabel?: string;
};

/**
 * Bottom sheet that springs open when mounted and closes by dragging the header, a flick,
 * a backdrop tap or Android back. Mount it to open, unmount it in `onClose`.
 */
export function BottomSheet({ onClose, header, children, footer, fullHeight, accessibilityLabel }: Props) {
  const { height: screenHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const maxHeight = screenHeight - insets.top - space.lg;

  const translateY = useSharedValue(screenHeight);
  const sheetHeight = useSharedValue(screenHeight);
  const closing = useSharedValue(false);
  const pastThreshold = useSharedValue(false);

  const dismiss = (velocity = 0) => {
    'worklet';
    if (closing.get()) return;
    closing.set(true);
    scheduleOnRN(haptics.close);
    translateY.set(
      withSpring(sheetHeight.get(), { ...springs.sheet, velocity, overshootClamping: true }, (finished) => {
        if (finished) scheduleOnRN(onClose);
      }),
    );
  };

  useEffect(() => {
    translateY.set(withSpring(0, springs.sheet));
    haptics.open();
    // Open exactly once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      dismiss();
      return true;
    });
    return () => sub.remove();
  });

  const pan = usePanGesture({
    activeOffsetY: [-6, 6],
    onUpdate: (e) => {
      'worklet';
      if (closing.get()) return;
      const t = e.translationY;
      // Follow the finger downwards; resist (rubber band) when pulled up.
      translateY.set(t >= 0 ? t : -Math.sqrt(-t) * 3);
      const past = t > sheetHeight.get() * CLOSE_DISTANCE_RATIO;
      if (past !== pastThreshold.get()) {
        pastThreshold.set(past);
        if (past) scheduleOnRN(haptics.threshold);
      }
    },
    onDeactivate: (e) => {
      'worklet';
      pastThreshold.set(false);
      const shouldClose = e.translationY > sheetHeight.get() * CLOSE_DISTANCE_RATIO || e.velocityY > CLOSE_VELOCITY;
      if (shouldClose) dismiss(e.velocityY);
      else translateY.set(withSpring(0, { ...springs.sheet, velocity: e.velocityY }));
    },
  });

  const sheetStyle = useAnimatedStyle(() => ({ transform: [{ translateY: translateY.get() }] }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: interpolate(translateY.get(), [0, sheetHeight.get()], [BACKDROP_OPACITY, 0], 'clamp'),
  }));

  return (
    <SheetContext value={{ dismiss: () => dismiss() }}>
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        <Animated.View style={[styles.backdrop, backdropStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => dismiss()}
            accessibilityRole="button"
            accessibilityLabel="Zamknij"
          />
        </Animated.View>

        <Animated.View
          accessibilityViewIsModal
          accessibilityLabel={accessibilityLabel}
          onLayout={(e) => sheetHeight.set(e.nativeEvent.layout.height)}
          style={[styles.sheet, fullHeight ? { height: maxHeight } : { maxHeight }, sheetStyle]}>
          <GestureDetector gesture={pan}>
            <View style={styles.grabArea}>
              <View style={styles.handle} />
              {header}
            </View>
          </GestureDetector>
          <View style={styles.body}>{children}</View>
          {footer ? <View style={[styles.footer, { paddingBottom: insets.bottom + space.sm }]}>{footer}</View> : null}
          {footer ? null : <View style={{ height: insets.bottom + space.lg }} />}
        </Animated.View>
      </View>
    </SheetContext>
  );
}

const styles = StyleSheet.create({
  backdrop: { ...StyleSheet.absoluteFill, backgroundColor: colors.backdrop },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.sheet,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    shadowColor: colors.shadow,
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: -4 },
    elevation: 16,
  },
  grabArea: { paddingTop: space.sm },
  handle: {
    alignSelf: 'center',
    width: 40,
    height: 5,
    borderRadius: radius.pill,
    backgroundColor: colors.handle,
    marginBottom: space.md,
  },
  body: { flexShrink: 1, flexGrow: 1 },
  footer: {
    paddingTop: space.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    backgroundColor: colors.sheet,
  },
});
