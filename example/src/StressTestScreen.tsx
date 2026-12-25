import React, {
  Component,
  type ErrorInfo,
  type ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  type ColorValue,
  DynamicColorIOS,
  FlatList,
  Platform,
  PlatformColor,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import LinearGradient, { type Point } from 'react-native-nitro-linear-gradient';

interface ErrorBoundaryProps {
  children: ReactNode;
  onError: (message: string) => void;
  resetToken: number;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

class StressErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: `${error.name}: ${error.message}`,
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    this.props.onError(
      `${error.name}: ${error.message} ${info.componentStack ?? ''}`.trim(),
    );
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (prevProps.resetToken !== this.props.resetToken && this.state.hasError) {
      this.setState({ hasError: false, errorMessage: null });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.errorCard}>
          <Text style={styles.errorTitle}>Crash caught by ErrorBoundary</Text>
          <Text style={styles.errorText}>{this.state.errorMessage}</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

const getPlatformAccent = (): ColorValue =>
  Platform.select<ColorValue>({
    ios: DynamicColorIOS({
      light: PlatformColor('systemIndigo'),
      dark: PlatformColor('systemCyan'),
    }),
    android: PlatformColor('@android:color/holo_blue_bright'),
    default: '#6366f1',
  }) ?? '#6366f1';

const COLOR_PALETTES: ColorValue[][] = [
  ['#ff0080', '#7928ca'],
  ['#00dfd8', '#007cf0', '#7928ca'],
  ['#ff4d4d', '#f9cb28', '#22c55e', '#3b82f6', '#a855f7'],
  ['#00000000', '#111827', '#ffffff00', '#ef4444'],
  [
    '#ef4444',
    '#f97316',
    '#eab308',
    '#22c55e',
    '#14b8a6',
    '#3b82f6',
    '#6366f1',
    '#a855f7',
  ],
  ['rgba(255, 0, 128, 0.25)', 'rgba(0, 223, 216, 0.95)', 'transparent'],
  [getPlatformAccent(), '#ffffff', '#0f172a'],
];

const TWENTY_STOPS: string[] = Array.from({ length: 20 }, (_, index) => {
  const hue = Math.round((index / 20) * 360);
  return `hsl(${hue}, 90%, 55%)`;
});

const FUZZ_CASES: Array<{
  angle: number;
  angleCenter: Point;
  colors: ColorValue[];
  end: Point;
  label: string;
  locations?: number[];
  start: Point;
  style: ViewStyle;
  useAngle: boolean;
}> = [
  {
    label: '0 colors []',
    colors: [],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
    useAngle: false,
    angle: 0,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 90, height: 40 },
  },
  {
    label: '1 color',
    colors: ['#ec4899'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
    useAngle: false,
    angle: 45,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 90, height: 40 },
  },
  {
    label: '20 stops',
    colors: TWENTY_STOPS,
    start: { x: 0, y: 0.5 },
    end: { x: 1, y: 0.5 },
    useAngle: false,
    angle: 0,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 90, height: 40, borderRadius: 10 },
  },
  {
    label: 'invalid strings',
    colors: ['invalid', '#zzzzzz', 'rgb(999, -20, 42)'],
    start: { x: 0.5, y: 0 },
    end: { x: 0.5, y: 1 },
    useAngle: false,
    angle: 0,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 90, height: 40 },
  },
  {
    label: 'angle = NaN',
    colors: ['#f43f5e', '#0ea5e9'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
    useAngle: true,
    angle: Number.NaN,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 90, height: 40 },
  },
  {
    label: 'angle = +Infinity',
    colors: ['#f97316', '#8b5cf6'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
    useAngle: true,
    angle: Number.POSITIVE_INFINITY,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 90, height: 40 },
  },
  {
    label: 'angle = -Infinity',
    colors: ['#22c55e', '#1d4ed8'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
    useAngle: true,
    angle: Number.NEGATIVE_INFINITY,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 90, height: 40 },
  },
  {
    label: 'NaN locations',
    colors: ['#ef4444', '#3b82f6'],
    locations: [Number.NaN, 1],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 0 },
    useAngle: false,
    angle: 0,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 90, height: 40 },
  },
  {
    label: 'unsorted locations',
    colors: ['#ef4444', '#eab308', '#3b82f6'],
    locations: [1, 0.2, 0.5],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 0 },
    useAngle: false,
    angle: 0,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 90, height: 40 },
  },
  {
    label: 'mismatched locs',
    colors: ['#ef4444', '#22c55e', '#3b82f6'],
    locations: [0, 0.5],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 0 },
    useAngle: false,
    angle: 0,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 90, height: 40 },
  },
  {
    label: 'bad borderRadii',
    colors: ['#06b6d4', '#8b5cf6'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
    useAngle: false,
    angle: 0,
    angleCenter: { x: 0.5, y: 0.5 },
    style: {
      width: 90,
      height: 40,
      borderRadius: Number.POSITIVE_INFINITY,
      borderTopLeftRadius: -20,
      borderBottomRightRadius: Number.NaN,
      borderWidth: 5,
      borderColor: '#111827',
    },
  },
  {
    label: 'start === end',
    colors: ['#f59e0b', '#10b981'],
    start: { x: 0.5, y: 0.5 },
    end: { x: 0.5, y: 0.5 },
    useAngle: false,
    angle: 0,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 90, height: 40 },
  },
  {
    label: 'huge coords',
    colors: ['#ec4899', '#6366f1'],
    start: { x: -5, y: 5 },
    end: { x: 10, y: -10 },
    useAngle: false,
    angle: 0,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 90, height: 40 },
  },
  {
    label: '0x0 bounds',
    colors: ['#000000', '#ffffff'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
    useAngle: true,
    angle: 135,
    angleCenter: { x: 0.5, y: 0.5 },
    style: { width: 0, height: 0 },
  },
  {
    label: '1x240 sliver',
    colors: ['#ef4444', '#3b82f6'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
    useAngle: true,
    angle: 33,
    angleCenter: { x: 0.2, y: 0.8 },
    style: { width: 1, height: 40 },
  },
  {
    label: '240x1 sliver',
    colors: ['#22c55e', '#a855f7'],
    start: { x: 0, y: 0 },
    end: { x: 1, y: 1 },
    useAngle: true,
    angle: 217,
    angleCenter: { x: 0.8, y: 0.2 },
    style: { width: 120, height: 1 },
  },
];

interface RecycleItem {
  angle: number;
  colors: ColorValue[];
  id: number;
  locations?: number[];
  rounded: boolean;
  useAngle: boolean;
}

const RECYCLE_DATA: RecycleItem[] = Array.from({ length: 200 }, (_, id) => {
  const palette = COLOR_PALETTES[id % COLOR_PALETTES.length];
  return {
    id,
    colors: palette,
    locations:
      id % 3 === 0
        ? undefined
        : Array.from(
            { length: palette.length },
            (__, idx) => idx / Math.max(1, palette.length - 1),
          ),
    useAngle: id % 2 === 0,
    angle: (id * 29 - 180) % 720,
    rounded: id % 4 !== 0,
  };
});

const hexFromPhase = (phase: number): string => {
  const r = Math.round((Math.sin(phase) * 0.5 + 0.5) * 255);
  const g = Math.round((Math.sin(phase + 2.094) * 0.5 + 0.5) * 255);
  const b = Math.round((Math.sin(phase + 4.188) * 0.5 + 0.5) * 255);
  const toHex = (value: number) => value.toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
};

const ToggleChip = ({
  active,
  label,
  onPress,
}: {
  active: boolean;
  label: string;
  onPress: () => void;
}) => (
  <Pressable
    onPress={onPress}
    style={[styles.chip, active ? styles.chipActive : styles.chipIdle]}
  >
    <Text style={[styles.chipText, active && styles.chipTextActive]}>
      {label}
    </Text>
  </Pressable>
);

const StressTestScreen = () => {
  const [mutationStorm, setMutationStorm] = useState(false);
  const [mountChurn, setMountChurn] = useState(false);
  const [layoutThrash, setLayoutThrash] = useState(false);
  const [fuzzStorm, setFuzzStorm] = useState(false);
  const [recycleJump, setRecycleJump] = useState(false);
  const [gridCount, setGridCount] = useState<0 | 100 | 300>(0);
  const [nonArrayBomb, setNonArrayBomb] = useState(false);

  const [tick, setTick] = useState(0);
  const [churnBatch, setChurnBatch] = useState(0);
  const [fps, setFps] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errors, setErrors] = useState<string[]>([]);
  const [resetToken, setResetToken] = useState(0);

  const listRef = useRef<FlatList<RecycleItem>>(null);
  const frameCounterRef = useRef(0);
  const lastFpsSampleRef = useRef(Date.now());
  const startTimeRef = useRef<number | null>(null);
  const tickRef = useRef(0);

  const anyActive =
    mutationStorm || mountChurn || layoutThrash || fuzzStorm || recycleJump;

  const recordError = useCallback((message: string) => {
    setErrors(prev => [message, ...prev].slice(0, 20));
  }, []);

  useEffect(() => {
    if (!anyActive) {
      startTimeRef.current = null;
      setFps(0);
      return;
    }
    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now();
    }
    lastFpsSampleRef.current = Date.now();
    frameCounterRef.current = 0;

    let rafId = 0;
    const step = () => {
      tickRef.current += 1;
      frameCounterRef.current += 1;

      const now = Date.now();
      const delta = now - lastFpsSampleRef.current;
      if (delta >= 500) {
        setFps(Math.round((frameCounterRef.current * 1000) / delta));
        frameCounterRef.current = 0;
        lastFpsSampleRef.current = now;
        if (startTimeRef.current !== null) {
          setElapsedSec(Math.round((now - startTimeRef.current) / 100) / 10);
        }
      }

      if (mutationStorm || layoutThrash || fuzzStorm) {
        setTick(tickRef.current);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [anyActive, fuzzStorm, layoutThrash, mutationStorm]);

  useEffect(() => {
    if (!mountChurn) {
      return;
    }
    const id = setInterval(() => {
      setChurnBatch(prev => prev + 1);
    }, 120);
    return () => clearInterval(id);
  }, [mountChurn]);

  useEffect(() => {
    if (!recycleJump) {
      return;
    }
    const id = setInterval(() => {
      const targetIndex = Math.floor(Math.random() * RECYCLE_DATA.length);
      listRef.current?.scrollToIndex({
        index: targetIndex,
        animated: false,
        viewPosition: 0.5,
      });
    }, 150);
    return () => clearInterval(id);
  }, [recycleJump]);

  const startAll = () => {
    setGridCount(300);
    setMutationStorm(true);
    setMountChurn(true);
    setLayoutThrash(true);
    setFuzzStorm(true);
    setRecycleJump(true);
  };

  const stopAll = () => {
    setMutationStorm(false);
    setMountChurn(false);
    setLayoutThrash(false);
    setFuzzStorm(false);
    setRecycleJump(false);
    setNonArrayBomb(false);
    setGridCount(0);
  };

  const phase = tick * 0.14;
  const stormColors = [
    hexFromPhase(phase),
    hexFromPhase(phase + 1.5),
    hexFromPhase(phase + 3.0),
    hexFromPhase(phase + 4.5),
  ];
  const stormAngle = ((tick * 13) % 1440) - 720;
  const stormUseAngle = tick % 40 < 20;
  const stormLocations =
    tick % 4 === 0
      ? undefined
      : tick % 4 === 1
        ? [0, 0.2, 0.75, 1]
        : tick % 4 === 2
          ? [0.1, 0.3, 0.6, 0.9]
          : undefined;
  const stormAsymmetric = tick % 30 < 15;
  const stormRadiusStyle: ViewStyle = stormAsymmetric
    ? {
        borderTopLeftRadius: 32,
        borderTopRightRadius: 4,
        borderBottomRightRadius: 32,
        borderBottomLeftRadius: 12,
        borderWidth: 4,
        borderColor: '#111827',
      }
    : { borderRadius: 0, borderWidth: 0 };

  const thrashWidth =
    tick % 5 === 0
      ? 0
      : tick % 5 === 1
        ? 1
        : Math.max(8, Math.round((Math.sin(phase) * 0.5 + 0.5) * 300));
  const thrashHeight =
    tick % 7 === 0
      ? 0
      : tick % 7 === 1
        ? 1
        : Math.max(8, Math.round((Math.cos(phase * 1.3) * 0.5 + 0.5) * 90));

  const gridItems = useMemo(
    () =>
      Array.from({ length: gridCount }, (_, index) => ({
        index,
        palette: COLOR_PALETTES[index % COLOR_PALETTES.length],
        useAngle: index % 2 === 0,
        baseAngle: (index * 19) % 360,
        rounded: index % 3 === 0,
      })),
    [gridCount],
  );

  const churnItems = useMemo(
    () =>
      mountChurn
        ? Array.from({ length: 40 }, (_, index) => ({
            key: `churn-${churnBatch}-${index}`,
            palette:
              COLOR_PALETTES[(churnBatch + index) % COLOR_PALETTES.length],
            angle: ((churnBatch * 37 + index * 17) % 720) - 360,
            useAngle: (churnBatch + index) % 2 === 0,
            rounded: (churnBatch + index) % 3 === 0,
          }))
        : [],
    [churnBatch, mountChurn],
  );

  const activeNitroViews =
    gridCount +
    (mutationStorm ? 6 : 0) +
    (mountChurn ? 40 : 0) +
    (layoutThrash ? 12 : 0) +
    (fuzzStorm ? FUZZ_CASES.length : 0);

  const activeFuzzIndex = tick % FUZZ_CASES.length;

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      contentInsetAdjustmentBehavior="automatic"
    >
      <View style={styles.hud}>
        <View style={styles.hudHeader}>
          <Text style={styles.hudTitle}>Extreme Stress HUD</Text>
          <Text
            style={[
              styles.hudBadge,
              anyActive || gridCount > 0
                ? styles.hudBadgeRunning
                : styles.hudBadgeIdle,
            ]}
          >
            {anyActive || gridCount > 0 ? 'RUNNING' : 'IDLE'}
          </Text>
        </View>
        <View style={styles.metricsRow}>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{fps}</Text>
            <Text style={styles.metricLabel}>JS FPS</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{tick}</Text>
            <Text style={styles.metricLabel}>Frames</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{churnBatch * 40}</Text>
            <Text style={styles.metricLabel}>Churned</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{activeNitroViews}</Text>
            <Text style={styles.metricLabel}>Views*</Text>
          </View>
          <View style={styles.metric}>
            <Text style={styles.metricValue}>{elapsedSec}s</Text>
            <Text style={styles.metricLabel}>Elapsed</Text>
          </View>
          <View style={styles.metric}>
            <Text
              style={[
                styles.metricValue,
                errors.length > 0 && styles.metricError,
              ]}
            >
              {errors.length}
            </Text>
            <Text style={styles.metricLabel}>Errors</Text>
          </View>
        </View>
        <Text style={styles.hudNote}>
          *Plus visible items in the 200-card recycling FlatList below.
        </Text>
        <View style={styles.actionRow}>
          <Pressable
            onPress={startAll}
            style={[styles.primaryBtn, styles.startBtn]}
          >
            <Text style={styles.primaryBtnText}>START ALL EXTREME</Text>
          </Pressable>
          <Pressable
            onPress={stopAll}
            style={[styles.primaryBtn, styles.stopBtn]}
          >
            <Text style={styles.primaryBtnText}>STOP ALL</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.chipGrid}>
        <ToggleChip
          active={mutationStorm}
          label="60fps Mutations"
          onPress={() => setMutationStorm(v => !v)}
        />
        <ToggleChip
          active={mountChurn}
          label="Mount Churn (40/120ms)"
          onPress={() => setMountChurn(v => !v)}
        />
        <ToggleChip
          active={layoutThrash}
          label="Layout Thrash (12x)"
          onPress={() => setLayoutThrash(v => !v)}
        />
        <ToggleChip
          active={fuzzStorm}
          label="Fuzz / Chaos (16x)"
          onPress={() => setFuzzStorm(v => !v)}
        />
        <ToggleChip
          active={recycleJump}
          label="FlatList Jump (200)"
          onPress={() => setRecycleJump(v => !v)}
        />
        <ToggleChip
          active={gridCount === 100}
          label="Grid 100"
          onPress={() => setGridCount(v => (v === 100 ? 0 : 100))}
        />
        <ToggleChip
          active={gridCount === 300}
          label="Grid 300"
          onPress={() => setGridCount(v => (v === 300 ? 0 : 300))}
        />
        <ToggleChip
          active={nonArrayBomb}
          label="Non-array Colors"
          onPress={() => setNonArrayBomb(v => !v)}
        />
      </View>

      {errors.length > 0 && (
        <View style={styles.errorLog}>
          <View style={styles.errorLogHeader}>
            <Text style={styles.errorTitle}>Caught Errors ({errors.length})</Text>
            <Pressable
              onPress={() => {
                setErrors([]);
                setResetToken(t => t + 1);
              }}
            >
              <Text style={styles.resetText}>Reset</Text>
            </Pressable>
          </View>
          {errors.map((message, index) => (
            <Text key={index} style={styles.errorText} numberOfLines={4}>
              {message}
            </Text>
          ))}
        </View>
      )}

      <StressErrorBoundary onError={recordError} resetToken={resetToken}>
        {mutationStorm && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              1. 60fps Mutation Storm (angle={stormAngle}°, useAngle=
              {String(stormUseAngle)})
            </Text>
            <View style={styles.wrapRow}>
              {Array.from({ length: 6 }, (_, index) => (
                <LinearGradient
                  key={index}
                  angle={stormAngle + index * 60}
                  angleCenter={{
                    x: (Math.sin(phase + index) * 0.5 + 0.5) * 1.2 - 0.1,
                    y: (Math.cos(phase + index) * 0.5 + 0.5) * 1.2 - 0.1,
                  }}
                  colors={stormColors}
                  end={{ x: 1, y: 1 - (index % 2) }}
                  locations={stormLocations}
                  start={{ x: index % 2, y: 0 }}
                  style={[styles.stormBox, stormRadiusStyle]}
                  useAngle={stormUseAngle}
                >
                  <Text style={styles.overlayText}>#{index}</Text>
                </LinearGradient>
              ))}
            </View>
          </View>
        )}

        {mountChurn && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              2. Mount / Unmount Churn (batch #{churnBatch}, 40 views)
            </Text>
            <View style={styles.wrapRow}>
              {churnItems.map(item => (
                <LinearGradient
                  key={item.key}
                  angle={item.angle}
                  colors={item.palette}
                  style={[
                    styles.miniBox,
                    item.rounded ? styles.miniRounded : undefined,
                  ]}
                  useAngle={item.useAngle}
                />
              ))}
            </View>
          </View>
        )}

        {layoutThrash && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              3. Layout Thrash ({thrashWidth}×{thrashHeight}px)
            </Text>
            <View style={styles.wrapRow}>
              {Array.from({ length: 12 }, (_, index) => (
                <LinearGradient
                  key={index}
                  angle={(tick * 7 + index * 30) % 360}
                  colors={COLOR_PALETTES[index % COLOR_PALETTES.length]}
                  style={[
                    styles.thrashBase,
                    index % 2 === 0 && styles.thrashRounded,
                    { width: thrashWidth, height: thrashHeight },
                  ]}
                  useAngle={index % 2 === 0}
                />
              ))}
            </View>
          </View>
        )}

        {fuzzStorm && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              4. Fuzz / Chaos Inputs (active swap: {FUZZ_CASES[activeFuzzIndex].label})
            </Text>
            <View style={styles.wrapRow}>
              {FUZZ_CASES.map((item, index) => {
                const mutated =
                  index === 0 ? FUZZ_CASES[activeFuzzIndex] : item;
                return (
                  <View key={item.label} style={styles.fuzzCard}>
                    <LinearGradient
                      angle={mutated.angle}
                      angleCenter={mutated.angleCenter}
                      colors={mutated.colors}
                      end={mutated.end}
                      locations={mutated.locations}
                      start={mutated.start}
                      style={[styles.fuzzPreview, mutated.style]}
                      useAngle={mutated.useAngle}
                    />
                    <Text style={styles.fuzzLabel}>{mutated.label}</Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {nonArrayBomb && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              5. Non-Array Colors Guard (expect console.error, no crash)
            </Text>
            <LinearGradient
              colors={'not-an-array' as unknown as ColorValue[]}
              style={styles.stormBox}
            />
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            6. Heavy Recycling FlatList (200 varied items)
          </Text>
          <FlatList
            ref={listRef}
            data={RECYCLE_DATA}
            getItemLayout={(_, index) => ({
              length: 84,
              offset: 84 * index,
              index,
            })}
            horizontal
            initialNumToRender={8}
            keyExtractor={item => String(item.id)}
            maxToRenderPerBatch={8}
            renderItem={({ item }) => (
              <LinearGradient
                angle={item.angle}
                colors={item.colors}
                locations={item.locations}
                style={[
                  styles.recycleCard,
                  item.rounded ? styles.recycleRounded : undefined,
                ]}
                useAngle={item.useAngle}
              >
                <Text style={styles.overlayText}>{item.id}</Text>
              </LinearGradient>
            )}
            showsHorizontalScrollIndicator={false}
            style={styles.recycleList}
            windowSize={5}
          />
        </View>

        {gridCount > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              7. Mass Grid ({gridCount} simultaneous Nitro views)
            </Text>
            <View style={styles.wrapRow}>
              {gridItems.map(item => (
                <LinearGradient
                  key={item.index}
                  angle={
                    mutationStorm
                      ? (item.baseAngle + tick * 5) % 360
                      : item.baseAngle
                  }
                  colors={item.palette}
                  style={[
                    styles.gridBox,
                    item.rounded ? styles.miniRounded : undefined,
                  ]}
                  useAngle={item.useAngle}
                />
              ))}
            </View>
          </View>
        )}
      </StressErrorBoundary>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
    paddingHorizontal: 16,
  },
  hud: {
    backgroundColor: '#0f172a',
    borderRadius: 12,
    marginBottom: 12,
    padding: 12,
  },
  hudHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  hudTitle: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
  hudBadge: {
    borderRadius: 999,
    fontSize: 11,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  hudBadgeRunning: {
    backgroundColor: '#22c55e',
    color: '#052e16',
  },
  hudBadgeIdle: {
    backgroundColor: '#334155',
    color: '#cbd5e1',
  },
  metricsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  metric: {
    alignItems: 'center',
    flex: 1,
  },
  metricValue: {
    color: '#f8fafc',
    fontSize: 15,
    fontWeight: '700',
  },
  metricError: {
    color: '#f87171',
  },
  metricLabel: {
    color: '#94a3b8',
    fontSize: 10,
    marginTop: 2,
  },
  hudNote: {
    color: '#64748b',
    fontSize: 10,
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryBtn: {
    alignItems: 'center',
    borderRadius: 8,
    flex: 1,
    paddingVertical: 10,
  },
  startBtn: {
    backgroundColor: '#dc2626',
  },
  stopBtn: {
    backgroundColor: '#334155',
  },
  primaryBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 12,
  },
  chip: {
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  chipIdle: {
    backgroundColor: '#f1f5f9',
    borderColor: '#cbd5e1',
  },
  chipActive: {
    backgroundColor: '#1d4ed8',
    borderColor: '#1e40af',
  },
  chipText: {
    color: '#1e293b',
    fontSize: 12,
    fontWeight: '600',
  },
  chipTextActive: {
    color: '#ffffff',
  },
  errorCard: {
    backgroundColor: '#fef2f2',
    borderColor: '#dc2626',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
    padding: 12,
  },
  errorLog: {
    backgroundColor: '#fef2f2',
    borderColor: '#dc2626',
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
    padding: 10,
  },
  errorLogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  errorTitle: {
    color: '#991b1b',
    fontSize: 13,
    fontWeight: '700',
  },
  errorText: {
    color: '#7f1d1d',
    fontSize: 11,
    marginTop: 2,
  },
  resetText: {
    color: '#1d4ed8',
    fontSize: 12,
    fontWeight: '700',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    color: '#0f172a',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 8,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  stormBox: {
    alignItems: 'center',
    height: 76,
    justifyContent: 'center',
    width: 96,
  },
  miniBox: {
    height: 28,
    width: 28,
  },
  gridBox: {
    height: 22,
    width: 22,
  },
  miniRounded: {
    borderRadius: 7,
  },
  fuzzCard: {
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderColor: '#e2e8f0',
    borderRadius: 8,
    borderWidth: 1,
    padding: 4,
    width: 104,
  },
  fuzzPreview: {
    backgroundColor: '#e2e8f0',
  },
  fuzzLabel: {
    color: '#334155',
    fontSize: 10,
    marginTop: 4,
    textAlign: 'center',
  },
  recycleList: {
    height: 84,
  },
  recycleCard: {
    alignItems: 'center',
    height: 76,
    justifyContent: 'center',
    marginRight: 8,
    width: 76,
  },
  recycleRounded: {
    borderRadius: 16,
  },
  thrashBase: {
    margin: 2,
  },
  thrashRounded: {
    borderRadius: 18,
  },
  overlayText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
    textShadowColor: '#000000aa',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

export default StressTestScreen;
