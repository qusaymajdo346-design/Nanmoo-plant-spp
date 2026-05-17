import { useColorScheme } from "react-native";

import colors from "@/constants/colors";

/**
 * Returns the design tokens for the current color scheme.
 *
 * The returned object contains all color tokens for the active palette
 * plus scheme-independent values like `radius`.
 */
export function useColors() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark" && "dark" in colors;
  const palette: typeof colors.light = isDark
    ? (colors as unknown as { dark: typeof colors.light }).dark
    : colors.light;
  return { ...palette, radius: colors.radius };
}
