import UIKit

enum ColorResolver {
  private static let int64MinAsDouble: Double = -0x1p63
  private static let int64UpperBoundExclusive: Double = 0x1p63

  static func resolve(_ color: GradientColor) -> UIColor {
    if let argb = color.argb {
      return uiColor(fromARGB: argb)
    }
    if let semantic = color.semantic {
      return uiColor(fromSemanticNames: semantic)
    }
    if let dynamic = color.dynamic {
      return uiColor(fromDynamic: dynamic)
    }
    return .clear
  }

  static func uiColor(fromARGB value: Double) -> UIColor {
    guard value.isFinite, value >= int64MinAsDouble, value < int64UpperBoundExclusive else {
      return .clear
    }
    let bits = UInt32(truncatingIfNeeded: Int64(value))
    let alpha = CGFloat((bits >> 24) & 0xFF) / 255.0
    let red = CGFloat((bits >> 16) & 0xFF) / 255.0
    let green = CGFloat((bits >> 8) & 0xFF) / 255.0
    let blue = CGFloat(bits & 0xFF) / 255.0
    return UIColor(red: red, green: green, blue: blue, alpha: alpha)
  }

  static func uiColor(fromDynamic dynamic: DynamicColorSpec) -> UIColor {
    let lightColor = uiColor(fromARGB: dynamic.light)
    let darkColor = uiColor(fromARGB: dynamic.dark)
    let highContrastLightColor = dynamic.highContrastLight.map(uiColor(fromARGB:))
    let highContrastDarkColor = dynamic.highContrastDark.map(uiColor(fromARGB:))

    return UIColor { traits in
      if traits.userInterfaceStyle == .dark {
        if traits.accessibilityContrast == .high, let highContrastDarkColor {
          return highContrastDarkColor
        }
        return darkColor
      } else {
        if traits.accessibilityContrast == .high, let highContrastLightColor {
          return highContrastLightColor
        }
        return lightColor
      }
    }
  }

  static func uiColor(fromSemanticNames names: [String]) -> UIColor {
    for name in names {
      if let assetColor = UIColor(named: name) {
        return assetColor
      }
      if let systemColor = systemSemanticColor(named: name) {
        return systemColor
      }
    }
    return .clear
  }

  /// Matches React Native 0.84.1's `RCTPlatformColorUtils.mm` semantic color allowlist
  /// (accepting both Swift names like `"label"` and Obj-C names like `"labelColor"`).
  private static func systemSemanticColor(named name: String) -> UIColor? {
    let key: String
    if name.hasSuffix("Color") {
      key = String(name.dropLast("Color".count))
    } else {
      key = name
    }

    switch key {
    // Label colors
    case "label": return .label
    case "secondaryLabel": return .secondaryLabel
    case "tertiaryLabel": return .tertiaryLabel
    case "quaternaryLabel": return .quaternaryLabel
    // Fill colors
    case "systemFill": return .systemFill
    case "secondarySystemFill": return .secondarySystemFill
    case "tertiarySystemFill": return .tertiarySystemFill
    case "quaternarySystemFill": return .quaternarySystemFill
    // Text colors
    case "placeholderText": return .placeholderText
    // Standard content background colors
    case "systemBackground": return .systemBackground
    case "secondarySystemBackground": return .secondarySystemBackground
    case "tertiarySystemBackground": return .tertiarySystemBackground
    // Grouped content background colors
    case "systemGroupedBackground": return .systemGroupedBackground
    case "secondarySystemGroupedBackground": return .secondarySystemGroupedBackground
    case "tertiarySystemGroupedBackground": return .tertiarySystemGroupedBackground
    // Separator colors
    case "separator": return .separator
    case "opaqueSeparator": return .opaqueSeparator
    // Link color
    case "link": return .link
    // Nonadaptable colors
    case "darkText": return .darkText
    case "lightText": return .lightText
    // Adaptable standard colors
    case "systemBlue": return .systemBlue
    case "systemBrown": return .systemBrown
    case "systemCyan": return .systemCyan
    case "systemGreen": return .systemGreen
    case "systemIndigo": return .systemIndigo
    case "systemMint": return .systemMint
    case "systemOrange": return .systemOrange
    case "systemPink": return .systemPink
    case "systemPurple": return .systemPurple
    case "systemRed": return .systemRed
    case "systemTeal": return .systemTeal
    case "systemYellow": return .systemYellow
    // Adaptable gray colors
    case "systemGray": return .systemGray
    case "systemGray2": return .systemGray2
    case "systemGray3": return .systemGray3
    case "systemGray4": return .systemGray4
    case "systemGray5": return .systemGray5
    case "systemGray6": return .systemGray6
    // Transparent color
    case "clear": return .clear
    default: return nil
    }
  }

  static func areEqual(_ lhs: [GradientColor], _ rhs: [GradientColor]) -> Bool {
    guard lhs.count == rhs.count else { return false }
    for (left, right) in zip(lhs, rhs) where !areEqual(left, right) {
      return false
    }
    return true
  }

  static func areEqual(_ lhs: GradientColor, _ rhs: GradientColor) -> Bool {
    return lhs.argb == rhs.argb
      && lhs.semantic == rhs.semantic
      && lhs.resourcePaths == rhs.resourcePaths
      && areEqual(lhs.dynamic, rhs.dynamic)
  }

  private static func areEqual(_ lhs: DynamicColorSpec?, _ rhs: DynamicColorSpec?) -> Bool {
    switch (lhs, rhs) {
    case (nil, nil):
      return true
    case let (left?, right?):
      return left.light == right.light
        && left.dark == right.dark
        && left.highContrastLight == right.highContrastLight
        && left.highContrastDark == right.highContrastDark
    default:
      return false
    }
  }
}
