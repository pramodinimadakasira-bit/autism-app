import React, { useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  Animated, StatusBar, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';
import { Colors } from '../../theme/colors';

const C = Colors.parent;
const { width } = Dimensions.get('window');

const StressBar = ({ level }) => {
  const config = {
    calm:     { color: C.good,    width: '25%', label: 'CALM',     icon: '😌' },
    elevated: { color: C.warning, width: '55%', label: 'ELEVATED', icon: '😟' },
    high:     { color: '#FF8C00', width: '75%', label: 'HIGH',     icon: '😰' },
    crisis:   { color: C.alert,   width: '100%', label: 'CRISIS',  icon: '🆘' },
  };
  const cfg = config[level] || config.calm;
  const anim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(anim, { toValue: 1, useNativeDriver: false, tension: 50, friction: 8 }).start();
  }, [level]);
  const animWidth = anim.interpolate({ inputRange: [0, 1], outputRange: ['0%', cfg.width] });

  return (
    <View style={styles.stressCard}>
      <View style={styles.stressHeader}>
        <Text style={styles.stressLabel}>Stress Level</Text>
        <View style={[styles.stressBadge, { backgroundColor: cfg.color + '33' }]}>
          <Text style={[styles.stressBadgeText, { color: cfg.color }]}>{cfg.icon} {cfg.label}</Text>
        </View>
      </View>
      <View style={styles.stressTrack}>
        <Animated.View style={[styles.stressFill, { width: animWidth, backgroundColor: cfg.color }]} />
      </View>
    </View>
  );
};

const VitalCard = ({ icon, label, value, unit, color }) => (
  <View style={[styles.vitalCard, { borderLeftColor: color }]}>
    <Text style={styles.vitalIcon}>{icon}</Text>
    <Text style={[styles.vitalValue, { color }]}>{value}<Text style={styles.vitalUnit}> {unit}</Text></Text>
    <Text style={styles.vitalLabel}>{label}</Text>
  </View>
);

const AlertRow = ({ alert }) => {
  const colors = { crisis: C.alert, high: '#FF8C00', warning: C.warning, help: '#E040FB' };
  const icons = { crisis: 'warning', high: 'alert-circle', warning: 'notifications', help: 'hand-right' };
  const color = colors[alert.level] || C.warning;
  const time = new Date(alert.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  return (
    <View style={[styles.alertRow, { borderLeftColor: color }]}>
      <Ionicons name={icons[alert.level] || 'notifications'} size={18} color={color} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={styles.alertMsg}>{alert.message}</Text>
        <Text style={styles.alertTime}>{time}</Text>
      </View>
    </View>
  );
};

export default function ParentDashboard({ navigation }) {
  const { childProfile, stressLevel, vitals, alerts, helpRequested, dismissHelp, simulateVitals } = useApp();
  const helpAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (helpRequested) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(helpAnim, { toValue: 1.08, duration: 400, useNativeDriver: true }),
          Animated.timing(helpAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
        ])
      ).start();
    } else {
      helpAnim.stopAnimation();
      helpAnim.setValue(1);
    }
  }, [helpRequested]);

  const completedTasks = useApp().schedule.filter(t => t.done).length;
  const totalTasks = useApp().schedule.length;

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[C.bg, '#0A1628']} style={StyleSheet.absoluteFill} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.topBar}>
          <View>
            <Text style={styles.greeting}>Good morning 👋</Text>
            <Text style={styles.childName}>{childProfile.name}</Text>
          </View>
          <TouchableOpacity style={styles.simBtn} onPress={simulateVitals}>
            <Ionicons name="refresh" size={14} color={C.accent} />
            <Text style={styles.simBtnText}>Simulate</Text>
          </TouchableOpacity>
        </View>

        {/* Help Alert Banner */}
        {helpRequested && (
          <Animated.View style={[styles.helpBanner, { transform: [{ scale: helpAnim }] }]}>
            <Text style={styles.helpBannerIcon}>🆘</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.helpBannerTitle}>Child Needs Help!</Text>
              <Text style={styles.helpBannerSub}>Tap to acknowledge</Text>
            </View>
            <TouchableOpacity style={styles.helpDismiss} onPress={dismissHelp}>
              <Text style={styles.helpDismissText}>Got it</Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {/* Stress Level */}
        <StressBar level={stressLevel} />

        {/* Vitals Grid */}
        <Text style={styles.sectionTitle}>Live Vitals</Text>
        <View style={styles.vitalsGrid}>
          <VitalCard icon="❤️" label="Heart Rate" value={vitals.heartRate} unit="bpm" color={C.alert} />
          <VitalCard icon="💨" label="SpO2" value={vitals.spo2} unit="%" color={C.good} />
          <VitalCard icon="⚡" label="GSR" value={vitals.gsr} unit="µS" color={C.warning} />
          <VitalCard icon="🌡️" label="Temp" value={vitals.temperature?.toFixed(1)} unit="°C" color={C.primaryLight} />
        </View>

        {/* Schedule Progress */}
        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.sectionTitle}>Today's Schedule</Text>
            <Text style={styles.progressCount}>{completedTasks}/{totalTasks}</Text>
          </View>
          <View style={styles.progressTrack}>
            <View style={[styles.progressFill, { width: `${(completedTasks / totalTasks) * 100}%` }]} />
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('ParentSchedule')}>
            <Text style={styles.viewAllLink}>View & Edit Schedule →</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Alerts */}
        <Text style={styles.sectionTitle}>Recent Alerts</Text>
        {alerts.length === 0 ? (
          <View style={styles.emptyAlerts}>
            <Text style={styles.emptyAlertsText}>✅ No alerts yet — all good!</Text>
          </View>
        ) : (
          alerts.slice(0, 6).map((a, i) => <AlertRow key={i} alert={a} />)
        )}

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 20 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  greeting: { color: C.textMuted, fontSize: 14 },
  childName: { color: C.text, fontSize: 26, fontWeight: '800', marginTop: 2 },
  simBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: C.accentSoft, paddingHorizontal: 12, paddingVertical: 7, borderRadius: 20 },
  simBtnText: { color: C.accent, fontSize: 12, fontWeight: '600' },

  helpBanner: {
    backgroundColor: '#FF3B3022', borderWidth: 1, borderColor: '#FF3B30',
    borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center',
    marginBottom: 16, gap: 10,
  },
  helpBannerIcon: { fontSize: 28 },
  helpBannerTitle: { color: '#FF3B30', fontWeight: '800', fontSize: 16 },
  helpBannerSub: { color: '#FF3B3088', fontSize: 12 },
  helpDismiss: { backgroundColor: '#FF3B30', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  helpDismissText: { color: '#fff', fontWeight: '700', fontSize: 13 },

  stressCard: { backgroundColor: C.card, borderRadius: 20, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: C.cardBorder },
  stressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  stressLabel: { color: C.text, fontWeight: '700', fontSize: 16 },
  stressBadge: { paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20 },
  stressBadgeText: { fontWeight: '700', fontSize: 13 },
  stressTrack: { height: 10, backgroundColor: C.cardBorder, borderRadius: 5, overflow: 'hidden' },
  stressFill: { height: '100%', borderRadius: 5 },

  sectionTitle: { color: C.text, fontWeight: '700', fontSize: 17, marginBottom: 12 },

  vitalsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 24 },
  vitalCard: {
    backgroundColor: C.card, borderRadius: 16, padding: 16,
    width: (width - 52) / 2, borderLeftWidth: 3,
    borderWidth: 1, borderColor: C.cardBorder,
  },
  vitalIcon: { fontSize: 22, marginBottom: 6 },
  vitalValue: { fontSize: 26, fontWeight: '800' },
  vitalUnit: { fontSize: 14, fontWeight: '400', color: C.textMuted },
  vitalLabel: { color: C.textMuted, fontSize: 12, marginTop: 2 },

  progressCard: { backgroundColor: C.card, borderRadius: 20, padding: 20, marginBottom: 24, borderWidth: 1, borderColor: C.cardBorder },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 0 },
  progressCount: { color: C.accent, fontWeight: '800', fontSize: 18 },
  progressTrack: { height: 8, backgroundColor: C.cardBorder, borderRadius: 4, marginVertical: 12, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: C.accent, borderRadius: 4 },
  viewAllLink: { color: C.accent, fontSize: 13, fontWeight: '600' },

  alertRow: {
    backgroundColor: C.card, borderRadius: 14, padding: 14,
    flexDirection: 'row', alignItems: 'center', marginBottom: 8,
    borderLeftWidth: 3, borderWidth: 1, borderColor: C.cardBorder,
  },
  alertMsg: { color: C.text, fontSize: 13, fontWeight: '500' },
  alertTime: { color: C.textMuted, fontSize: 11, marginTop: 2 },
  emptyAlerts: { backgroundColor: C.card, borderRadius: 14, padding: 20, alignItems: 'center', borderWidth: 1, borderColor: C.cardBorder },
  emptyAlertsText: { color: C.textMuted, fontSize: 14 },
});
