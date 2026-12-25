package com.margelo.nitro.nitrolineargradient

import android.content.Context
import android.view.View
import androidx.annotation.Keep
import com.facebook.proguard.annotations.DoNotStrip
import com.margelo.nitro.NitroModules
import com.margelo.nitro.views.RecyclableView

@DoNotStrip
@Keep
class HybridLinearGradientView @DoNotStrip @Keep constructor(
  context: Context,
) : HybridNitroLinearGradientSpec(), RecyclableView {
  @DoNotStrip
  @Keep
  constructor() : this(
    NitroModules.applicationContext
      ?: throw IllegalStateException(
        "NitroModules.applicationContext is null. Cannot instantiate HybridLinearGradientView without a Context.",
      ),
  )

  private val gradientView = LinearGradientView(context)
  override val view: View = gradientView

  private var _colors: Array<GradientColor> = emptyArray()
  private var _locations: DoubleArray? = null
  private var _startPoint: Point = DEFAULT_START_POINT
  private var _endPoint: Point = DEFAULT_END_POINT
  private var _useAngle: Boolean = false
  private var _angleCenter: Point = DEFAULT_ANGLE_CENTER
  private var _angle: Double = LinearGradientView.DEFAULT_ANGLE
  private var _borderRadii: DoubleArray? = null

  private var isInBatchUpdate = false
  private var isDirty = false
  private var isColorsDirty = false
  private var isLocationsDirty = false
  private var isBorderRadiiDirty = false

  override var colors: Array<GradientColor>
    get() = _colors
    set(value) {
      if (ColorResolver.colorsEqual(_colors, value)) return
      _colors = value
      isColorsDirty = true
      markDirty()
    }

  override var locations: DoubleArray?
    get() = _locations
    set(value) {
      if (nullableDoubleArraysEqual(_locations, value)) return
      _locations = value
      isLocationsDirty = true
      markDirty()
    }

  override var startPoint: Point
    get() = _startPoint
    set(value) {
      if (_startPoint == value) return
      _startPoint = value
      markDirty()
    }

  override var endPoint: Point
    get() = _endPoint
    set(value) {
      if (_endPoint == value) return
      _endPoint = value
      markDirty()
    }

  override var useAngle: Boolean
    get() = _useAngle
    set(value) {
      if (_useAngle == value) return
      _useAngle = value
      markDirty()
    }

  override var angleCenter: Point
    get() = _angleCenter
    set(value) {
      if (_angleCenter == value) return
      _angleCenter = value
      markDirty()
    }

  override var angle: Double
    get() = _angle
    set(value) {
      if (doubleEqual(_angle, value)) return
      _angle = value
      markDirty()
    }

  override var borderRadii: DoubleArray?
    get() = _borderRadii
    set(value) {
      if (nullableDoubleArraysEqual(_borderRadii, value)) return
      _borderRadii = value
      isBorderRadiiDirty = true
      markDirty()
    }

  override fun beforeUpdate() {
    isInBatchUpdate = true
  }

  override fun afterUpdate() {
    isInBatchUpdate = false
    flushUpdates()
  }

  override fun prepareForRecycle() {
    _colors = emptyArray()
    _locations = null
    _startPoint = DEFAULT_START_POINT
    _endPoint = DEFAULT_END_POINT
    _useAngle = false
    _angleCenter = DEFAULT_ANGLE_CENTER
    _angle = LinearGradientView.DEFAULT_ANGLE
    _borderRadii = null
    isInBatchUpdate = false
    isDirty = false
    isColorsDirty = false
    isLocationsDirty = false
    isBorderRadiiDirty = false
    gradientView.reset()
  }

  private fun markDirty() {
    isDirty = true
    if (!isInBatchUpdate) {
      flushUpdates()
    }
  }

  private fun flushUpdates() {
    if (!isDirty) return
    val colorsChanged = isColorsDirty
    val locationsChanged = isLocationsDirty
    val borderRadiiChanged = isBorderRadiiDirty
    isDirty = false
    isColorsDirty = false
    isLocationsDirty = false
    isBorderRadiiDirty = false
    gradientView.applyState(
      colors = _colors,
      colorsChanged = colorsChanged,
      locations = _locations,
      locationsChanged = locationsChanged,
      startPoint = _startPoint,
      endPoint = _endPoint,
      useAngle = _useAngle,
      angleCenter = _angleCenter,
      angle = _angle,
      borderRadii = _borderRadii,
      borderRadiiChanged = borderRadiiChanged,
    )
  }

  private fun nullableDoubleArraysEqual(a: DoubleArray?, b: DoubleArray?): Boolean {
    if (a === b) return true
    if (a == null || b == null) return false
    if (a.size != b.size) return false
    for (i in a.indices) {
      if (!doubleEqual(a[i], b[i])) return false
    }
    return true
  }

  private fun doubleEqual(a: Double, b: Double): Boolean {
    return a == b || (a.isNaN() && b.isNaN())
  }

  private companion object {
    val DEFAULT_START_POINT =
      Point(LinearGradientView.DEFAULT_START_X, LinearGradientView.DEFAULT_START_Y)
    val DEFAULT_END_POINT =
      Point(LinearGradientView.DEFAULT_END_X, LinearGradientView.DEFAULT_END_Y)
    val DEFAULT_ANGLE_CENTER =
      Point(LinearGradientView.DEFAULT_ANGLE_CENTER_X, LinearGradientView.DEFAULT_ANGLE_CENTER_Y)
  }
}
