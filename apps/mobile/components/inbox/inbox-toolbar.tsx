import { useLingui } from "@lingui/react/macro";
import { Stack, useRouter } from "expo-router";

/** Room the bottom toolbar takes when it sits under the list rather than in the header rail. */
export const INBOX_TOOLBAR_ROOM = 52;

/**
 * The home screen's bottom toolbar beside the Liquid Glass header: integrations, then account.
 * `disabled` makes the buttons ignore presses while the inbox is covered by a pushed screen.
 * It only drops the press: the native `disabled` would dim the buttons for the frames of the push.
 */
export function InboxToolbar({ disabled = false }: { disabled?: boolean }) {
  const { t } = useLingui();
  const router = useRouter();
  return (
    <Stack.Toolbar placement="bottom">
      <Stack.Toolbar.Spacer />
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
