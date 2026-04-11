import { Platform } from "react-native";
import * as Haptics from "expo-haptics";

export const isWeb = Platform.OS === "web";

/**
 * Safe haptic feedback that no-ops on web.
 */
export async function triggerHaptic(
  style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Medium
): Promise<void> {
  if (isWeb) return;
  try {
    await Haptics.impactAsync(style);
  } catch {
    // Silently ignore haptic failures
  }
}
