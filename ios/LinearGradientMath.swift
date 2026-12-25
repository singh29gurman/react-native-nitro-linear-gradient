import CoreGraphics
import Foundation

enum LinearGradientMath {
  static let defaultStartPoint = CGPoint(x: 0.5, y: 0.0)
  static let defaultEndPoint = CGPoint(x: 0.5, y: 1.0)
  static let defaultAngleCenter = CGPoint(x: 0.5, y: 0.5)
  static let defaultAngle: Double = 45.0

  private static let cardinalEpsilon: Double = 1e-6

  /// Computes normalized unit `(start, end)` points for a CSS bearing angle in degrees
  /// (`0°` = bottom→top, `90°` = left→right, `180°` = top→bottom, `270°` = right→left),
  /// matching the legacy `RNLinearGradientLayer` corner-projection geometry in `Double` precision.
  static func gradientPoints(
    forAngle bearingDegrees: Double,
    center: CGPoint,
    size: CGSize
  ) -> (start: CGPoint, end: CGPoint) {
    guard
      bearingDegrees.isFinite,
      center.x.isFinite,
      center.y.isFinite,
      size.width.isFinite,
      size.height.isFinite,
      size.width > 0,
      size.height > 0
    else {
      return (defaultStartPoint, defaultEndPoint)
    }

    // Convert bearing degrees (N = 0, E = 90) to cartesian degrees (N = 90, E = 0)
    // and normalize into [0, 360).
    var cartesianAngle = (90.0 - bearingDegrees).truncatingRemainder(dividingBy: 360.0)
    if cartesianAngle < 0.0 {
      cartesianAngle += 360.0
    }
    if cartesianAngle == 0.0 || abs(cartesianAngle - 360.0) < cardinalEpsilon {
      cartesianAngle = 0.0
    }

    let relativeStart = gradientStartPoint(forCartesianAngle: cartesianAngle, size: size)
    let centerPx = CGPoint(x: Double(center.x) * Double(size.width), y: Double(center.y) * Double(size.height))

    // Translate to angleCenter and flip Y from cartesian (+y = up) to UIKit (+y = down).
    let startPx = CGPoint(
      x: centerPx.x + relativeStart.x,
      y: centerPx.y - relativeStart.y
    )
    let endPx = CGPoint(
      x: centerPx.x - relativeStart.x,
      y: centerPx.y + relativeStart.y
    )

    return (
      start: CGPoint(x: startPx.x / size.width, y: startPx.y / size.height),
      end: CGPoint(x: endPx.x / size.width, y: endPx.y / size.height)
    )
  }

  private static func gradientStartPoint(
    forCartesianAngle angle: Double,
    size: CGSize
  ) -> CGPoint {
    let halfWidth = Double(size.width) / 2.0
    let halfHeight = Double(size.height) / 2.0

    // Snap exact (within epsilon) multiples of 90° to avoid tan() asymptotes.
    let remainder = angle.truncatingRemainder(dividingBy: 90.0)
    if abs(remainder) < cardinalEpsilon || abs(remainder - 90.0) < cardinalEpsilon {
      let quadrant = Int((angle / 90.0).rounded()) % 4
      switch quadrant {
      case 0:
        // Horizontal, left-to-right (bearing 90°)
        return CGPoint(x: -halfWidth, y: 0.0)
      case 1:
        // Vertical, bottom-to-top (bearing 0°)
        return CGPoint(x: 0.0, y: -halfHeight)
      case 2:
        // Horizontal, right-to-left (bearing 270°)
        return CGPoint(x: halfWidth, y: 0.0)
      default:
        // Vertical, top-to-bottom (bearing 180°)
        return CGPoint(x: 0.0, y: halfHeight)
      }
    }

    let slope = tan(angle * .pi / 180.0)
    let perpendicularSlope = -1.0 / slope
    let corner = startCorner(forCartesianAngle: angle, halfWidth: halfWidth, halfHeight: halfHeight)

    // Intersect the gradient line (y = slope * x) with the perpendicular through the nearest corner.
    let intercept = corner.y - perpendicularSlope * corner.x
    let startX = intercept / (slope - perpendicularSlope)
    let startY = slope * startX

    return CGPoint(x: startX, y: startY)
  }

  private static func startCorner(
    forCartesianAngle angle: Double,
    halfWidth: Double,
    halfHeight: Double
  ) -> (x: Double, y: Double) {
    if angle < 90.0 {
      return (-halfWidth, -halfHeight)
    } else if angle < 180.0 {
      return (halfWidth, -halfHeight)
    } else if angle < 270.0 {
      return (halfWidth, halfHeight)
    } else {
      return (-halfWidth, halfHeight)
    }
  }
}
