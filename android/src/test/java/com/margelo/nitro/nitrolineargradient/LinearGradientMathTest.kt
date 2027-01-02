package com.margelo.nitro.nitrolineargradient

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertNull
import org.junit.Test

class LinearGradientMathTest {
  private val eps = 1e-6

  private fun assertEndpoints(
    actual: GradientEndpoints?,
    expectedStartX: Double,
    expectedStartY: Double,
    expectedEndX: Double,
    expectedEndY: Double,
  ) {
    assertNotNull("Expected non-null GradientEndpoints", actual)
    val e = actual!!
    assertEquals("startX", expectedStartX, e.startX, eps)
    assertEquals("startY", expectedStartY, e.startY, eps)
    assertEquals("endX", expectedEndX, e.endX, eps)
    assertEquals("endY", expectedEndY, e.endY, eps)
  }

  private fun angleEndpoints(
    angle: Double,
    width: Double = 100.0,
    height: Double = 100.0,
    centerX: Double = 0.5,
    centerY: Double = 0.5,
  ): GradientEndpoints? {
    return LinearGradientMath.calculateEndpoints(
      width = width,
      height = height,
      useAngle = true,
      angleDegrees = angle,
      angleCenterX = centerX,
      angleCenterY = centerY,
      startPointX = 0.5,
      startPointY = 0.0,
      endPointX = 0.5,
      endPointY = 1.0,
    )
  }

  @Test
  fun cardinalAngles() {
    assertEndpoints(angleEndpoints(0.0), 50.0, 100.0, 50.0, 0.0)
    assertEndpoints(angleEndpoints(90.0), 0.0, 50.0, 100.0, 50.0)
    assertEndpoints(angleEndpoints(180.0), 50.0, 0.0, 50.0, 100.0)
    assertEndpoints(angleEndpoints(270.0), 100.0, 50.0, 0.0, 50.0)
    assertEndpoints(angleEndpoints(360.0), 50.0, 100.0, 50.0, 0.0)
  }

  @Test
  fun diagonalAnglesOnSquare() {
    assertEndpoints(angleEndpoints(45.0), 0.0, 100.0, 100.0, 0.0)
    assertEndpoints(angleEndpoints(135.0), 0.0, 0.0, 100.0, 100.0)
    assertEndpoints(angleEndpoints(225.0), 100.0, 0.0, 0.0, 100.0)
    assertEndpoints(angleEndpoints(315.0), 100.0, 100.0, 0.0, 0.0)
  }

  @Test
  fun negativeAndWrappedAngles() {
    assertEndpoints(angleEndpoints(-45.0), 100.0, 100.0, 0.0, 0.0)
    assertEndpoints(angleEndpoints(405.0), 0.0, 100.0, 100.0, 0.0)
    assertEndpoints(angleEndpoints(-90.0), 100.0, 50.0, 0.0, 50.0)
    assertEndpoints(angleEndpoints(90.0 + 1e-7), 0.0, 50.0, 100.0, 50.0)
    assertEndpoints(angleEndpoints(360.0 - 1e-7), 50.0, 100.0, 50.0, 0.0)
  }

  @Test
  fun nonSquareDimensions300x100() {
    // 0°: bottom -> top
    assertEndpoints(angleEndpoints(0.0, width = 300.0, height = 100.0), 150.0, 100.0, 150.0, 0.0)
    // 90°: left -> right
    assertEndpoints(angleEndpoints(90.0, width = 300.0, height = 100.0), 0.0, 50.0, 300.0, 50.0)
    // 45°: perpendicular through bottom-left (-150, -50) intersects y=x at (-100, -100)
    assertEndpoints(angleEndpoints(45.0, width = 300.0, height = 100.0), 50.0, 150.0, 250.0, -50.0)
    // 135°: perpendicular through top-left (-150, 50) intersects y=-x at (-100, 100)
    assertEndpoints(angleEndpoints(135.0, width = 300.0, height = 100.0), 50.0, -50.0, 250.0, 150.0)
  }

  @Test
  fun offCenterAngleCenter() {
    assertEndpoints(
      angleEndpoints(90.0, width = 200.0, height = 100.0, centerX = 0.25, centerY = 0.75),
      -50.0,
      75.0,
      150.0,
      75.0,
    )
    assertEndpoints(
      angleEndpoints(45.0, width = 100.0, height = 100.0, centerX = 0.2, centerY = 0.3),
      -30.0,
      80.0,
      70.0,
      -20.0,
    )
  }

  @Test
  fun explicitPointsMode() {
    val result =
      LinearGradientMath.calculateEndpoints(
        width = 200.0,
        height = 100.0,
        useAngle = false,
        angleDegrees = 45.0,
        angleCenterX = 0.5,
        angleCenterY = 0.5,
        startPointX = 0.1,
        startPointY = 0.2,
        endPointX = 0.9,
        endPointY = 0.8,
      )
    assertEndpoints(result, 20.0, 20.0, 180.0, 80.0)

    // Matches upstream #345 diagonal (0,0) -> (1,1) vs vertical (0.5,0) -> (0.5,1)
    assertEndpoints(
      LinearGradientMath.calculateEndpoints(
        width = 200.0,
        height = 100.0,
        useAngle = false,
        angleDegrees = 45.0,
        angleCenterX = 0.5,
        angleCenterY = 0.5,
        startPointX = 0.0,
        startPointY = 0.0,
        endPointX = 1.0,
        endPointY = 1.0,
      ),
      0.0,
      0.0,
      200.0,
      100.0,
    )
    assertEndpoints(
      LinearGradientMath.calculateEndpoints(
        width = 200.0,
        height = 100.0,
        useAngle = false,
        angleDegrees = 45.0,
        angleCenterX = 0.5,
        angleCenterY = 0.5,
        startPointX = 0.5,
        startPointY = 0.0,
        endPointX = 0.5,
        endPointY = 1.0,
      ),
      100.0,
      0.0,
      100.0,
      100.0,
    )
  }

  @Test
  fun guardsZeroAndNonFiniteInputs() {
    assertNull(angleEndpoints(45.0, width = 0.0, height = 100.0))
    assertNull(angleEndpoints(45.0, width = 100.0, height = 0.0))
    assertNull(angleEndpoints(45.0, width = -10.0, height = 100.0))
    assertNull(angleEndpoints(Double.NaN))
    assertNull(angleEndpoints(Double.POSITIVE_INFINITY))
    assertNull(angleEndpoints(45.0, centerX = Double.NaN))
  }

  @Test
  fun normalizeAngleHandlesEdgeValues() {
    assertEquals(0.0, LinearGradientMath.normalizeAngle(0.0), eps)
    assertEquals(0.0, LinearGradientMath.normalizeAngle(-0.0), eps)
    assertEquals(0.0, LinearGradientMath.normalizeAngle(360.0), eps)
    assertEquals(315.0, LinearGradientMath.normalizeAngle(-45.0), eps)
    assertEquals(45.0, LinearGradientMath.normalizeAngle(405.0), eps)
  }

  @Test
  fun remapOutOfRangeLocations() {
    val horiz = GradientEndpoints(0.0, 50.0, 100.0, 50.0)

    // In-range stops keep fast path.
    assertNull(LinearGradientMath.remapOutOfRangeLocations(horiz, doubleArrayOf(0.0, 0.5, 1.0)))
    // Unsorted and degenerate stops do not remap.
    assertNull(LinearGradientMath.remapOutOfRangeLocations(horiz, doubleArrayOf(2.0, 0.5)))
    assertNull(LinearGradientMath.remapOutOfRangeLocations(horiz, doubleArrayOf(2.0, 2.0)))
    assertNull(LinearGradientMath.remapOutOfRangeLocations(horiz, doubleArrayOf(Double.NaN, 1.5)))

    // Upstream #591: [0.57, 2.0]
    val above = LinearGradientMath.remapOutOfRangeLocations(horiz, doubleArrayOf(0.57, 2.0))!!
    assertEquals(57.0, above.startX, eps)
    assertEquals(50.0, above.startY, eps)
    assertEquals(200.0, above.endX, eps)
    assertEquals(50.0, above.endY, eps)
    assertEquals(0f, above.locations[0], 1e-6f)
    assertEquals(1f, above.locations[1], 1e-6f)

    // Upstream #543: [-0.5, 0.25, 1.5]
    val both = LinearGradientMath.remapOutOfRangeLocations(horiz, doubleArrayOf(-0.5, 0.25, 1.5))!!
    assertEquals(-50.0, both.startX, eps)
    assertEquals(150.0, both.endX, eps)
    assertEquals(0f, both.locations[0], 1e-6f)
    assertEquals(0.375f, both.locations[1], 1e-6f)
    assertEquals(1f, both.locations[2], 1e-6f)

    // Upstream #543 comment: [-0.0857, 0.8835]
    val neg = LinearGradientMath.remapOutOfRangeLocations(horiz, doubleArrayOf(-0.0857, 0.8835))!!
    assertEquals(-8.57, neg.startX, eps)
    assertEquals(88.35, neg.endX, eps)
    assertEquals(0f, neg.locations[0], 1e-6f)
    assertEquals(1f, neg.locations[1], 1e-6f)

    // Diagonal endpoints scale along both axes.
    val diag = GradientEndpoints(0.0, 0.0, 200.0, 100.0)
    val remappedDiag = LinearGradientMath.remapOutOfRangeLocations(diag, doubleArrayOf(-0.5, 1.5))!!
    assertEquals(-100.0, remappedDiag.startX, eps)
    assertEquals(-50.0, remappedDiag.startY, eps)
    assertEquals(300.0, remappedDiag.endX, eps)
    assertEquals(150.0, remappedDiag.endY, eps)
  }
}
