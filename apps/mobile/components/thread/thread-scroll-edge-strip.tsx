import { requireNativeView, requireOptionalNativeModule } from "expo";
import { iosAtLeast } from "../../lib/native/native-controls";

// Optional so an updated bundle also runs on binaries built before the module existed.
const NativeScrollEdge = requireOptionalNativeModule("RakazoScrollEdge")
  ? requireNativeView<{ pointerEvents?: "none"; style: object }>("RakazoScrollEdge")
  : null;

/**
 * An empty strip over the sibling scroll view, as tall as the floating header. UIKit grows the
 * list's top edge blur to cover it; an inverted list would only get the status bar strip.
 */
export function ThreadScrollEdgeStrip({ height }: { height: number }) {
  if (!NativeScrollEdge || !iosAtLeast(26)) return null;
  return (
    <NativeScrollEdge
      pointerEvents="none"
      style={{ position: "absolute", top: 0, left: 0, right: 0, height }}
    />
  );
}
