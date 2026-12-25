package com.margelo.nitro.nitrolineargradient

import android.content.Context
import android.graphics.Color
import androidx.annotation.ColorInt
import com.facebook.react.bridge.ColorPropConverter

internal object ColorResolver {
  /**
   * Converts a JS unsigned 32-bit ARGB number (`0x00000000`..`0xFFFFFFFF`) to a signed Android
   * `@ColorInt` without JVM `Double.toInt()` clamping values >= `0x80000000` to `Int.MAX_VALUE`.
   */
  @ColorInt
  fun argbDoubleToColorInt(argb: Double): Int {
    return if (!argb.isFinite()) {
      Color.TRANSPARENT
    } else {
      argb.toLong().toInt()
    }
  }

  @ColorInt
  fun resolveColor(context: Context, color: GradientColor): Int {
    color.argb?.let { argb ->
      return argbDoubleToColorInt(argb)
    }

    val resourcePaths = color.resourcePaths
    if (!resourcePaths.isNullOrEmpty()) {
      for (path in resourcePaths) {
        val resolved =
          try {
            ColorPropConverter.resolveResourcePath(context, path)
          } catch (_: Exception) {
            null
          }
        if (resolved != null) {
          return resolved
        }
      }
    }

    return Color.TRANSPARENT
  }

  fun resolveColors(context: Context, colors: Array<GradientColor>): IntArray {
    return IntArray(colors.size) { index ->
      resolveColor(context, colors[index])
    }
  }

  fun hasResourceColors(colors: Array<GradientColor>): Boolean {
    return colors.any { it.argb == null && !it.resourcePaths.isNullOrEmpty() }
  }

  fun colorsEqual(a: Array<GradientColor>, b: Array<GradientColor>): Boolean {
    if (a === b) return true
    if (a.size != b.size) return false
    for (i in a.indices) {
      val ca = a[i]
      val cb = b[i]
      if (ca === cb) continue
      if (
        !nullableDoubleEqual(ca.argb, cb.argb) ||
        !nullableStringArraysEqual(ca.semantic, cb.semantic) ||
        !nullableStringArraysEqual(ca.resourcePaths, cb.resourcePaths) ||
        ca.dynamic != cb.dynamic
      ) {
        return false
      }
    }
    return true
  }

  private fun nullableDoubleEqual(a: Double?, b: Double?): Boolean {
    if (a == null && b == null) return true
    if (a == null || b == null) return false
    return a == b || (a.isNaN() && b.isNaN())
  }

  private fun nullableStringArraysEqual(a: Array<String>?, b: Array<String>?): Boolean {
    if (a === b) return true
    if (a == null || b == null) return false
    return a.contentEquals(b)
  }
}
