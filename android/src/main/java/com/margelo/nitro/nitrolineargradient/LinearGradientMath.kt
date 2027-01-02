package com.margelo.nitro.nitrolineargradient

import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.round
import kotlin.math.tan

internal data class GradientEndpoints(
  val startX: Double,
  val startY: Double,
  val endX: Double,
  val endY: Double,
)

internal data class RemappedGradient(
  val startX: Double,
  val startY: Double,
  val endX: Double,
  val endY: Double,
  val locations: FloatArray,
)

internal object LinearGradientMath {
  private const val ANGLE_EPSILON = 1e-6

  /**
   * Normalizes an angle in degrees into `[0.0, 360.0)`.
   */
  fun normalizeAngle(angleDegrees: Double): Double {
    var normalized = angleDegrees % 360.0
    if (normalized < 0.0) {
      normalized += 360.0
    }
    if (normalized >= 360.0 || normalized == 0.0) {
      return 0.0
    }
    return normalized
  }

  private fun snapToCardinal(normalizedAngle: Double): Double? {
    val nearestMultiple = round(normalizedAngle / 90.0) * 90.0
    if (abs(normalizedAngle - nearestMultiple) < ANGLE_EPSILON) {
      return if (nearestMultiple >= 360.0) 0.0 else nearestMultiple
    }
    return null
  }

  private fun getHorizontalOrVerticalStartPoint(
    cardinalAngle: Double,
    width: Double,
    height: Double,
  ): Pair<Double, Double> {
    val halfWidth = width / 2.0
    val halfHeight = height / 2.0
    return when (cardinalAngle) {
      0.0 -> -halfWidth to 0.0 // Horizontal, left-to-right
      90.0 -> 0.0 to -halfHeight // Vertical, bottom-to-top
      180.0 -> halfWidth to 0.0 // Horizontal, right-to-left
      else -> 0.0 to halfHeight // Vertical, top-to-bottom (270°)
    }
  }

  private fun getStartCornerToIntersect(
    angle: Double,
    width: Double,
    height: Double,
  ): Pair<Double, Double> {
    val halfWidth = width / 2.0
    val halfHeight = height / 2.0
    return when {
      angle < 90.0 -> -halfWidth to -halfHeight // Bottom left
      angle < 180.0 -> halfWidth to -halfHeight // Bottom right
      angle < 270.0 -> halfWidth to halfHeight // Top right
      else -> -halfWidth to halfHeight // Top left
    }
  }

  /**
   * Computes the gradient start point relative to the element center in Cartesian space (+Y up)
   * for a Cartesian angle in degrees (East = 0°, North = 90°).
   */
  fun getGradientStartPoint(
    cartesianAngleDegrees: Double,
    width: Double,
    height: Double,
  ): Pair<Double, Double> {
    val angle = normalizeAngle(cartesianAngleDegrees)
    val cardinal = snapToCardinal(angle)
    if (cardinal != null) {
      return getHorizontalOrVerticalStartPoint(cardinal, width, height)
    }

    val slope = tan(angle * PI / 180.0)
    val perpendicularSlope = -1.0 / slope
    val (cornerX, cornerY) = getStartCornerToIntersect(angle, width, height)
    val b = cornerY - perpendicularSlope * cornerX
    val startX = b / (slope - perpendicularSlope)
    val startY = slope * startX
    return startX to startY
  }

  /**
   * Computes screen-space (+Y down) gradient endpoints for either bearing-degree angle mode
   * (0° = bottom -> top, 90° = left -> right, 180° = top -> bottom, 270° = right -> left) or
   * explicit normalized start/end points. Returns `null` if dimensions are non-positive or any
   * participating input is non-finite.
   */
  fun calculateEndpoints(
    width: Double,
    height: Double,
    useAngle: Boolean,
    angleDegrees: Double,
    angleCenterX: Double,
    angleCenterY: Double,
    startPointX: Double,
    startPointY: Double,
    endPointX: Double,
    endPointY: Double,
  ): GradientEndpoints? {
    if (!width.isFinite() || !height.isFinite() || width <= 0.0 || height <= 0.0) {
      return null
    }

    if (useAngle) {
      if (!angleDegrees.isFinite() || !angleCenterX.isFinite() || !angleCenterY.isFinite()) {
        return null
      }
      val cartesianAngle = 90.0 - angleDegrees
      val (relStartX, relStartY) = getGradientStartPoint(cartesianAngle, width, height)
      val centerX = angleCenterX * width
      val centerY = angleCenterY * height
      return GradientEndpoints(
        startX = centerX + relStartX,
        startY = centerY - relStartY,
        endX = centerX - relStartX,
        endY = centerY + relStartY,
      )
    }

    if (
      !startPointX.isFinite() ||
      !startPointY.isFinite() ||
      !endPointX.isFinite() ||
      !endPointY.isFinite()
    ) {
      return null
    }

    return GradientEndpoints(
      startX = startPointX * width,
      startY = startPointY * height,
      endX = endPointX * width,
      endY = endPointY * height,
    )
  }

  /**
   * Android's `LinearGradient` shader clamps `positions` into `[0, 1]`. When non-decreasing stop
   * locations extend below `0` or above `1`, linearly reparameterizes `(endpoints, locations)`
   * in `Double` precision so the shader evaluates the exact same color field as CSS and iOS
   * `CAGradientLayer`. Returns `null` when no remapping is needed (or input is degenerate/unsorted).
   */
  fun remapOutOfRangeLocations(
    endpoints: GradientEndpoints,
    locations: DoubleArray,
  ): RemappedGradient? {
    if (locations.size < 2) {
      return null
    }
    val first = locations[0]
    val last = locations[locations.size - 1]
    if (!first.isFinite() || !last.isFinite()) {
      return null
    }
    var prev = first
    for (i in 1 until locations.size) {
      val current = locations[i]
      if (!current.isFinite() || current < prev) {
        return null
      }
      prev = current
    }
    if (first >= 0.0 && last <= 1.0) {
      return null
    }
    val span = last - first
    if (!span.isFinite() || span <= 0.0) {
      return null
    }

    val dx = endpoints.endX - endpoints.startX
    val dy = endpoints.endY - endpoints.startY
    val startX = endpoints.startX + first * dx
    val startY = endpoints.startY + first * dy
    val endX = endpoints.startX + last * dx
    val endY = endpoints.startY + last * dy
    if (!startX.isFinite() || !startY.isFinite() || !endX.isFinite() || !endY.isFinite()) {
      return null
    }

    val normalized =
      FloatArray(locations.size) { index ->
        when (index) {
          0 -> 0f
          locations.size - 1 -> 1f
          else -> ((locations[index] - first) / span).coerceIn(0.0, 1.0).toFloat()
        }
      }
    return RemappedGradient(
      startX = startX,
      startY = startY,
      endX = endX,
      endY = endY,
      locations = normalized,
    )
  }
}
