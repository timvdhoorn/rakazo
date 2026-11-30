import type { NativeStackNavigationOptions } from "expo-router";
import { iosAtLeast } from "../native/native-controls";

type PageHeaderActions = {
  onClose: () => void;
  onReview: () => void;
  onShare: () => void;
};

type PageHeaderLabels = { close: string; review: string; share: string };

/** Close, review and share are system bar items where the bar supports them (iOS 26 and newer). */
export function pageNativeBar() {
  return iosAtLeast(26);
}

/** The route options of the page screen: a transparent system bar without a title, or no bar. */
export function pageRouteOptions(): NativeStackNavigationOptions {
  if (!pageNativeBar()) return { headerShown: false };
  return {
    headerShown: true,
    headerTitle: "",
    headerTransparent: true,
    headerBackVisible: false,
  };
}

/**
 * The opened page's bar: close leading, review and share trailing, each a system bar item,
 * so size, placement and press feedback are the platform's. Review and share need the page,
 * so they appear once it has loaded.
 */
export function pageHeaderOptions(
  ready: boolean,
  labels: PageHeaderLabels,
  actions: PageHeaderActions,
): NativeStackNavigationOptions {
  return {
    unstable_headerLeftItems: () => [
      {
        type: "button",
        label: labels.close,
        icon: { type: "sfSymbol", name: "xmark" },
        onPress: actions.onClose,
      },
    ],
    unstable_headerRightItems: () =>
      ready
        ? [
            {
              type: "button",
              label: labels.review,
              icon: { type: "sfSymbol", name: "bubble" },
              onPress: actions.onReview,
            },
            {
              type: "button",
              label: labels.share,
              icon: { type: "sfSymbol", name: "square.and.arrow.up" },
              onPress: actions.onShare,
            },
          ]
        : [],
  };
}
