import ExpoModulesCore
import UIKit

public final class RakazoScrollEdgeModule: Module {
  public func definition() -> ModuleDefinition {
    Name("RakazoScrollEdge")

    // The empty closure picks the UIKit view overload: the view takes no props, it only attaches.
    View(RakazoScrollEdgeView.self) {}
  }
}

/// Tells UIKit that this view floats over a sibling scroll view, so the iOS 26 top scroll edge
/// effect grows to fade the content under the whole view. Without it the effect only covers the
/// safe-area strip, which on an inverted list is the status bar instead of the floating header.
final class RakazoScrollEdgeView: ExpoView {
  private var attached: UIInteraction?
  private var attempts = 0

  required init(appContext: AppContext? = nil) {
    super.init(appContext: appContext)
    isUserInteractionEnabled = false
  }

  override func didMoveToWindow() {
    super.didMoveToWindow()
    if window == nil {
      detach()
    } else {
      attempts = 0
      attach()
    }
  }

  private func detach() {
    if let attached { removeInteraction(attached) }
    attached = nil
  }

  private func attach() {
    guard #available(iOS 26.0, *), window != nil, attached == nil else { return }
    // The list is a sibling that may mount after this view: look again shortly if it is absent.
    guard let scrollView = Self.outermostScrollView(in: superview, skipping: self) else {
      attempts += 1
      if attempts < 20 {
        DispatchQueue.main.asyncAfter(deadline: .now() + 0.1) { [weak self] in self?.attach() }
      }
      return
    }
    let interaction = UIScrollEdgeElementContainerInteraction()
    interaction.scrollView = scrollView
    interaction.edge = .top
    addInteraction(interaction)
    attached = interaction
  }

  // Breadth first, so a carousel or code block nested in a message is never taken for the list.
  private static func outermostScrollView(in root: UIView?, skipping skipped: UIView) -> UIScrollView? {
    guard let root else { return nil }
    var queue = [root]
    while !queue.isEmpty {
      let view = queue.removeFirst()
      if view === skipped { continue }
      if let scrollView = view as? UIScrollView { return scrollView }
      queue.append(contentsOf: view.subviews)
    }
    return nil
  }
}
