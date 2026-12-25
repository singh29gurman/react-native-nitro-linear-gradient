import type { ColorValue } from 'react-native';

import { normalizeColor, normalizeColors } from '../src/colors';

let mockPlatformOS: 'ios' | 'android' = 'ios';

const mockProcessColor = jest.fn((color: unknown): unknown => {
  if (color === undefined || color === null) {
    return color;
  }

  if (typeof color === 'object') {
    const obj = color as Record<string, unknown>;
    if ('semantic' in obj || 'resource_paths' in obj) {
      return obj;
    }
    if ('dynamic' in obj && typeof obj.dynamic === 'object' && obj.dynamic) {
      const dynamic = obj.dynamic as Record<string, unknown>;
      return {
        dynamic: {
          light: mockProcessColor(dynamic.light),
          dark: mockProcessColor(dynamic.dark),
          highContrastLight: mockProcessColor(dynamic.highContrastLight),
          highContrastDark: mockProcessColor(dynamic.highContrastDark),
        },
      };
    }
    return null;
  }

  if (typeof color !== 'string' && typeof color !== 'number') {
    return undefined;
  }

  const normalizeRnColor = require('@react-native/normalize-colors');
  const normalized: number | null = normalizeRnColor(color);
  if (normalized === null || normalized === undefined) {
    return undefined;
  }

  // eslint-disable-next-line no-bitwise
  const argb = ((normalized << 24) | (normalized >>> 8)) >>> 0;
  if (mockPlatformOS === 'android') {
    // Match React Native Android's signed 32-bit int output.
    // eslint-disable-next-line no-bitwise
    return argb | 0;
  }
  return argb;
});

jest.mock('react-native', () => ({
  processColor: (color: unknown) => mockProcessColor(color),
}));

describe('colors normalization', () => {
  let warnSpy: jest.SpyInstance;
  let errorSpy: jest.SpyInstance;

  beforeEach(() => {
    mockPlatformOS = 'ios';
    mockProcessColor.mockClear();
    warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
    errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    warnSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it('normalizes hex, rgb, rgba, hsl, named, and transparent colors', () => {
    expect(normalizeColor('#ff0000')).toEqual({ argb: 0xffff0000 });
    expect(normalizeColor('#0f0')).toEqual({ argb: 0xff00ff00 });
    expect(normalizeColor('#0000ff80')).toEqual({ argb: 0x800000ff });
    expect(normalizeColor('rgb(255, 0, 128)')).toEqual({ argb: 0xffff0080 });
    expect(normalizeColor('rgba(255, 0, 128, 0.5)')).toEqual({
      argb: 0x80ff0080,
    });
    expect(normalizeColor('hsl(120, 100%, 50%)')).toEqual({ argb: 0xff00ff00 });
    expect(normalizeColor('rebeccapurple')).toEqual({ argb: 0xff663399 });
    expect(normalizeColor('transparent')).toEqual({ argb: 0x00000000 });
  });

  it('keeps opaque alpha=1.0 colors as unsigned 32-bit integers on Android', () => {
    mockPlatformOS = 'android';

    // Signed 32-bit Android processColor() returns -1 for #ffffff and -16777216 for #000000.
    expect(normalizeColor('#ffffff')).toEqual({ argb: 0xffffffff });
    expect(normalizeColor('rgba(0, 0, 0, 1.0)')).toEqual({ argb: 0xff000000 });
    expect(normalizeColor('#ff0000')).toEqual({ argb: 0xffff0000 });
  });

  it('returns transparent and warns in __DEV__ for invalid color strings', () => {
    expect(normalizeColor('not-a-real-color')).toEqual({ argb: 0 });
    expect(warnSpy).toHaveBeenCalledTimes(1);
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('unable to normalize color value'),
    );
  });

  it('preserves iOS PlatformColor semantic arrays', () => {
    const color = {
      semantic: ['systemBlueColor', 'labelColor'],
    } as unknown as ColorValue;

    expect(normalizeColor(color)).toEqual({
      semantic: ['systemBlueColor', 'labelColor'],
    });
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('maps Android PlatformColor resource_paths to resourcePaths', () => {
    mockPlatformOS = 'android';
    const color = {
      resource_paths: ['@android:color/holo_blue_bright'],
    } as unknown as ColorValue;

    expect(normalizeColor(color)).toEqual({
      resourcePaths: ['@android:color/holo_blue_bright'],
    });
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('does not double-rotate numeric DynamicColorIOS sub-values through processColor', () => {
    const dynamicInput = {
      dynamic: {
        light: 0xff112233,
        dark: -1, // signed 0xffffffff
        highContrastLight: 0xff445566,
        highContrastDark: 0xff778899,
      },
    } as unknown as ColorValue;

    // Simulate iOS processColor returning already-converted numeric ARGB values.
    mockProcessColor.mockImplementationOnce(() => dynamicInput);

    expect(normalizeColor(dynamicInput)).toEqual({
      dynamic: {
        light: 0xff112233,
        dark: 0xffffffff,
        highContrastLight: 0xff445566,
        highContrastDark: 0xff778899,
      },
    });
    expect(mockProcessColor).toHaveBeenCalledTimes(1);
    expect(mockProcessColor).toHaveBeenCalledWith(dynamicInput);
    expect(warnSpy).not.toHaveBeenCalled();
  });

  it('resolves non-numeric DynamicColorIOS sub-values through processColor', () => {
    const dynamicInput = {
      dynamic: {
        light: '#ff0000',
        dark: '#0000ff',
      },
    } as unknown as ColorValue;

    expect(normalizeColor(dynamicInput)).toEqual({
      dynamic: {
        light: 0xffff0000,
        dark: 0xff0000ff,
      },
    });
  });

  it('falls back to transparent and warns when dynamic light or dark is invalid', () => {
    const invalidDynamic = {
      dynamic: {
        light: '#ff0000',
        dark: 'invalid-color',
      },
    } as unknown as ColorValue;

    expect(normalizeColor(invalidDynamic)).toEqual({ argb: 0 });
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining("requires valid 'light' and 'dark'"),
    );
  });

  it('guards against non-array colors input and logs an error', () => {
    expect(normalizeColors('#ff0000' as unknown as ColorValue[])).toEqual([]);
    expect(errorSpy).toHaveBeenCalledTimes(1);
    expect(errorSpy).toHaveBeenCalledWith(
      expect.stringContaining("'colors' prop must be an array"),
    );
  });

  it('warns when fewer than 2 colors are provided', () => {
    expect(normalizeColors([])).toEqual([]);
    expect(normalizeColors(['#ff0000'])).toEqual([{ argb: 0xffff0000 }]);
    expect(warnSpy).toHaveBeenCalledTimes(2);
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('at least 2 colors'),
    );
  });
});
