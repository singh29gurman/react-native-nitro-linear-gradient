import type {
  HybridView,
  HybridViewMethods,
  HybridViewProps,
} from 'react-native-nitro-modules';

export interface Point {
  x: number;
  y: number;
}

export interface DynamicColorSpec {
  light: number;
  dark: number;
  highContrastLight?: number;
  highContrastDark?: number;
}

export interface GradientColor {
  argb?: number;
  semantic?: string[];
  resourcePaths?: string[];
  dynamic?: DynamicColorSpec;
}

export interface LinearGradientViewProps extends HybridViewProps {
  colors: GradientColor[];
  locations?: number[];
  startPoint: Point;
  endPoint: Point;
  useAngle: boolean;
  angleCenter: Point;
  angle: number;
  borderRadii?: number[];
}

export interface LinearGradientViewMethods extends HybridViewMethods {}

export type NitroLinearGradient = HybridView<
  LinearGradientViewProps,
  LinearGradientViewMethods,
  { ios: 'swift'; android: 'kotlin' }
>;
