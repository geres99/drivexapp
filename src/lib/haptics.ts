import * as Haptics from 'expo-haptics';

/** Haptics may be unavailable (simulator, low power mode) — never let that surface as an error. */
function fire(feedback: Promise<void>) {
  feedback.catch(() => {});
}

/**
 * Semantic haptics used across the app, so the same moment always feels the same.
 * Plain functions (not worklets) — call from gesture worklets via `scheduleOnRN`.
 */
export const haptics = {
  /** Light confirmation of a press. */
  tap: () => fire(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)),
  /** A value changed by one step (stepper, chart bar). */
  select: () => fire(Haptics.selectionAsync()),
  /** A sheet lands open. */
  open: () => fire(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium)),
  /** A sheet goes away. */
  close: () => fire(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft)),
  /** A drag crosses the point where letting go changes the outcome. */
  threshold: () => fire(Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Rigid)),
  /** Something got done. */
  success: () => fire(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success)),
  /** The car's state got worse, or an action hit a limit. */
  warning: () => fire(Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning)),
};

export type HapticKind = keyof typeof haptics;
