import React, { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import type { PropsWithChildren } from 'react';
import LinearGradient from 'react-native-nitro-linear-gradient';

import AngleGradient from './AngleGradient';
import AnimatedGradient from './AnimatedGradient';
import EdgeCasesGradient from './EdgeCasesGradient';
import GradientButtons from './GradientButtons';
import GradientTimer from './GradientTimer';
import RecyclingGradientList from './RecyclingGradientList';
import SimpleGradient from './SimpleGradient';
import StressTestScreen from './StressTestScreen';

const pkg = require('../package.json');

type SectionProps = PropsWithChildren<{
  title: string;
}>;

function Section({ children, title }: SectionProps): React.JSX.Element {
  return (
    <View style={styles.sectionContainer}>
      <Text style={[styles.sectionTitle]}>{title}</Text>
      {children}
    </View>
  );
}

const App = () => {
  const [tab, setTab] = useState<'showcase' | 'stress'>('showcase');
  const rnVersion = pkg.dependencies['react-native'];
  // @ts-ignore
  const jsEngine = global?.HermesInternal ? 'Hermes' : 'JSC';
  // @ts-ignore
  const uiManager = global?.nativeFabricUIManager ? 'Fabric' : 'Paper';
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle={'dark-content'} />
      <View style={styles.titleContainer}>
        <LinearGradient
          colors={['#dbeafe', '#ffffff']}
          locations={[0, 1]}
          style={styles.titleGradient}
        >
          <View style={styles.badge}>
            <Text style={styles.badgeText}>
              React Native {rnVersion} ({jsEngine}; {uiManager})
            </Text>
          </View>
          <Text style={styles.titleText}>
            react-native-nitro-linear-gradient
          </Text>
        </LinearGradient>
        <View style={styles.tabBar}>
          <Pressable
            onPress={() => setTab('showcase')}
            style={[
              styles.tabButton,
              tab === 'showcase' && styles.tabButtonActive,
            ]}
          >
            <Text
              style={[
                styles.tabText,
                tab === 'showcase' && styles.tabTextActive,
              ]}
            >
              Showcase
            </Text>
          </Pressable>
          <Pressable
            onPress={() => setTab('stress')}
            style={[
              styles.tabButton,
              tab === 'stress' && styles.tabButtonActiveStress,
            ]}
          >
            <Text
              style={[styles.tabText, tab === 'stress' && styles.tabTextActive]}
            >
              Extreme Stress
            </Text>
          </Pressable>
        </View>
      </View>
      {tab === 'stress' ? (
        <StressTestScreen />
      ) : (
        <ScrollView contentInsetAdjustmentBehavior="automatic">
          <Section title="Simple Gradient">
            <SimpleGradient />
          </Section>
          <Section title="Angle Gradient">
            <AngleGradient />
          </Section>
          <Section title="Animated Gradient">
            <AnimatedGradient />
          </Section>
          <Section title="Gradient Timer">
            <GradientTimer />
          </Section>
          <Section title="Gradient Buttons">
            <GradientButtons />
          </Section>
          <Section title="Edge Cases & Parity">
            <EdgeCasesGradient />
          </Section>
          <Section title="Recycling Stress List (60 Items)">
            <RecyclingGradientList />
          </Section>
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    flex: 1,
    paddingTop: 24,
  },
  titleContainer: {
    marginBottom: 8,
  },
  tabBar: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 16,
    paddingBottom: 4,
  },
  tabButton: {
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    flex: 1,
    paddingVertical: 8,
  },
  tabButtonActive: {
    backgroundColor: '#1d4ed8',
  },
  tabButtonActiveStress: {
    backgroundColor: '#dc2626',
  },
  tabText: {
    color: '#334155',
    fontSize: 13,
    fontWeight: '700',
  },
  tabTextActive: {
    color: '#ffffff',
  },
  titleGradient: {
    height: 96,
    justifyContent: 'center',
  },
  titleText: {
    color: 'black',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
  },
  badge: {
    alignSelf: 'flex-end',
    position: 'absolute',
    right: 0,
    top: 0,
  },
  badgeText: {
    color: '#777',
    padding: 4,
  },
  sectionContainer: {
    marginBottom: 8,
    paddingHorizontal: 16,
  },
  sectionTitle: {
    color: 'black',
    fontSize: 18,
    fontWeight: '600',
    margin: 4,
  },
});

export default App;
