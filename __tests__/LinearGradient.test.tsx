import React, { createRef, type ReactElement, type Ref } from 'react';
import {
  I18nManager,
  Platform,
  StyleSheet,
  type ColorValue,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { getHostComponent } from 'react-native-nitro-modules';

import generatedConfig from '../nitrogen/generated/shared/json/NitroLinearGradientConfig.json';

const mockHookState = {
  refs: [] as Array<{ current: unknown }>,
  memos: [] as Array<{ deps: unknown[]; value: unknown }>,
  refCursor: 0,
  memoCursor: 0,
};

const resetHooks = (): void => {
  mockHookState.refs = [];
  mockHookState.memos = [];
  mockHookState.refCursor = 0;
  mockHookState.memoCursor = 0;
};

const areDepsEqual = (prev: unknown[], next: unknown[]): boolean =>
  prev.length === next.length &&
  prev.every((value, index) => Object.is(value, next[index]));

jest.mock('react', () => {
  const actual = jest.requireActual<typeof import('react')>('react');
  return {
    ...actual,
    useMemo: (factory: () => unknown, deps: unknown[]) => {
      const index = mockHookState.memoCursor;
      mockHookState.memoCursor += 1;
      const existing = mockHookState.memos[index];
      if (existing && areDepsEqual(existing.deps, deps)) {
        return existing.value;
      }
      const value = factory();
      mockHookState.memos[index] = { deps, value };
      return value;
    },
    useRef: (initialValue: unknown) => {
      const index = mockHookState.refCursor;
      mockHookState.refCursor += 1;
      if (index >= mockHookState.refs.length) {
        mockHookState.refs.push({ current: initialValue });
      }
      return mockHookState.refs[index];
    },
  };
});

jest.mock('react-native', () => {
  function flattenStyle(style: unknown): Record<string, unknown> | undefined {
    if (style === null || typeof style !== 'object') {
      return undefined;
    }
    if (!Array.isArray(style)) {
      return style as Record<string, unknown>;
    }
    const result: Record<string, unknown> = {};
    for (const entry of style) {
      const flattened = flattenStyle(entry);
      if (flattened) {
        Object.assign(result, flattened);
      }
    }
    return result;
  }

  return {
    I18nManager: { isRTL: false },
    Platform: { OS: 'ios' },
    StyleSheet: {
      absoluteFill: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
      },
      flatten: flattenStyle,
    },
    View: 'MockView',
    processColor: (color: unknown) => {
      if (typeof color !== 'string' && typeof color !== 'number') {
        return undefined;
      }
      const normalizeRnColor = require('@react-native/normalize-colors');
      const normalized: number | null = normalizeRnColor(color);
      if (normalized === null || normalized === undefined) {
        return undefined;
      }
      // eslint-disable-next-line no-bitwise
      return ((normalized << 24) | (normalized >>> 8)) >>> 0;
    },
  };
});

jest.mock('react-native-nitro-modules', () => ({
  getHostComponent: jest.fn(() => 'MockNitroLinearGradient'),
}));

import * as PackageIndex from '../src/index';
import DefaultLinearGradient, {
  LinearGradient,
  NITRO_LINEAR_GRADIENT_CONFIG,
  type LinearGradientProps,
} from '../src/LinearGradient';

type ForwardRefComponent<P> = {
  render: (props: P, ref: Ref<unknown>) => ReactElement;
};

const renderGradient = (
  props: LinearGradientProps,
  ref: Ref<unknown> = null,
  preserveHooks = false,
): ReactElement<Record<string, unknown>> => {
  if (preserveHooks) {
    mockHookState.refCursor = 0;
    mockHookState.memoCursor = 0;
  } else {
    resetHooks();
  }
  return (
    LinearGradient as unknown as ForwardRefComponent<LinearGradientProps>
  ).render(props, ref) as ReactElement<Record<string, unknown>>;
};

const setPlatformOS = (os: 'ios' | 'android'): void => {
  (Platform as { OS: string }).OS = os;
};

const mockGetHostComponent = getHostComponent as jest.Mock;
const mockNativeComponent = 'MockNitroLinearGradient';

describe('LinearGradient', () => {
  let warnSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    setPlatformOS('ios');
    (I18nManager as { isRTL: boolean }).isRTL = false;
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it('matches generated NitroLinearGradientConfig.json and clones validAttributes', () => {
    expect(NITRO_LINEAR_GRADIENT_CONFIG).toEqual(generatedConfig);
    expect(mockGetHostComponent).toHaveBeenCalledTimes(1);

    const [componentName, getConfig] = mockGetHostComponent.mock.calls[0];
    expect(componentName).toBe('NitroLinearGradient');

    const configInstance = getConfig() as typeof NITRO_LINEAR_GRADIENT_CONFIG;
    expect(configInstance).toEqual(generatedConfig);
    expect(configInstance.validAttributes).not.toBe(
      NITRO_LINEAR_GRADIENT_CONFIG.validAttributes,
    );

    const mutableAttrs = configInstance.validAttributes as Record<
      string,
      boolean
    >;
    mutableAttrs.colors = false;
    expect(NITRO_LINEAR_GRADIENT_CONFIG.validAttributes.colors).toBe(true);
  });

  it('exposes matching named and default exports without leaking config', () => {
    expect(LinearGradient).toBe(DefaultLinearGradient);
    expect(PackageIndex.LinearGradient).toBe(LinearGradient);
    expect(PackageIndex.default).toBe(LinearGradient);
    expect('NITRO_LINEAR_GRADIENT_CONFIG' in PackageIndex).toBe(false);
  });

  it('provides a working jest mock for default, named, and CommonJS imports', () => {
    const mockModule = require('../jest/linear-gradient-mock');
    expect(mockModule.__esModule).toBe(true);
    expect(mockModule.default).toBe(mockModule);
    expect(mockModule.LinearGradient).toBe(mockModule);

    const child = React.createElement('Child', null, 'hello');
    const style = { flex: 1 };
    const rendered = mockModule.LinearGradient({
      testID: 'gradient-mock',
      style,
      colors: ['#000', '#fff'],
      children: child,
    });

    expect(rendered.type).toBe('LinearGradient');
    expect(rendered.props.testID).toBe('gradient-mock');
    expect(rendered.props.style).toBe(style);
    expect(rendered.props.colors).toEqual(['#000', '#fff']);
    expect(rendered.props.children).toBe(child);
  });

  it('applies default gradient props when optional props are omitted', () => {
    const element = renderGradient({
      colors: ['#ff0000', '#0000ff'],
    });

    expect(element.type).toBe('MockView');
    const [nativeElement] = element.props.children as [
      ReactElement<Record<string, unknown>>,
      unknown,
    ];
    expect(nativeElement.type).toBe(mockNativeComponent);
    expect(nativeElement.props.colors).toEqual([
      { argb: 0xffff0000 },
      { argb: 0xff0000ff },
    ]);
    expect(nativeElement.props.startPoint).toEqual({ x: 0.5, y: 0.0 });
    expect(nativeElement.props.endPoint).toEqual({ x: 0.5, y: 1.0 });
    expect(nativeElement.props.useAngle).toBe(false);
    expect(nativeElement.props.angleCenter).toEqual({ x: 0.5, y: 0.5 });
    expect(nativeElement.props.angle).toBe(45);
    expect(nativeElement.props.locations).toEqual([]);
  });

  it('handles locations matching, slicing, mismatch warning, omission, and non-array colors', () => {
    const getNative = (el: ReactElement<Record<string, unknown>>) =>
      (
        el.props.children as [ReactElement<Record<string, unknown>>, unknown]
      )[0];

    const matched = getNative(
      renderGradient({
        colors: ['#ff0000', '#00ff00', '#0000ff'],
        locations: [0, 0.5, 1],
      }),
    );
    expect(matched.props.locations).toEqual([0, 0.5, 1]);
    expect(warnSpy).not.toHaveBeenCalled();

    const sliced = getNative(
      renderGradient({
        colors: ['#ff0000', '#0000ff'],
        locations: [0, 0.5, 1],
      }),
    );
    expect(sliced.props.locations).toEqual([0, 0.5]);
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('arrays of the same length'),
    );

    const omitted = getNative(
      renderGradient({
        colors: ['#ff0000', '#0000ff'],
      }),
    );
    expect(omitted.props.locations).toEqual([]);

    const omittedAgain = getNative(
      renderGradient({
        colors: ['#ff0000', '#0000ff'],
      }),
    );
    expect(omittedAgain.props.locations).toBe(omitted.props.locations);

    const nonArrayColors = getNative(
      renderGradient({
        colors: '#ff0000' as unknown as ColorValue[],
        locations: [0, 1],
      }),
    );
    expect(nonArrayColors.props.locations).toEqual([]);
    expect(errorSpy).toHaveBeenCalledTimes(1);
  });

  it('converts deprecated tuple points and warns once per prop name', () => {
    const getNative = (el: ReactElement<Record<string, unknown>>) =>
      (
        el.props.children as [ReactElement<Record<string, unknown>>, unknown]
      )[0];

    const first = getNative(
      renderGradient({
        colors: ['#ff0000', '#0000ff'],
        start: [0, 0.25] as unknown as LinearGradientProps['start'],
        end: [1, 0.75] as unknown as LinearGradientProps['end'],
        angleCenter: [
          0.2, 0.8,
        ] as unknown as LinearGradientProps['angleCenter'],
      }),
    );

    expect(first.props.startPoint).toEqual({ x: 0, y: 0.25 });
    expect(first.props.endPoint).toEqual({ x: 1, y: 0.75 });
    expect(first.props.angleCenter).toEqual({ x: 0.2, y: 0.8 });
    expect(warnSpy).toHaveBeenCalledTimes(3);

    warnSpy.mockClear();
    const second = getNative(
      renderGradient({
        colors: ['#ff0000', '#0000ff'],
        start: [0.1, 0.9] as unknown as LinearGradientProps['start'],
      }),
    );
    expect(second.props.startPoint).toEqual({ x: 0.1, y: 0.9 });
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('wraps Android gradients in View and computes borderRadii with inset subtraction and sanitization', () => {
    setPlatformOS('android');
    const child = React.createElement('Text', null, 'Android');

    const uniform = renderGradient({
      colors: ['#ff0000', '#0000ff'],
      testID: 'android-gradient',
      style: { borderRadius: 12 },
      children: child,
    });
    expect(uniform.type).toBe('MockView');
    expect(uniform.props.testID).toBe('android-gradient');
    expect(uniform.props.style).toEqual({ borderRadius: 12 });

    const [uniformNative, uniformChild] = uniform.props.children as [
      ReactElement<Record<string, unknown>>,
      ReactElement,
    ];
    expect(uniformNative.type).toBe(mockNativeComponent);
    expect(uniformNative.props.style).toBe(StyleSheet.absoluteFill);
    expect(uniformNative.props.borderRadii).toEqual([
      12, 12, 12, 12, 12, 12, 12, 12,
    ]);
    expect(uniformChild).toBe(child);

    const perCornerStyle: StyleProp<ViewStyle> = [
      {
        borderRadius: 10,
        borderWidth: 2,
      },
      {
        borderTopLeftRadius: 20,
        borderBottomRightRadius: 1,
        borderTopWidth: 4,
        borderLeftWidth: 6,
      },
    ];
    const perCorner = renderGradient({
      colors: ['#ff0000', '#0000ff'],
      style: perCornerStyle,
    });
    const [perCornerNative] = perCorner.props.children as [
      ReactElement<Record<string, unknown>>,
      unknown,
    ];
    expect(perCornerNative.props.borderRadii).toEqual([
      14, // TLx: 20 - 6
      16, // TLy: 20 - 4
      8, // TRx: 10 - 2
      6, // TRy: 10 - 4
      0, // BRx: max(0, 1 - 2)
      0, // BRy: max(0, 1 - 2)
      4, // BLx: 10 - 6
      8, // BLy: 10 - 2
    ]);

    const sanitized = renderGradient({
      colors: ['#ff0000', '#0000ff'],
      style: {
        borderRadius: Number.POSITIVE_INFINITY,
        borderTopLeftRadius: -8,
        borderTopRightRadius: Number.NaN,
        borderBottomRightRadius: 6,
        borderBottomWidth: -3,
        borderRightWidth: Number.NaN,
      },
    });
    const [sanitizedNative] = sanitized.props.children as [
      ReactElement<Record<string, unknown>>,
      unknown,
    ];
    expect(sanitizedNative.props.borderRadii).toEqual([0, 0, 0, 0, 6, 6, 0, 0]);

    const allZero = renderGradient({
      colors: ['#ff0000', '#0000ff'],
      style: { borderRadius: 4, borderWidth: 4 },
    });
    const [allZeroNative] = allZero.props.children as [
      ReactElement<Record<string, unknown>>,
      unknown,
    ];
    expect(allZeroNative.props.borderRadii).toEqual([]);
  });

  it('resolves logical corner radii and border widths for LTR, style direction RTL, and I18nManager RTL', () => {
    const getNative = (el: ReactElement<Record<string, unknown>>) =>
      (
        el.props.children as [ReactElement<Record<string, unknown>>, unknown]
      )[0];

    setPlatformOS('android');
    const ltr = getNative(
      renderGradient({
        colors: ['#ff0000', '#0000ff'],
        style: {
          borderRadius: 4,
          borderTopStartRadius: 32,
          borderTopEndRadius: 8,
          borderBottomEndRadius: 28,
          borderBottomStartRadius: 6,
          borderWidth: 2,
          borderStartWidth: 6,
          borderEndWidth: 4,
        },
      }),
    );
    expect(ltr.props.borderRadii).toEqual([
      26, // TLx: 32 - 6 (startWidth)
      30, // TLy: 32 - 2 (topWidth)
      4, // TRx: 8 - 4 (endWidth)
      6, // TRy: 8 - 2 (topWidth)
      24, // BRx: 28 - 4 (endWidth)
      26, // BRy: 28 - 2 (bottomWidth)
      0, // BLx: max(0, 6 - 6)
      4, // BLy: 6 - 2 (bottomWidth)
    ]);

    const rtlStyle = getNative(
      renderGradient({
        colors: ['#ff0000', '#0000ff'],
        style: {
          direction: 'rtl',
          borderTopStartRadius: 32,
          borderTopEndRadius: 8,
          borderBottomEndRadius: 28,
          borderBottomStartRadius: 6,
          borderWidth: 2,
          borderStartWidth: 6,
          borderEndWidth: 4,
        },
      }),
    );
    expect(rtlStyle.props.borderRadii).toEqual([
      4, // TLx: topEnd(8) - endWidth(4)
      6, // TLy: topEnd(8) - topWidth(2)
      26, // TRx: topStart(32) - startWidth(6)
      30, // TRy: topStart(32) - topWidth(2)
      0, // BRx: max(0, bottomStart(6) - startWidth(6))
      4, // BRy: bottomStart(6) - bottomWidth(2)
      24, // BLx: bottomEnd(28) - endWidth(4)
      26, // BLy: bottomEnd(28) - bottomWidth(2)
    ]);

    // Precedence: startStart > topStart > topLeft > borderRadius; I18nManager.isRTL overridden by direction: 'ltr'
    (I18nManager as { isRTL: boolean }).isRTL = true;
    const managerRtl = getNative(
      renderGradient({
        colors: ['#ff0000', '#0000ff'],
        style: {
          borderRadius: 4,
          borderTopLeftRadius: 10,
          borderTopStartRadius: 20,
          borderStartStartRadius: 30,
          borderEndEndRadius: 14,
        },
      }),
    );
    expect(managerRtl.props.borderRadii).toEqual([
      4,
      4, // TL falls back to uniform borderRadius(4)
      30,
      30, // TR gets startStart(30) > topStart(20) > topLeft(10)
      4,
      4, // BR falls back to uniform borderRadius(4)
      14,
      14, // BL gets endEnd(14)
    ]);

    setPlatformOS('ios');
    const iosRtl = getNative(
      renderGradient({
        colors: ['#ff0000', '#0000ff'],
        style: {
          borderTopStartRadius: 32,
          borderBottomEndRadius: 28,
          borderWidth: 2,
          borderStartWidth: 6,
        },
      }),
    );
    expect(iosRtl.props.style).toEqual([
      StyleSheet.absoluteFill,
      {
        borderTopLeftRadius: 0,
        borderTopRightRadius: 26,
        borderBottomRightRadius: 0,
        borderBottomLeftRadius: 26,
        overflow: 'hidden',
      },
    ]);

    const iosOverrideLtr = getNative(
      renderGradient({
        colors: ['#ff0000', '#0000ff'],
        style: {
          direction: 'ltr',
          borderTopStartRadius: 32,
        },
      }),
    );
    expect(iosOverrideLtr.props.style).toEqual([
      StyleSheet.absoluteFill,
      {
        borderTopLeftRadius: 32,
        borderTopRightRadius: 0,
        borderBottomRightRadius: 0,
        borderBottomLeftRadius: 0,
        overflow: 'hidden',
      },
    ]);
  });

  it('wraps iOS gradients in View above children and mirrors corner radii without borderRadii prop', () => {
    setPlatformOS('ios');
    const child = React.createElement('Text', null, 'iOS');
    const style = { borderRadius: 16, borderWidth: 2 };

    const element = renderGradient({
      colors: ['#ff0000', '#0000ff'],
      testID: 'ios-gradient',
      style,
      children: child,
    });

    expect(element.type).toBe('MockView');
    expect(element.props.testID).toBe('ios-gradient');
    expect(element.props.style).toBe(style);

    const [iosNative, iosChild] = element.props.children as [
      ReactElement<Record<string, unknown>>,
      ReactElement,
    ];
    expect(iosNative.type).toBe(mockNativeComponent);
    expect(iosNative.props.style).toEqual([
      StyleSheet.absoluteFill,
      {
        borderTopLeftRadius: 14,
        borderTopRightRadius: 14,
        borderBottomRightRadius: 14,
        borderBottomLeftRadius: 14,
        overflow: 'hidden',
      },
    ]);
    expect(iosChild).toBe(child);
    expect('borderRadii' in iosNative.props).toBe(false);
  });

  it('forwards refs to the host View on Android and iOS', () => {
    const androidRef = createRef<unknown>();
    setPlatformOS('android');
    const androidElement = renderGradient(
      { colors: ['#ff0000', '#0000ff'] },
      androidRef,
    );
    const [androidNative] = androidElement.props.children as [
      ReactElement<Record<string, unknown>>,
      unknown,
    ];
    expect(androidElement.type).toBe('MockView');
    expect(androidElement.props.ref).toBe(androidRef);
    expect(androidNative.props.ref).toBeUndefined();

    const iosRef = createRef<unknown>();
    setPlatformOS('ios');
    const iosElement = renderGradient(
      { colors: ['#ff0000', '#0000ff'] },
      iosRef,
    );
    const [iosNative] = iosElement.props.children as [
      ReactElement<Record<string, unknown>>,
      unknown,
    ];
    expect(iosElement.type).toBe('MockView');
    expect(iosElement.props.ref).toBe(iosRef);
    expect(iosNative.props.ref).toBeUndefined();
  });

  it('stabilizes normalized color, location, and borderRadii references across inline array re-renders', () => {
    setPlatformOS('android');
    const getNative = (el: ReactElement<Record<string, unknown>>) =>
      (
        el.props.children as [ReactElement<Record<string, unknown>>, unknown]
      )[0];

    const first = getNative(
      renderGradient({
        colors: ['#ff0000', '#0000ff'],
        locations: [0, 1],
        style: [{ borderRadius: 12 }, { borderWidth: 2 }],
      }),
    );

    const sameValues = getNative(
      renderGradient(
        {
          colors: ['#ff0000', '#0000ff'],
          locations: [0, 1],
          style: [{ borderRadius: 12 }, { borderWidth: 2 }],
        },
        null,
        true,
      ),
    );
    expect(sameValues.props.colors).toBe(first.props.colors);
    expect(sameValues.props.locations).toBe(first.props.locations);
    expect(sameValues.props.borderRadii).toBe(first.props.borderRadii);

    const changedValues = getNative(
      renderGradient(
        {
          colors: ['#00ff00', '#0000ff'],
          locations: [0.2, 1],
          style: [{ borderRadius: 16 }, { borderWidth: 2 }],
        },
        null,
        true,
      ),
    );
    expect(changedValues.props.colors).not.toBe(first.props.colors);
    expect(changedValues.props.locations).not.toBe(first.props.locations);
    expect(changedValues.props.borderRadii).not.toBe(first.props.borderRadii);

    setPlatformOS('ios');
    const iosFirst = getNative(
      renderGradient({
        colors: ['#ff0000', '#0000ff'],
        style: [{ borderRadius: 12 }, { borderWidth: 2 }],
      }),
    );
    const iosSame = getNative(
      renderGradient(
        {
          colors: ['#ff0000', '#0000ff'],
          style: [{ borderRadius: 12 }, { borderWidth: 2 }],
        },
        null,
        true,
      ),
    );
    expect(iosSame.props.colors).toBe(iosFirst.props.colors);
    expect(iosSame.props.style).toBe(iosFirst.props.style);
  });
});
