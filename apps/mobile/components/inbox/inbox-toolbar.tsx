import { useLingui } from "@lingui/react/macro";
import { Stack, useRouter } from "expo-router";
import { Pressable, Text } from "react-native";
import { useMobileTokens } from "../../lib/native/native";
import { NativeSymbol } from "../native/native-symbol";

/** Room the bottom toolbar takes when it sits under the list rather than in the header rail. */
export const INBOX_TOOLBAR_ROOM = 52;

const PILL_HEIGHT = 45;
const MIN_PILL_WIDTH = 120;
/** Screen margins, two 44 pt round buttons and the gaps between the three items. */
const PILL_CHROME = 2 * 16 + 2 * 44 + 2 * 8;

/**
 * The home screen's bottom toolbar beside the Liquid Glass header: a search pill, then
 * integrations and account. The pill fills the pane `paneWidth` wide. `disabled` makes the items ignore touches while the inbox is
 * covered by a pushed screen; it stays invisible, because the native `disabled` would dim the
 * buttons for the frames of the push.
 */
export function InboxToolbar({
  disabled = false,
  paneWidth,
}: {
  disabled?: boolean;
  /** Width of the inbox pane the toolbar spans, not the window. */
  paneWidth: number;
}) {
  const { t } = useLingui();
  const router = useRouter();
  const tokens = useMobileTokens();
  return (
    <Stack.Toolbar placement="bottom">
      <Stack.Toolbar.View separateBackground>
        <Pressable
          testID="inbox-search-pill"
          accessibilityRole="button"
          accessibilityLabel={t`Search`}
          pointerEvents={disabled ? "none" : "auto"}
          onPress={() => router.push("/search")}
          style={{
            width: Math.max(paneWidth - PILL_CHROME, MIN_PILL_WIDTH),
            height: PILL_HEIGHT,
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            paddingHorizontal: 14,
          }}
        >
          <NativeSymbol
            ios="magnifyingglass"
            android="search"
            size={17}
            color={tokens.faintForeground}
          />
          <Text style={{ fontSize: 17, color: tokens.faintForeground }}>{t`Search`}</Text>
        </Pressable>
      </Stack.Toolbar.View>
      <Stack.Toolbar.Spacer width={8} />
      <Stack.Toolbar.Button
        icon="puzzlepiece.extension"
        accessibilityLabel={t`Integrations`}
        onPress={() => {
          if (!disabled) router.push("/integrations");
        }}
      />
      {/* A fixed space gives each button its own glass. */}
      <Stack.Toolbar.Spacer width={8} />
      <Stack.Toolbar.Button
        icon="person.crop.circle"
        accessibilityLabel={t`Account`}
        onPress={() => {
          if (!disabled) router.push("/account");
        }}
      />
    </Stack.Toolbar>
  );
}
