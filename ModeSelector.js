import React, { useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Animated, Dimensions, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useApp } from '../context/AppContext';

const { width, height } = Dimensions.get('window');

const ModeCard = ({ emoji, title, subtitle, gradientColors, onPress, delay }) => {
  const scale = useRef(new Animated.Value(0.8)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scale, { toValue: 1, delay, useNativeDriver: true, tension: 60, friction: 8 }),
      Animated.timing(opacity, { toValue: 1, delay, duration: 400, useNativeDriver: true }),
    ]).start();
  }, []);

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.93, useNativeDriver: true, tension: 200 }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true, tension: 200 }),
    ]).start(() => onPress());
  };

  return (
    <Animated.View style={{ transform: [{ scale }], opacity }}>
      <TouchableOpacity onPress={handlePress} activeOpacity={0.9}>
        <LinearGradient colors={gradientColors} style={styles.card} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
          <Text style={styles.cardEmoji}>{emoji}</Text>
          <Text style={styles.cardTitle}>{title}</Text>
          <Text style={styles.cardSubtitle}>{subtitle}</Text>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function ModeSelector({ navigation }) {
  const { setMode } = useApp();
  const titleY = useRef(new Animated.Value(-40)).current;
  const titleOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(titleY, { toValue: 0, useNativeDriver: true, tension: 60, friction: 10 }),
      Animated.timing(titleOpacity, { toValue: 1, duration: 600, useNativeDriver: true }),
    ]).start();
  }, []);

  const selectMode = (m) => {
    setMode(m);
    navigation.replace(m === 'parent' ? 'ParentTabs' : 'ChildTabs');
  };

  return (
    <LinearGradient colors={['#1a0533', '#2d1b69', '#0f3460']} style={styles.container}>
      <StatusBar barStyle="light-content" />

      {/* Decorative circles */}
      <View style={[styles.circle, styles.circleTop]} />
      <View style={[styles.circle, styles.circleBottom]} />

      <Animated.View style={[styles.header, { transform: [{ translateY: titleY }], opacity: titleOpacity }]}>
        <Text style={styles.appName}>RoutineAI</Text>
        <Text style={styles.tagline}>Intelligent Daily Assistant</Text>
        <Text style={styles.taglineSub}>for Children with Autism</Text>
      </Animated.View>

      <View style={styles.cardContainer}>
        <ModeCard
          emoji="👨‍👩‍👧"
          title="Parent Mode"
          subtitle="Monitor vitals, manage schedule & get alerts"
          gradientColors={['#00b4d8', '#0077b6']}
          onPress={() => selectMode('parent')}
          delay={300}
        />
        <ModeCard
          emoji="🌟"
          title="Child Mode"
          subtitle="Follow your day & collect stars!"
          gradientColors={['#f77f00', '#d62828']}
          onPress={() => selectMode('child')}
          delay={500}
        />
      </View>

      <Animated.Text style={[styles.footer, { opacity: titleOpacity }]}>
        Tap your mode to begin
      </Animated.Text>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  circle: {
    position: 'absolute', borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.04)',
  },
  circleTop: { width: 350, height: 350, top: -100, right: -80 },
  circleBottom: { width: 280, height: 280, bottom: -60, left: -80 },
  header: { alignItems: 'center', marginBottom: 48 },
  appName: { fontSize: 42, fontWeight: '800', color: '#FFFFFF', letterSpacing: 1 },
  tagline: { fontSize: 16, color: 'rgba(255,255,255,0.8)', marginTop: 6, fontWeight: '500' },
  taglineSub: { fontSize: 14, color: 'rgba(255,255,255,0.5)', marginTop: 2 },
  cardContainer: { gap: 20, width: width * 0.85 },
  card: {
    borderRadius: 24, padding: 32, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
  },
  cardEmoji: { fontSize: 56, marginBottom: 12 },
  cardTitle: { fontSize: 24, fontWeight: '800', color: '#fff', marginBottom: 6 },
  cardSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.8)', textAlign: 'center', lineHeight: 18 },
  footer: { position: 'absolute', bottom: 40, color: 'rgba(255,255,255,0.3)', fontSize: 13 },
});
