import NitroModules
import UIKit

public final class HybridLinearGradientView: HybridNitroLinearGradientSpec, RecyclableView {
  private let gradientView = LinearGradientLayerView()

  public var view: UIView {
    return gradientView
  }

  private var _colors: [GradientColor] = []
  private var _locations: [Double]?
  private var _startPoint: Point = Point(x: 0.5, y: 0.0)
  private var _endPoint: Point = Point(x: 0.5, y: 1.0)
  private var _useAngle: Bool = false
  private var _angleCenter: Point = Point(x: 0.5, y: 0.5)
  private var _angle: Double = 45.0

  private var isBatchUpdating: Bool = false
  private var isDirty: Bool = false

  public override init() {
    super.init()
  }

  public var colors: [GradientColor] {
    get { _colors }
    set {
      guard !ColorResolver.areEqual(_colors, newValue) else { return }
      _colors = newValue
      markDirty()
    }
  }

  public var locations: [Double]? {
    get { _locations }
    set {
      guard _locations != newValue else { return }
      _locations = newValue
      markDirty()
    }
  }

  public var startPoint: Point {
    get { _startPoint }
    set {
      guard _startPoint.x != newValue.x || _startPoint.y != newValue.y else { return }
      _startPoint = newValue
      markDirty()
    }
  }

  public var endPoint: Point {
    get { _endPoint }
    set {
      guard _endPoint.x != newValue.x || _endPoint.y != newValue.y else { return }
      _endPoint = newValue
      markDirty()
    }
  }

  public var useAngle: Bool {
    get { _useAngle }
    set {
      guard _useAngle != newValue else { return }
      _useAngle = newValue
      markDirty()
    }
  }

  public var angleCenter: Point {
    get { _angleCenter }
    set {
      guard _angleCenter.x != newValue.x || _angleCenter.y != newValue.y else { return }
      _angleCenter = newValue
      markDirty()
    }
  }

  public var angle: Double {
    get { _angle }
    set {
      guard _angle != newValue else { return }
      _angle = newValue
      markDirty()
    }
  }

  // Ignored on iOS: Fabric handles borderRadius directly on CALayer.
  public var borderRadii: [Double]? = nil

  public func beforeUpdate() {
    isBatchUpdating = true
  }

  public func afterUpdate() {
    isBatchUpdating = false
    guard isDirty else { return }
    isDirty = false
    applyState()
  }

  public func prepareForRecycle() {
    isBatchUpdating = false
    isDirty = false
    _colors = []
    _locations = nil
    _startPoint = Point(x: 0.5, y: 0.0)
    _endPoint = Point(x: 0.5, y: 1.0)
    _useAngle = false
    _angleCenter = Point(x: 0.5, y: 0.5)
    _angle = 45.0
    borderRadii = nil
    gradientView.reset()
  }

  private func markDirty() {
    if isBatchUpdating {
      isDirty = true
    } else {
      applyState()
    }
  }

  private func applyState() {
    gradientView.apply(
      colors: _colors,
      locations: _locations,
      startPoint: CGPoint(x: _startPoint.x, y: _startPoint.y),
      endPoint: CGPoint(x: _endPoint.x, y: _endPoint.y),
      useAngle: _useAngle,
      angleCenter: CGPoint(x: _angleCenter.x, y: _angleCenter.y),
      angle: _angle
    )
  }
}
