import React from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';

import LinearGradient, { type Point } from 'react-native-nitro-linear-gradient';

interface GradientCardItem {
  id: string;
  index: number;
  colors: string[];
  locations: number[] | undefined;
  useAngle: boolean;
  angle: number;
  start: Point;
  end: Point;
  rounded: boolean;
}

const PALETTE: readonly [string, string, string][] = [
  ['#ef4444', '#f97316', '#fde047'],
  ['#0ea5e9', '#6366f1', '#a855f7'],
  ['#10b981', '#14b8a6', '#06b6d4'],
  ['#ec4899', '#f43f5e', '#fb923c'],
  ['#84cc16', '#22c55e', '#15803d'],
  ['#1e3a8a', '#3b82f6', '#93c5fd'],
  ['#7c2d12', '#d97706', '#fef08a'],
  ['#4c1d95', '#8b5cf6', '#f0abfc'],
];

const ITEMS: GradientCardItem[] = Array.from({ length: 60 }, (_, index) => {
  const triplet = PALETTE[index % PALETTE.length];
  const hasLocations = index % 2 === 0;
  const useAngle = index % 3 !== 0;

  return {
    id: `card-${index}`,
    index,
    colors: hasLocations ? [...triplet] : [triplet[0], triplet[2]],
    locations: hasLocations ? [0, 0.25, 1] : undefined,
    useAngle,
    angle: (index * 37) % 360,
    start: index % 6 === 0 ? { x: 0, y: 0 } : { x: 0, y: 0.5 },
    end: index % 6 === 0 ? { x: 1, y: 1 } : { x: 1, y: 0.5 },
    rounded: index % 2 === 0,
  };
});

const renderItem = ({ item }: { item: GradientCardItem }) => (
  <LinearGradient
    angle={item.angle}
    colors={item.colors}
    end={item.end}
    locations={item.locations}
    start={item.start}
    style={[styles.card, item.rounded ? styles.rounded : styles.sharp]}
    useAngle={item.useAngle}
  >
    <Text style={styles.cardIndex}>#{item.index}</Text>
    <Text style={styles.cardMeta}>
      {item.useAngle ? `${item.angle}°` : 'pts'} ·{' '}
      {item.locations ? 'loc' : 'even'}
    </Text>
  </LinearGradient>
);

const ItemSeparator = () => <View style={styles.separator} />;

const RecyclingGradientList = () => (
  <View style={styles.container}>
    <FlatList
      data={ITEMS}
      horizontal
      initialNumToRender={10}
      ItemSeparatorComponent={ItemSeparator}
      keyExtractor={item => item.id}
      maxToRenderPerBatch={10}
      renderItem={renderItem}
      showsHorizontalScrollIndicator
      windowSize={5}
    />
  </View>
);

const styles = StyleSheet.create({
  container: {
    height: 88,
  },
  card: {
    height: 76,
    justifyContent: 'center',
    paddingHorizontal: 8,
    width: 88,
  },
  rounded: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  sharp: {
    borderRadius: 0,
  },
  separator: {
    width: 8,
  },
  cardIndex: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  cardMeta: {
    color: '#ffffff',
    fontSize: 11,
    fontWeight: '500',
    marginTop: 2,
    textShadowColor: 'rgba(0, 0, 0, 0.45)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});

export default RecyclingGradientList;
