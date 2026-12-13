import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { colors, notMain, radius, space } from '@/theme';

/** Polish-style registration plate with the blue EU band. */
export function LicensePlate({ plate }: { plate: string }) {
  return (
    <View style={styles.plate} accessibilityLabel={`Numer rejestracyjny ${plate}`}>
      <View style={styles.eu}>
        <AppText variant="overline" color={colors.textInverse} style={styles.country}>
          PL
        </AppText>
      </View>
      <AppText variant="bodyStrong" color={colors.plateText} style={styles.text}>
        {plate}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  plate: {
    flexDirection: 'row',
    alignItems: 'stretch',
    backgroundColor: colors.plate,
    borderRadius: radius.xs,
    borderWidth: 1.5,
    borderColor: colors.text,
    overflow: 'hidden',
    alignSelf: 'flex-start',
  },
  eu: {
    backgroundColor: notMain.euPlateBlue,
    paddingHorizontal: space.xs,
    justifyContent: 'flex-end',
    paddingBottom: space.xxs,
  },
  country: { fontSize: 9, lineHeight: 11 },
  text: {
    paddingHorizontal: space.sm,
    paddingVertical: space.xxs,
    letterSpacing: 1.2,
    fontVariant: ['tabular-nums'],
  },
});
