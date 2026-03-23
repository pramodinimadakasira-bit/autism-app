import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Switch, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { Colors } from '../theme/colors';

export default function Settings({ navigation }) {
  const { mode, setMode, childProfile, updateChildProfile, calmingMode, toggleCalmingMode } = useApp();
  const C = mode === 'parent' ? Colors.parent : {
    bg: '#FFF8F0', card: '#FFFFFF', cardBorder: '#E0E0E0',
    text: '#2D2D2D', textMuted: '#888888', accent: '#FF8C42',
    accentSoft: '#FF8C4222',
  };

  const [name, setName] = useState(childProfile.name);
  const [age, setAge] = useState(String(childProfile.age));
  const [saved, setSaved] = useState(false);

  const saveProfile = () => {
    updateChildProfile({ name, age: parseInt(age) || childProfile.age });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const switchMode = () => {
    setMode(null);
    navigation.replace('ModeSelector');
  };

  const Row = ({ icon, label, children }) => (
    <View style={[styles.row, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
      <View style={styles.rowLeft}>
        <Ionicons name={icon} size={20} color={C.accent} style={{ marginRight: 12 }} />
        <Text style={[styles.rowLabel, { color: C.text }]}>{label}</Text>
      </View>
      {children}
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar barStyle={mode === 'parent' ? 'light-content' : 'dark-content'} />
      <LinearGradient
        colors={mode === 'parent' ? [Colors.parent.bg, '#0A1628'] : ['#FFF8F0', '#FFE8D0']}
        style={StyleSheet.absoluteFill}
      />

      <View style={[styles.topBar, { borderBottomColor: C.cardBorder }]}>
        <Text style={[styles.title, { color: C.text }]}>Settings</Text>
        <View style={[styles.modeBadge, { backgroundColor: C.accentSoft }]}>
          <Text style={[styles.modeBadgeText, { color: C.accent }]}>
            {mode === 'parent' ? '👨‍👩‍👧 Parent' : '🌟 Child'} Mode
          </Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Child Profile */}
        <Text style={[styles.section, { color: C.textMuted }]}>CHILD PROFILE</Text>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
          <Text style={[styles.inputLabel, { color: C.textMuted }]}>Child's Name</Text>
          <TextInput
            style={[styles.input, { backgroundColor: mode === 'parent' ? Colors.parent.bg : Colors.gray100, color: C.text, borderColor: C.cardBorder }]}
            value={name} onChangeText={setName} placeholder="Enter name"
            placeholderTextColor={C.textMuted}
          />
          <Text style={[styles.inputLabel, { color: C.textMuted, marginTop: 12 }]}>Age</Text>
          <TextInput
            style={[styles.input, { backgroundColor: mode === 'parent' ? Colors.parent.bg : Colors.gray100, color: C.text, borderColor: C.cardBorder }]}
            value={age} onChangeText={setAge} keyboardType="numeric" placeholder="Age"
            placeholderTextColor={C.textMuted}
          />
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: C.accent }]} onPress={saveProfile}
          >
            <Text style={styles.saveBtnText}>{saved ? '✅ Saved!' : 'Save Profile'}</Text>
          </TouchableOpacity>
        </View>

        {/* App Settings */}
        <Text style={[styles.section, { color: C.textMuted }]}>APP SETTINGS</Text>
        <Row icon="moon" label="Calming Mode">
          <Switch
            value={calmingMode}
            onValueChange={toggleCalmingMode}
            trackColor={{ true: C.accent }}
          />
        </Row>

        {/* About */}
        <Text style={[styles.section, { color: C.textMuted }]}>ABOUT</Text>
        <View style={[styles.card, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
          <Text style={[styles.aboutTitle, { color: C.text }]}>🧩 RoutineAI</Text>
          <Text style={[styles.aboutText, { color: C.textMuted }]}>
            An intelligent daily routine assistant for children with Autism Spectrum Disorder.
          </Text>
          <Text style={[styles.aboutText, { color: C.textMuted, marginTop: 8 }]}>
            Version 1.0.0 · Built with ❤️ for ASD families
          </Text>
        </View>

        {/* Switch Mode */}
        <TouchableOpacity style={styles.switchBtn} onPress={switchMode}>
          <Ionicons name="swap-horizontal" size={18} color="#fff" />
          <Text style={styles.switchBtnText}>Switch Mode</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 20 },
  topBar: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1 },
  title: { fontSize: 26, fontWeight: '800' },
  modeBadge: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20 },
  modeBadgeText: { fontWeight: '700', fontSize: 13 },
  section: { fontSize: 11, fontWeight: '700', letterSpacing: 1.5, textTransform: 'uppercase', marginTop: 24, marginBottom: 10 },
  card: { borderRadius: 20, padding: 20, borderWidth: 1 },
  row: { borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8, borderWidth: 1 },
  rowLeft: { flexDirection: 'row', alignItems: 'center' },
  rowLabel: { fontSize: 15, fontWeight: '600' },
  inputLabel: { fontSize: 12, fontWeight: '600', marginBottom: 6 },
  input: { borderRadius: 12, padding: 13, fontSize: 15, borderWidth: 1, marginBottom: 4 },
  saveBtn: { borderRadius: 14, padding: 14, alignItems: 'center', marginTop: 16 },
  saveBtnText: { color: '#fff', fontWeight: '800', fontSize: 15 },
  aboutTitle: { fontSize: 18, fontWeight: '800', marginBottom: 8 },
  aboutText: { fontSize: 14, lineHeight: 20 },
  switchBtn: { backgroundColor: '#6C63FF', borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 30 },
  switchBtnText: { color: '#fff', fontWeight: '800', fontSize: 16 },
});
