import { ph } from "@lingui/core/macro";
import { useLingui } from "@lingui/react/macro";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { mobileTokens } from "../../lib/appearance/appearance";
import type { ActivityMarkBot } from "../bots/activity-mark";
import { ActivityMark } from "../bots/activity-mark";
import { GlassSurface } from "../native/glass-surface";
import { NativeSymbol } from "../native/native-symbol";
import { ScrollToBottomButton } from "./scroll-to-bottom-button";

/** The bots still working on a reply, under the newest message. */
export function ThreadWorkingFooter({
  bots,
  label,
  atBottom,
}: {
  bots: ReadonlyArray<ActivityMarkBot & { name?: string }>;
  label: string;
  atBottom: boolean;
}) {
  const { t } = useLingui();
  if (bots.length === 0) return null;
  return (
    <View
      accessibilityLabel={
        bots.length === 1
          ? t`${ph({ name: bots[0]?.name ?? t`Agent` })} is working`
          : t`${ph({ count: bots.length })} agents working`
      }
      accessibilityRole="text"
      style={{ minHeight: 40, marginTop: 12, justifyContent: "center" }}
    >
      <ActivityMark bots={bots} atBottom={atBottom} label={label} />
    </View>
  );
}

export function LoadEarlierButton({ loading, onPress }: { loading: boolean; onPress: () => void }) {
  const tokens = mobileTokens();
  const { t } = useLingui();
  return (
    <Pressable
      accessibilityRole="button"
      disabled={loading}
      onPress={onPress}
      style={{
        alignSelf: "center",
        alignItems: "center",
        flexDirection: "row",
        gap: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
      }}
    >
      {loading ? (
        <ActivityIndicator color={tokens.mutedForeground} accessibilityLabel={t`Loading…`} />
      ) : null}
      <Text style={{ color: tokens.mutedForeground, fontSize: 13 }}>
        {t`Load earlier messages`}
      </Text>
    </Pressable>
  );
}

/**
 * Floats over the bottom of the column. While newer messages wait it is a "New messages" pill
 * with its own dismiss button; otherwise, or once dismissed, a round jump button.
 */
export function JumpToLatestButton({
  bottomInset,
  insetEnd,
  unread,
  onPress,
}: {
  bottomInset: number;
  /** Distance from the trailing screen edge to the chat column. */
  insetEnd: number;
  unread: boolean;
  onPress: () => void;
}) {
  const tokens = mobileTokens();
  const { t } = useLingui();
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    if (!unread) setDismissed(false);
  }, [unread]);

  if (unread && !dismissed) {
    return (
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          start: 0,
          end: 0,
          bottom: bottomInset + 12,
          alignItems: "center",
        }}
      >
        <GlassSurface
          tint={tokens.unread}
          style={{ flexDirection: "row", alignItems: "center", borderRadius: 14 }}
          fallbackStyle={{
            backgroundColor: tokens.unread,
            borderWidth: StyleSheet.hairlineWidth,
            borderColor: tokens.border,
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t`Jump to latest, new messages`}
            onPress={onPress}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 2,
              paddingVertical: 4,
              paddingStart: 4,
              paddingEnd: 26,
            }}
          >
            <View style={{ width: 20, height: 20, alignItems: "center", justifyContent: "center" }}>
              <NativeSymbol
                ios="arrow.down"
                android="arrow-down"
                size={14}
                color={tokens.chatUserForeground}
              />
            </View>
            <Text style={{ color: tokens.chatUserForeground, fontSize: 13, lineHeight: 18 }}>
              {t`New messages`}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t`Dismiss new messages`}
            hitSlop={12}
            onPress={() => setDismissed(true)}
            style={{
              position: "absolute",
              end: 4,
              top: 3,
              width: 20,
              height: 20,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <NativeSymbol ios="xmark" android="close" size={12} color={tokens.chatUserForeground} />
          </Pressable>
        </GlassSurface>
      </View>
    );
  }

  return (
    <View style={{ position: "absolute", end: insetEnd, bottom: bottomInset + 12 }}>
      <ScrollToBottomButton accessibilityLabel={t`Jump to latest`} onPress={onPress} />
    </View>
  );
}
