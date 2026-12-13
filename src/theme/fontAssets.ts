import { Montserrat_400Regular } from '@expo-google-fonts/montserrat/400Regular';
import { Montserrat_500Medium } from '@expo-google-fonts/montserrat/500Medium';
import { Montserrat_600SemiBold } from '@expo-google-fonts/montserrat/600SemiBold';
import { Montserrat_700Bold } from '@expo-google-fonts/montserrat/700Bold';
import { Montserrat_900Black } from '@expo-google-fonts/montserrat/900Black';

import { fonts } from './typography';

/** Font files for `useFonts`, keyed by the family names used in `typography`. */
export const fontAssets = {
  [fonts.regular]: Montserrat_400Regular,
  [fonts.medium]: Montserrat_500Medium,
  [fonts.semibold]: Montserrat_600SemiBold,
  [fonts.bold]: Montserrat_700Bold,
  [fonts.black]: Montserrat_900Black,
};
