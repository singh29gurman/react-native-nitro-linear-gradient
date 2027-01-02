import QuartzCore
import UIKit

final class LinearGradientLayerView: UIView {
  override class var layerClass: AnyClass {
    return CAGradientLayer.self
  }

  private var gradientLayer: CAGradientLayer {
    return layer as! CAGradientLayer
  }

  private var resolvedColors: [UIColor] = []
  private var rawLocations: [Double]?
  private var rawStartPoint: CGPoint = LinearGradientMath.defaultStartPoint
  private var rawEndPoint: CGPoint = LinearGradientMath.defaultEndPoint
  private var useAngle: Bool = false
  private var angleCenter: CGPoint = LinearGradientMath.defaultAngleCenter
  private var angle: Double = LinearGradientMath.defaultAngle
  private var lastLayoutSize: CGSize = .zero

  override init(frame: CGRect) {
    super.init(frame: frame)
    configureLayer()
    registerTraitObservers()
  }

  required init?(coder: NSCoder) {
    super.init(coder: coder)
    configureLayer()
    registerTraitObservers()
  }

  override func didMoveToWindow() {
    super.didMoveToWindow()
    if window != nil, resolvedColors.count >= 2 {
      refreshColorsForCurrentTraits()
    }
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    let size = bounds.size
    guard size != lastLayoutSize else { return }
    lastLayoutSize = size
    guard size.width > 0, size.height > 0 else { return }
    performWithoutActions {
      applyPoints()
    }
  }

  override func traitCollectionDidChange(_ previousTraitCollection: UITraitCollection?) {
    super.traitCollectionDidChange(previousTraitCollection)
    if #unavailable(iOS 17.0) {
      guard
        previousTraitCollection == nil
          || traitCollection.hasDifferentColorAppearance(comparedTo: previousTraitCollection)
          || traitCollection.accessibilityContrast != previousTraitCollection?.accessibilityContrast
      else {
        return
      }
      refreshColorsForCurrentTraits()
    }
  }

  func apply(
    colors: [GradientColor],
    locations: [Double]?,
    startPoint: CGPoint,
    endPoint: CGPoint,
    useAngle: Bool,
    angleCenter: CGPoint,
    angle: Double
  ) {
    resolvedColors = colors.map(ColorResolver.resolve)
    rawLocations = locations
    rawStartPoint = startPoint
    rawEndPoint = endPoint
    self.useAngle = useAngle
    self.angleCenter = angleCenter
    self.angle = angle

    performWithoutActions {
      applyColorsAndLocations()
      applyPoints()
    }
  }

  func reset() {
    resolvedColors = []
    rawLocations = nil
    rawStartPoint = LinearGradientMath.defaultStartPoint
    rawEndPoint = LinearGradientMath.defaultEndPoint
    useAngle = false
    angleCenter = LinearGradientMath.defaultAngleCenter
    angle = LinearGradientMath.defaultAngle
    lastLayoutSize = .zero

    performWithoutActions {
      gradientLayer.colors = nil
      gradientLayer.locations = nil
      gradientLayer.startPoint = rawStartPoint
      gradientLayer.endPoint = rawEndPoint
    }
  }

  private func configureLayer() {
    gradientLayer.type = .axial
    gradientLayer.masksToBounds = true
    gradientLayer.startPoint = rawStartPoint
    gradientLayer.endPoint = rawEndPoint
  }

  private func registerTraitObservers() {
    if #available(iOS 17.0, *) {
      registerForTraitChanges(
        [UITraitUserInterfaceStyle.self, UITraitAccessibilityContrast.self]
      ) { (view: Self, _) in
        view.refreshColorsForCurrentTraits()
      }
    }
  }

  private func refreshColorsForCurrentTraits() {
    guard resolvedColors.count >= 2, gradientLayer.colors != nil else { return }
    performWithoutActions {
      gradientLayer.colors = resolveCGColors()
    }
  }

  private func applyColorsAndLocations() {
    guard resolvedColors.count >= 2 else {
      gradientLayer.colors = nil
      gradientLayer.locations = nil
      return
    }

    if
      let locations = rawLocations,
      locations.count == resolvedColors.count,
      locations.allSatisfy(\.isFinite)
    {
      gradientLayer.locations = locations.map { NSNumber(value: $0) }
    } else {
      gradientLayer.locations = nil
    }
    gradientLayer.colors = resolveCGColors()
  }

  private func applyPoints() {
    if useAngle {
      let size = bounds.size
      guard size.width > 0, size.height > 0 else { return }
      guard let points = LinearGradientMath.gradientPoints(
        forAngle: angle,
        center: angleCenter,
        size: size
      ) else {
        gradientLayer.colors = nil
        gradientLayer.locations = nil
        return
      }
      let mapped = LinearGradientMath.unitSpacePoints(
        fromNormalizedStart: points.start,
        end: points.end,
        size: size
      )
      gradientLayer.startPoint = mapped.start
      gradientLayer.endPoint = mapped.end
    } else {
      guard
        rawStartPoint.x.isFinite,
        rawStartPoint.y.isFinite,
        rawEndPoint.x.isFinite,
        rawEndPoint.y.isFinite
      else {
        gradientLayer.colors = nil
        gradientLayer.locations = nil
        return
      }
      let mapped = LinearGradientMath.unitSpacePoints(
        fromNormalizedStart: rawStartPoint,
        end: rawEndPoint,
        size: bounds.size
      )
      gradientLayer.startPoint = mapped.start
      gradientLayer.endPoint = mapped.end
    }
  }

  private func resolveCGColors() -> [CGColor] {
    var cgColors: [CGColor] = []
    cgColors.reserveCapacity(resolvedColors.count)
    for color in resolvedColors {
      cgColors.append(color.resolvedColor(with: traitCollection).cgColor)
    }
    return cgColors
  }

  private func performWithoutActions(_ updates: () -> Void) {
    CATransaction.begin()
    CATransaction.setDisableActions(true)
    updates()
    CATransaction.commit()
  }
}
