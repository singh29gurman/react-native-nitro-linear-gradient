import React from 'react';
import {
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
  const rnVersion = pkg.dependencies['react-native'];
  // @ts-ignore
  const jsEngine = global?.HermesInternal ? 'Hermes' : 'JSC';
  // @ts-ignore
  const uiManager = global?.nativeFabricUIManager ? 'Fabric' : 'Paper';
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar
        backgroundColor="#ffffff00"
        barStyle={'dark-content'}
        translucent={true}
      />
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
      </View>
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
