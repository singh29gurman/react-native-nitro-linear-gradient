package com.margelo.nitro.nitrolineargradient

import android.content.Context
import android.content.res.Configuration
import android.graphics.Canvas
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.RectF
import android.graphics.Shader
import android.view.View
import com.facebook.react.uimanager.PixelUtil

class LinearGradientView(context: Context) : View(context) {
  private val paint = Paint(Paint.ANTI_ALIAS_FLAG or Paint.DITHER_FLAG)
  private var borderPath: Path? = null
  private var borderRect: RectF? = null
  private var hasBorderRadius = false

  private var rawColors: Array<GradientColor> = emptyArray()
  private var resolvedColors: IntArray? = null
  private var hasResourceColors = false

  private var locationDoubles: DoubleArray? = null
  private var locationFloats: FloatArray? = null
  private var hasInvalidLocations = false

  private var startPointX = DEFAULT_START_X
  private var startPointY = DEFAULT_START_Y
  private var endPointX = DEFAULT_END_X
  private var endPointY = DEFAULT_END_Y
  private var useAngle = false
  private var angleCenterX = DEFAULT_ANGLE_CENTER_X
  private var angleCenterY = DEFAULT_ANGLE_CENTER_Y
  private var angle = DEFAULT_ANGLE

  private var borderRadiiPx: FloatArray? = null

  internal fun applyState(
    colors: Array<GradientColor>,
    colorsChanged: Boolean,
    locations: DoubleArray?,
    locationsChanged: Boolean,
    startPoint: Point,
    endPoint: Point,
    useAngle: Boolean,
    angleCenter: Point,
    angle: Double,
    borderRadii: DoubleArray?,
    borderRadiiChanged: Boolean,
  ) {
    if (colorsChanged) {
      rawColors = colors
      hasResourceColors = ColorResolver.hasResourceColors(colors)
      resolvedColors = ColorResolver.resolveColors(context, colors)
    }

    if (locationsChanged) {
      if (locations == null || locations.isEmpty()) {
        locationDoubles = null
        locationFloats = null
        hasInvalidLocations = false
      } else {
        val converted = convertLocations(locations)
        locationDoubles = if (converted != null) locations else null
        locationFloats = converted
        hasInvalidLocations = converted == null
      }
    }

    startPointX = startPoint.x
    startPointY = startPoint.y
    endPointX = endPoint.x
    endPointY = endPoint.y
    this.useAngle = useAngle
    angleCenterX = angleCenter.x
    angleCenterY = angleCenter.y
    this.angle = angle

    if (borderRadiiChanged) {
      borderRadiiPx = convertBorderRadii(borderRadii)
      updateBorderPath()
    }

    updateGradient()
  }

  internal fun reset() {
    rawColors = emptyArray()
    resolvedColors = null
    hasResourceColors = false
    locationDoubles = null
    locationFloats = null
    hasInvalidLocations = false
    startPointX = DEFAULT_START_X
    startPointY = DEFAULT_START_Y
    endPointX = DEFAULT_END_X
    endPointY = DEFAULT_END_Y
    useAngle = false
    angleCenterX = DEFAULT_ANGLE_CENTER_X
    angleCenterY = DEFAULT_ANGLE_CENTER_Y
    angle = DEFAULT_ANGLE
    borderRadiiPx = null
    hasBorderRadius = false
    borderPath?.reset()
    paint.shader = null
    invalidate()
  }

  override fun onSizeChanged(w: Int, h: Int, oldw: Int, oldh: Int) {
    super.onSizeChanged(w, h, oldw, oldh)
    if (w == oldw && h == oldh) {
      return
    }
    updateBorderPath()
    updateGradient()
  }

  override fun onConfigurationChanged(newConfig: Configuration) {
    super.onConfigurationChanged(newConfig)
    if (!hasResourceColors) {
      return
    }
    val reResolved = ColorResolver.resolveColors(context, rawColors)
    val previous = resolvedColors
    if (previous == null || !previous.contentEquals(reResolved)) {
      resolvedColors = reResolved
      updateGradient()
    }
  }

  override fun onDraw(canvas: Canvas) {
    super.onDraw(canvas)
    if (paint.shader == null || width <= 0 || height <= 0) {
      return
    }
    val path = borderPath
    if (hasBorderRadius && path != null) {
      canvas.drawPath(path, paint)
    } else {
      canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), paint)
    }
  }

  private fun updateGradient() {
    val w = width
    val h = height
    val colors = resolvedColors
    val locations = locationFloats

    if (
      w <= 0 ||
      h <= 0 ||
      colors == null ||
      colors.size < 2 ||
      hasInvalidLocations ||
      (locations != null && locations.size != colors.size)
    ) {
      clearShader()
      return
    }

    val endpoints =
      LinearGradientMath.calculateEndpoints(
        width = w.toDouble(),
        height = h.toDouble(),
        useAngle = useAngle,
        angleDegrees = angle,
        angleCenterX = angleCenterX,
        angleCenterY = angleCenterY,
        startPointX = startPointX,
        startPointY = startPointY,
        endPointX = endPointX,
        endPointY = endPointY,
      )
    if (endpoints == null) {
      clearShader()
      return
    }

    val remapped =
      locationDoubles?.let { LinearGradientMath.remapOutOfRangeLocations(endpoints, it) }
    val startX = (remapped?.startX ?: endpoints.startX).toFloat()
    val startY = (remapped?.startY ?: endpoints.startY).toFloat()
    val endX = (remapped?.endX ?: endpoints.endX).toFloat()
    val endY = (remapped?.endY ?: endpoints.endY).toFloat()
    val shaderLocations = remapped?.locations ?: locations
    if (!startX.isFinite() || !startY.isFinite() || !endX.isFinite() || !endY.isFinite()) {
      clearShader()
      return
    }

    paint.shader =
      LinearGradient(
        startX,
        startY,
        endX,
        endY,
        colors,
        shaderLocations,
        Shader.TileMode.CLAMP,
      )
    invalidate()
  }

  private fun clearShader() {
    if (paint.shader != null) {
      paint.shader = null
      invalidate()
    }
  }

  private fun updateBorderPath() {
    val radii = borderRadiiPx
    if (radii == null || width <= 0 || height <= 0) {
      hasBorderRadius = false
      return
    }
    val path = borderPath ?: Path().also { borderPath = it }
    val rect = borderRect ?: RectF().also { borderRect = it }
    path.reset()
    rect.set(0f, 0f, width.toFloat(), height.toFloat())
    path.addRoundRect(rect, radii, Path.Direction.CW)
    hasBorderRadius = true
  }

  private fun convertLocations(locations: DoubleArray): FloatArray? {
    val result = FloatArray(locations.size)
    for (i in locations.indices) {
      val value = locations[i]
      if (!value.isFinite()) {
        return null
      }
      val floatValue = value.toFloat()
      if (!floatValue.isFinite()) {
        return null
      }
      result[i] = floatValue
    }
    return result
  }

  private fun convertBorderRadii(borderRadii: DoubleArray?): FloatArray? {
    if (borderRadii == null || borderRadii.size != 8) {
      return null
    }
    val px = FloatArray(8)
    var hasPositive = false
    for (i in 0 until 8) {
      val raw = borderRadii[i]
      if (!raw.isFinite() || raw <= 0.0) {
        px[i] = 0f
        continue
      }
      val converted = PixelUtil.toPixelFromDIP(raw.toFloat())
      if (converted.isFinite() && converted > 0f) {
        px[i] = converted
        hasPositive = true
      } else {
        px[i] = 0f
      }
    }
    return if (hasPositive) px else null
  }

  internal companion object {
    const val DEFAULT_START_X = 0.5
    const val DEFAULT_START_Y = 0.0
    const val DEFAULT_END_X = 0.5
    const val DEFAULT_END_Y = 1.0
    const val DEFAULT_ANGLE_CENTER_X = 0.5
    const val DEFAULT_ANGLE_CENTER_Y = 0.5
    const val DEFAULT_ANGLE = 45.0
  }
}
