import React, { useRef, useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, Dimensions, StatusBar, Modal,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { useApp } from '../../context/AppContext';
import { Colors } from '../../theme/colors';

const C = Colors.child;
const { width } = Dimensions.get('window');

const StarRow = ({ count }) => {
  const stars = Math.min(count, 20);
  return (
    <View style={styles.starRow}>
      {Array.from({ length: stars }).map((_, i) => (
        <Text key={i} style={styles.starIcon}>⭐</Text>
      ))}
      {count > 20 && <Text style={styles.starMore}>+{count - 20} more!</Text>}
    </View>
  );
};

const TaskCard = ({ task, onComplete }) => {
  const scale = useRef(new Animated.Value(1)).current;
  const [celebrated, setCelebrated] = useState(false);

  const handlePress = async () => {
    if (task.done) return;
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.9, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1.1, useNativeDriver: true }),
      Animated.spring(scale, { toValue: 1, useNativeDriver: true }),
    ]).start();
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCelebrated(true);
    setTimeout(() => { onComplete(task.id); }, 600);
  };

  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <TouchableOpacity
        style={[styles.taskCard, task.done && styles.taskCardDone]}
        onPress={handlePress} activeOpacity={0.85}
      >
        <View style={[styles.taskIconBg, task.done && styles.taskIconBgDone]}>
          <Text style={styles.taskEmoji}>{task.icon}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.taskTitle, task.done && styles.taskTitleDone]}>{task.title}</Text>
          <Text style={styles.taskTime}>{task.time}</Text>
        </View>
        {task.done
          ? <Text style={styles.checkmark}>✅</Text>
          : <View style={styles.tapHint}><Text style={styles.tapHintText}>Tap!</Text></View>
        }
        {celebrated && !task.done && <Text style={styles.celebrationEmoji}>🎉</Text>}
      </TouchableOpacity>
    </Animated.View>
  );
};

export default function ChildHome() {
  const { schedule, markTaskDone, stars, requestHelp, calmingMode, childProfile } = useApp();
  const [showHelp, setShowHelp] = useState(false);
  const bounceAnim = useRef(new Animated.Value(1)).current;
  const bgOpacity = useRef(new Animated.Value(0)).current;

  const completedCount = schedule.filter(t => t.done).length;
  const nextTask = schedule.find(t => !t.done);

  useEffect(() => {
    // Bounce the star count
    Animated.loop(
      Animated.sequence([
        Animated.spring(bounceAnim, { toValue: 1.08, useNativeDriver: true, tension: 80 }),
        Animated.spring(bounceAnim, { toValue: 1, useNativeDriver: true, tension: 80 }),
      ])
    ).start();

    // Calming mode fade
    Animated.timing(bgOpacity, {
      toValue: calmingMode ? 1 : 0, duration: 800, useNativeDriver: false,
    }).start();
  }, [calmingMode]);

  const handleHelp = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    requestHelp();
    setShowHelp(true);
    setTimeout(() => setShowHelp(false), 3000);
  };

  const bgColor = bgOpacity.interpolate({ inputRange: [0, 1], outputRange: ['#FFF8F0', '#E8F4F8'] });

  return (
    <Animated.View style={[styles.container, { backgroundColor: bgColor }]}>
      <StatusBar barStyle="dark-content" />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Greeting */}
        <View style={styles.headerArea}>
          <Text style={styles.greeting}>Hello, {childProfile.name}! 👋</Text>
          <Text style={styles.subGreeting}>Let's have a great day!</Text>
        </View>

        {/* Stars Counter */}
        <Animated.View style={[styles.starsCard, { transform: [{ scale: bounceAnim }] }]}>
          <LinearGradient colors={['#FFD700', '#FF8C00']} style={styles.starsGradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}>
            <Text style={styles.starsTitle}>⭐ Your Stars</Text>
            <Text style={styles.starsCount}>{stars}</Text>
            <Text style={styles.starsHint}>Complete tasks to earn more!</Text>
          </LinearGradient>
        </Animated.View>

        {/* Star display row */}
        {stars > 0 && (
          <View style={styles.starDisplayCard}>
            <StarRow count={stars} />
          </View>
        )}

        {/* Progress */}
        <View style={styles.progressCard}>
          <Text style={styles.progressTitle}>Today's Progress 🗓️</Text>
          <Text style={styles.progressNumbers}>{completedCount} of {schedule.length} done</Text>
          <View style={styles.progressTrack}>
            <Animated.View style={[styles.progressFill, { width: `${(completedCount / schedule.length) * 100}%` }]} />
          </View>
          {completedCount === schedule.length && (
            <Text style={styles.allDone}>🎊 Amazing! You did everything today!</Text>
          )}
        </View>

        {/* Next Up */}
        {nextTask && (
          <View style={styles.nextUpCard}>
            <Text style={styles.nextUpLabel}>Next up...</Text>
            <View style={styles.nextUpRow}>
              <Text style={styles.nextUpEmoji}>{nextTask.icon}</Text>
              <View>
                <Text style={styles.nextUpTitle}>{nextTask.title}</Text>
                <Text style={styles.nextUpTime}>at {nextTask.time}</Text>
              </View>
            </View>
          </View>
        )}

        {/* Schedule */}
        <Text style={styles.sectionTitle}>My Day 📋</Text>
        {schedule.map(task => (
          <TaskCard key={task.id} task={task} onComplete={markTaskDone} />
        ))}

        {/* Calming Mode */}
        {calmingMode && (
          <View style={styles.calmCard}>
            <Text style={styles.calmTitle}>💙 Calming Mode</Text>
            <Text style={styles.calmText}>Take a deep breath... in... and out...</Text>
            <Text style={styles.calmText}>You are safe. You are loved. 🌊</Text>
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Help Button */}
      <View style={styles.helpContainer}>
        <TouchableOpacity style={styles.helpBtn} onPress={handleHelp} activeOpacity={0.8}>
          <LinearGradient colors={['#FF6B6B', '#CC0000']} style={styles.helpGradient}>
            <Text style={styles.helpBtnIcon}>🆘</Text>
            <Text style={styles.helpBtnText}>I Need Help!</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Help Sent Confirmation */}
      <Modal visible={showHelp} transparent animationType="fade">
        <View style={styles.helpModalOverlay}>
          <View style={styles.helpModal}>
            <Text style={styles.helpModalIcon}>📣</Text>
            <Text style={styles.helpModalTitle}>Message Sent!</Text>
            <Text style={styles.helpModalText}>Your parent has been notified. They're coming! 💙</Text>
          </View>
        </View>
      </Modal>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 20 },
  headerArea: { marginBottom: 20 },
  greeting: { fontSize: 30, fontWeight: '900', color: C.text },
  subGreeting: { fontSize: 16, color: C.textMuted, marginTop: 4 },

  starsCard: { marginBottom: 14 },
  starsGradient: { borderRadius: 24, padding: 24, alignItems: 'center' },
  starsTitle: { fontSize: 18, fontWeight: '800', color: '#fff' },
  starsCount: { fontSize: 72, fontWeight: '900', color: '#fff', lineHeight: 80 },
  starsHint: { fontSize: 13, color: 'rgba(255,255,255,0.8)' },

  starDisplayCard: { backgroundColor: C.card, borderRadius: 20, padding: 16, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 },
  starRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  starIcon: { fontSize: 22 },
  starMore: { fontSize: 14, color: C.accent, fontWeight: '700', alignSelf: 'center' },

  progressCard: { backgroundColor: C.card, borderRadius: 20, padding: 20, marginBottom: 16, shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 10, elevation: 3 },
  progressTitle: { fontSize: 17, fontWeight: '800', color: C.text },
  progressNumbers: { fontSize: 13, color: C.textMuted, marginTop: 2, marginBottom: 10 },
  progressTrack: { height: 12, backgroundColor: C.green + '22', borderRadius: 6, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: C.green, borderRadius: 6 },
  allDone: { color: C.green, fontWeight: '700', marginTop: 10, fontSize: 15, textAlign: 'center' },

  nextUpCard: { backgroundColor: C.purple + '15', borderRadius: 20, padding: 16, marginBottom: 20, borderWidth: 1.5, borderColor: C.purple + '33' },
  nextUpLabel: { fontSize: 12, color: C.purple, fontWeight: '700', marginBottom: 8, textTransform: 'uppercase' },
  nextUpRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  nextUpEmoji: { fontSize: 36 },
  nextUpTitle: { fontSize: 18, fontWeight: '800', color: C.text },
  nextUpTime: { fontSize: 13, color: C.textMuted },

  sectionTitle: { fontSize: 20, fontWeight: '800', color: C.text, marginBottom: 12 },

  taskCard: {
    backgroundColor: C.card, borderRadius: 20, padding: 18,
    flexDirection: 'row', alignItems: 'center', marginBottom: 10,
    shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 10, elevation: 3,
  },
  taskCardDone: { backgroundColor: C.green + '15', shadowOpacity: 0 },
  taskIconBg: { width: 56, height: 56, borderRadius: 16, backgroundColor: C.accentSoft, alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  taskIconBgDone: { backgroundColor: C.green + '22' },
  taskEmoji: { fontSize: 30 },
  taskTitle: { fontSize: 16, fontWeight: '700', color: C.text },
  taskTitleDone: { color: C.textMuted, textDecorationLine: 'line-through' },
  taskTime: { fontSize: 12, color: C.textMuted, marginTop: 2 },
  checkmark: { fontSize: 24 },
  tapHint: { backgroundColor: C.accent + '22', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10 },
  tapHintText: { color: C.accent, fontWeight: '800', fontSize: 12 },
  celebrationEmoji: { position: 'absolute', top: -10, right: 10, fontSize: 28 },

  calmCard: { backgroundColor: '#E8F4F8', borderRadius: 20, padding: 24, alignItems: 'center', marginTop: 16 },
  calmTitle: { fontSize: 20, fontWeight: '800', color: '#0077B6', marginBottom: 10 },
  calmText: { fontSize: 16, color: '#0077B6', textAlign: 'center', marginBottom: 6, lineHeight: 24 },

  helpContainer: { position: 'absolute', bottom: 30, left: 20, right: 20 },
  helpBtn: { borderRadius: 24, overflow: 'hidden', shadowColor: '#FF0000', shadowOpacity: 0.4, shadowRadius: 16, elevation: 10 },
  helpGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 20, gap: 10 },
  helpBtnIcon: { fontSize: 28 },
  helpBtnText: { fontSize: 22, fontWeight: '900', color: '#fff' },

  helpModalOverlay: { flex: 1, backgroundColor: '#000000AA', alignItems: 'center', justifyContent: 'center' },
  helpModal: { backgroundColor: '#fff', borderRadius: 28, padding: 36, alignItems: 'center', width: width * 0.8 },
  helpModalIcon: { fontSize: 56, marginBottom: 12 },
  helpModalTitle: { fontSize: 26, fontWeight: '900', color: C.text, marginBottom: 8 },
  helpModalText: { fontSize: 16, color: C.textMuted, textAlign: 'center', lineHeight: 24 },
});
