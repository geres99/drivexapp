/**
 * notMain — colours OUTSIDE the main theme. LAST RESORT ONLY.
 *
 * Use one only when no token in colors.ts can express the thing, typically a real-world colour
 * the brand does not own (e.g. the EU band of a licence plate). Before adding one here, check
 * whether an existing main token fits. Each entry needs a comment saying where it is used and why.
 */
export const notMain = {
  /** EU band on the Polish licence plate (LicensePlate). Real-world colour, not brand. */
  euPlateBlue: '#1E4FB5',
} as const;
