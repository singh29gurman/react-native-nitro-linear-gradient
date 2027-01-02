import React, { useState } from 'react';
import {
  type ColorValue,
  DynamicColorIOS,
  Platform,
  PlatformColor,
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';

import LinearGradient from 'react-native-nitro-linear-gradient';

const LOCATION_PRESETS: ReadonlyArray<{
  label: string;
  locations: readonly number[] | undefined;
}> = [
  { label: 'undefined (even)', locations: undefined },
  { label: '[0, 0.2, 0.8]', locations: [0, 0.2, 0.8] },
  { label: '[0.4, 0.5, 0.6]', locations: [0.4, 0.5, 0.6] },
  { label: 'undefined (reset)', locations: undefined },
];

type BoundaryPreset = {
  label: string;
  colors: readonly ColorValue[];
  zeroBounds?: boolean;
};

const BOUNDARY_PRESETS: readonly BoundaryPreset[] = [
  { label: 'Normal (2 colors)', colors: ['#6366f1', '#22d3ee'] },
  { label: '0 colors ([])', colors: [] },
  { label: '1 color', colors: ['#10b981'] },
  { label: "Invalid ('not-a-color')", colors: ['not-a-color', '#10b981'] },
  {
    label: '0×0 bounds',
    colors: ['#6366f1', '#22d3ee'],
    zeroBounds: true,
  },
];

const PLATFORM_COLORS: readonly ColorValue[] = Platform.select<
  () => ColorValue[]
>({
  ios: () => [
    DynamicColorIOS({ light: '#1d4ed8', dark: '#60a5fa' }),
    PlatformColor('systemTealColor'),
  ],
  android: () => [
    PlatformColor('?attr/colorAccent'),
    PlatformColor('@android:color/holo_blue_bright'),
  ],
  default: () => ['#1d4ed8', '#14b8a6'],
})();

const EdgeCasesGradient = () => {
  const colorScheme = useColorScheme();
  const [locationIndex, setLocationIndex] = useState(0);
  const [boundaryIndex, setBoundaryIndex] = useState(0);

  const activeLocations = LOCATION_PRESETS[locationIndex];
  const activeBoundary = BOUNDARY_PRESETS[boundaryIndex];

  return (
    <View style={styles.container}>
      <Text style={styles.label}>
        Dynamic locations: {activeLocations.label} (tap to cycle)
      </Text>
      <Pressable
        onPress={() =>
          setLocationIndex(prev => (prev + 1) % LOCATION_PRESETS.length)
        }
      >
        <LinearGradient
          colors={['#ef4444', '#facc15', '#3b82f6']}
          end={{ x: 1, y: 0.5 }}
          locations={activeLocations.locations}
          start={{ x: 0, y: 0.5 }}
          style={styles.wideBar}
        >
          <Text style={styles.overlayText}>{activeLocations.label}</Text>
        </LinearGradient>
      </Pressable>

      <Text style={styles.label}>
        PlatformColor / DynamicColorIOS (appearance: {colorScheme ?? 'unknown'})
      </Text>
      <LinearGradient
        colors={PLATFORM_COLORS}
        end={{ x: 1, y: 0 }}
        start={{ x: 0, y: 0 }}
        style={styles.wideBar}
      >
        <Text style={styles.overlayText}>
          {Platform.OS === 'ios'
            ? 'DynamicColorIOS → systemTealColor'
            : 'colorAccent → holo_blue_bright'}
        </Text>
      </LinearGradient>

      <Text style={styles.label}>
        Asymmetric borderRadius + borderWidth (32 / 4 / 32 / 12, border 4)
      </Text>
      <LinearGradient
        colors={['#7c3aed', '#06b6d4']}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.asymmetricCard}
      >
        <Text style={styles.overlayText}>Asymmetric rounded card</Text>
      </LinearGradient>

      <Text style={styles.label}>
        Logical corner radii (#579 — no overflow: hidden)
      </Text>
      <View style={styles.row}>
        <LinearGradient
          colors={['#7c3aed', '#06b6d4']}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={styles.logicalCardLtr}
        >
          <Text style={styles.overlayText}>LTR topStart 32</Text>
        </LinearGradient>
        <LinearGradient
          colors={['#ec4899', '#f59e0b']}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={styles.logicalCardRtl}
        >
          <Text style={styles.overlayText}>RTL topStart 32</Text>
        </LinearGradient>
      </View>

      <Text style={styles.label}>
        Subtle gradients (#433 banding check: #0066ff→#00aaff, #aaa→#bbb)
      </Text>
      <LinearGradient
        colors={['#0066ff', '#00aaff']}
        end={{ x: 0.5, y: 1 }}
        start={{ x: 0.5, y: 0 }}
        style={styles.bandingSwatch}
      >
        <Text style={styles.overlayText}>#0066ff → #00aaff</Text>
      </LinearGradient>
      <LinearGradient
        colors={['#aaaaaa', '#bbbbbb']}
        end={{ x: 1, y: 0.5 }}
        start={{ x: 0, y: 0.5 }}
        style={styles.bandingSwatch}
      >
        <Text style={styles.boundaryText}>#aaaaaa → #bbbbbb</Text>
      </LinearGradient>
      <LinearGradient
        colors={['#0F2027', '#203A43', '#2C5364']}
        end={{ x: 1, y: 1 }}
        start={{ x: 0, y: 0 }}
        style={styles.bandingSwatch}
      >
        <Text style={styles.overlayText}>#0F2027 → #203A43 → #2C5364</Text>
      </LinearGradient>

      <Text style={styles.label}>Angles & non-square aspect ratio</Text>
      <View style={styles.row}>
        <View style={styles.swatchItem}>
          <LinearGradient
            angle={-45}
            colors={['#ec4899', '#8b5cf6']}
            style={styles.squareSwatch}
            useAngle
          />
          <Text style={styles.caption}>-45°</Text>
        </View>
        <View style={styles.swatchItem}>
          <LinearGradient
            angle={405}
            colors={['#ec4899', '#8b5cf6']}
            style={styles.squareSwatch}
            useAngle
          />
          <Text style={styles.caption}>405°</Text>
        </View>
        <View style={styles.swatchItem}>
          <LinearGradient
            angle={120}
            angleCenter={{ x: 0.2, y: 0.8 }}
            colors={['#f97316', '#fde047', '#0f766e']}
            style={styles.squareSwatch}
            useAngle
          />
          <Text style={styles.caption}>center (0.2, 0.8)</Text>
        </View>
      </View>
      <LinearGradient
        angle={45}
        colors={['#06b6d4', '#1e3a8a']}
        style={styles.rectSwatch}
        useAngle
      >
        <Text style={styles.overlayText}>240×60 @ 45°</Text>
      </LinearGradient>

      <Text style={styles.label}>
        Alpha parity: transparent vs #FFFFFF00 (white & dark backgrounds)
      </Text>
      <View style={styles.row}>
        <View style={[styles.alphaCard, styles.lightBg]}>
          <LinearGradient
            colors={['#ef4444', 'transparent']}
            end={{ x: 1, y: 0 }}
            start={{ x: 0, y: 0 }}
            style={styles.alphaStrip}
          >
            <Text style={styles.lightCardText}>transparent</Text>
          </LinearGradient>
          <LinearGradient
            colors={['#ef4444', '#FFFFFF00']}
            end={{ x: 1, y: 0 }}
            start={{ x: 0, y: 0 }}
            style={styles.alphaStrip}
          >
            <Text style={styles.lightCardText}>#FFFFFF00</Text>
          </LinearGradient>
        </View>
        <View style={[styles.alphaCard, styles.darkBg]}>
          <LinearGradient
            colors={['#ef4444', 'transparent']}
            end={{ x: 1, y: 0 }}
            start={{ x: 0, y: 0 }}
            style={styles.alphaStrip}
          >
            <Text style={styles.darkCardText}>transparent</Text>
          </LinearGradient>
          <LinearGradient
            colors={['#ef4444', '#FFFFFF00']}
            end={{ x: 1, y: 0 }}
            start={{ x: 0, y: 0 }}
            style={styles.alphaStrip}
          >
            <Text style={styles.darkCardText}>#FFFFFF00</Text>
          </LinearGradient>
        </View>
      </View>

      <Text style={styles.label}>
        Explicit start/end Y parity (#345): diagonal vs horizontal
      </Text>
      <View style={styles.row}>
        <LinearGradient
          colors={['#4c669f', '#3b5998', '#192f6a']}
          end={{ x: 1, y: 1 }}
          start={{ x: 0, y: 0 }}
          style={styles.yParityCard}
        >
          <Text style={styles.overlayText}>(0,0) → (1,1)</Text>
        </LinearGradient>
        <LinearGradient
          colors={['#4c669f', '#3b5998', '#192f6a']}
          end={{ x: 1, y: 0 }}
          start={{ x: 0, y: 0 }}
          style={styles.yParityCard}
        >
          <Text style={styles.overlayText}>(0,0) → (1,0)</Text>
        </LinearGradient>
      </View>

      <Text style={styles.label}>
        Nested gradients (#682 — 3 levels with padding & border)
      </Text>
      <LinearGradient
        colors={['#1d4ed8', '#1e3a8a']}
        style={styles.nestedLevel1}
      >
        <Text style={styles.overlayText}>Level 1 route wrapper</Text>
        <LinearGradient
          colors={['#ef4444', '#facc15']}
          end={{ x: 1, y: 0.5 }}
          start={{ x: 0, y: 0.5 }}
          style={styles.nestedLevel2}
        >
          <Text style={styles.boundaryText}>Level 2 card (bordered)</Text>
          <LinearGradient
            colors={['#10b981', '#047857']}
            end={{ x: 1, y: 0 }}
            start={{ x: 0, y: 0 }}
            style={styles.nestedLevel3}
          >
            <Text style={styles.overlayText}>Level 3 inside Level 2</Text>
          </LinearGradient>
        </LinearGradient>
        <View style={styles.row}>
          <LinearGradient
            colors={['#7c3aed', '#ec4899']}
            style={styles.nestedSibling}
          >
            <Text style={styles.overlayText}>Sibling 2B</Text>
          </LinearGradient>
          <LinearGradient
            colors={['#06b6d4', '#0284c7']}
            style={styles.nestedSibling}
          >
            <Text style={styles.overlayText}>Sibling 2C</Text>
          </LinearGradient>
        </View>
      </LinearGradient>

      <Text style={styles.label}>
        Boundary safety: {activeBoundary.label} (tap to cycle)
      </Text>
      <Pressable
        onPress={() =>
          setBoundaryIndex(prev => (prev + 1) % BOUNDARY_PRESETS.length)
        }
        style={styles.boundaryFrame}
      >
        <LinearGradient
          colors={activeBoundary.colors}
          style={
            activeBoundary.zeroBounds ? styles.zeroBounds : styles.boundaryFill
          }
        />
        <Text style={styles.boundaryText}>{activeBoundary.label}</Text>
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  label: {
    color: '#1f2937',
    fontSize: 13,
    fontWeight: '600',
    marginTop: 6,
  },
  wideBar: {
    borderRadius: 8,
    height: 44,
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: 12,
  },
  overlayText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  asymmetricCard: {
    alignItems: 'center',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 32,
    borderColor: '#111827',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 4,
    borderWidth: 4,
    height: 68,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  logicalCardLtr: {
    alignItems: 'center',
    borderBottomEndRadius: 28,
    borderBottomStartRadius: 6,
    borderColor: '#111827',
    borderEndWidth: 2,
    borderStartWidth: 6,
    borderTopEndRadius: 4,
    borderTopStartRadius: 32,
    borderWidth: 2,
    direction: 'ltr',
    flex: 1,
    height: 76,
    justifyContent: 'center',
  },
  logicalCardRtl: {
    alignItems: 'center',
    borderBottomEndRadius: 28,
    borderBottomStartRadius: 6,
    borderColor: '#111827',
    borderEndWidth: 2,
    borderStartWidth: 6,
    borderTopEndRadius: 4,
    borderTopStartRadius: 32,
    borderWidth: 2,
    direction: 'rtl',
    flex: 1,
    height: 76,
    justifyContent: 'center',
  },
  bandingSwatch: {
    alignItems: 'center',
    height: 180,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
  },
  swatchItem: {
    alignItems: 'center',
  },
  squareSwatch: {
    borderRadius: 6,
    height: 76,
    overflow: 'hidden',
    width: 76,
  },
  caption: {
    color: '#374151',
    fontSize: 11,
    marginTop: 2,
  },
  rectSwatch: {
    alignItems: 'center',
    borderRadius: 6,
    height: 60,
    justifyContent: 'center',
    marginTop: 4,
    overflow: 'hidden',
    width: 240,
  },
  alphaCard: {
    borderColor: '#d1d5db',
    borderRadius: 6,
    borderWidth: 1,
    flex: 1,
    gap: 4,
    padding: 6,
  },
  lightBg: {
    backgroundColor: '#ffffff',
  },
  darkBg: {
    backgroundColor: '#111827',
  },
  alphaStrip: {
    height: 28,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  lightCardText: {
    color: '#111827',
    fontSize: 11,
    fontWeight: '600',
  },
  darkCardText: {
    color: '#f9fafb',
    fontSize: 11,
    fontWeight: '600',
  },
  yParityCard: {
    alignItems: 'center',
    borderRadius: 6,
    flex: 1,
    height: 90,
    justifyContent: 'center',
  },
  nestedLevel1: {
    borderRadius: 12,
    gap: 10,
    padding: 14,
  },
  nestedLevel2: {
    borderColor: '#ffffff',
    borderRadius: 10,
    borderWidth: 2,
    gap: 8,
    padding: 10,
  },
  nestedLevel3: {
    alignItems: 'center',
    borderRadius: 8,
    height: 40,
    justifyContent: 'center',
  },
  nestedSibling: {
    alignItems: 'center',
    borderRadius: 10,
    flex: 1,
    height: 46,
    justifyContent: 'center',
  },
  boundaryFrame: {
    alignItems: 'center',
    borderColor: '#6b7280',
    borderRadius: 6,
    borderStyle: 'dashed',
    borderWidth: 1,
    height: 44,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  boundaryFill: {
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  zeroBounds: {
    height: 0,
    width: 0,
  },
  boundaryText: {
    color: '#111827',
    fontSize: 13,
    fontWeight: '600',
  },
});

export default EdgeCasesGradient;
