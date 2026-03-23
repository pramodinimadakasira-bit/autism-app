import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Modal, StatusBar,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../../context/AppContext';
import { Colors } from '../../theme/colors';

const C = Colors.parent;

const EMOJI_OPTIONS = ['🌅','🥣','👕','📚','🍎','⚽','🍱','😴','🎨','🧩','🍽️','🌙','🛁','🎮','🎵','🏃','🧸','✏️'];

export default function ParentSchedule() {
  const { schedule, updateSchedule } = useApp();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState({ time: '', title: '', icon: '📚' });

  const openAdd = () => {
    setEditingTask(null);
    setForm({ time: '', title: '', icon: '📚' });
    setModalVisible(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({ time: task.time, title: task.title, icon: task.icon });
    setModalVisible(true);
  };

  const saveTask = () => {
    if (!form.title || !form.time) return;
    let updated;
    if (editingTask) {
      updated = schedule.map(t => t.id === editingTask.id ? { ...t, ...form } : t);
    } else {
      const newTask = { id: Date.now().toString(), ...form, done: false };
      updated = [...schedule, newTask].sort((a, b) => a.time.localeCompare(b.time));
    }
    updateSchedule(updated);
    setModalVisible(false);
  };

  const deleteTask = (id) => {
    updateSchedule(schedule.filter(t => t.id !== id));
  };

  const resetDone = () => {
    updateSchedule(schedule.map(t => ({ ...t, done: false })));
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" />
      <LinearGradient colors={[C.bg, '#0A1628']} style={StyleSheet.absoluteFill} />

      <View style={styles.topBar}>
        <Text style={styles.title}>Schedule Manager</Text>
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <TouchableOpacity style={styles.resetBtn} onPress={resetDone}>
            <Ionicons name="refresh" size={16} color={C.warning} />
          </TouchableOpacity>
          <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
            <Ionicons name="add" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        {schedule.map(task => (
          <View key={task.id} style={[styles.taskRow, task.done && styles.taskRowDone]}>
            <Text style={styles.taskEmoji}>{task.icon}</Text>
            <View style={{ flex: 1 }}>
              <Text style={[styles.taskTitle, task.done && styles.taskTitleDone]}>{task.title}</Text>
              <Text style={styles.taskTime}>{task.time}</Text>
            </View>
            {task.done && <Ionicons name="checkmark-circle" size={20} color={C.good} style={{ marginRight: 8 }} />}
            <TouchableOpacity onPress={() => openEdit(task)} style={styles.iconBtn}>
              <Ionicons name="pencil" size={16} color={C.textMuted} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deleteTask(task.id)} style={styles.iconBtn}>
              <Ionicons name="trash" size={16} color={C.alert} />
            </TouchableOpacity>
          </View>
        ))}
        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{editingTask ? 'Edit Task' : 'Add Task'}</Text>
            <TextInput
              style={styles.input} placeholder="Time (e.g. 09:00)"
              placeholderTextColor={C.textMuted} value={form.time}
              onChangeText={t => setForm(f => ({ ...f, time: t }))}
            />
            <TextInput
              style={styles.input} placeholder="Task name"
              placeholderTextColor={C.textMuted} value={form.title}
              onChangeText={t => setForm(f => ({ ...f, title: t }))}
            />
            <Text style={styles.emojiLabel}>Pick an icon:</Text>
            <View style={styles.emojiGrid}>
              {EMOJI_OPTIONS.map(e => (
                <TouchableOpacity
                  key={e} onPress={() => setForm(f => ({ ...f, icon: e }))}
                  style={[styles.emojiOption, form.icon === e && styles.emojiSelected]}
                >
                  <Text style={styles.emojiText}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setModalVisible(false)}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={saveTask}>
                <Text style={styles.saveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scroll: { paddingHorizontal: 20, paddingBottom: 20 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16 },
  title: { color: C.text, fontSize: 22, fontWeight: '800' },
  addBtn: { backgroundColor: C.accent, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  resetBtn: { backgroundColor: C.warningSoft, width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  taskRow: { backgroundColor: C.card, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: C.cardBorder },
  taskRowDone: { opacity: 0.55 },
  taskEmoji: { fontSize: 28, marginRight: 14 },
  taskTitle: { color: C.text, fontSize: 15, fontWeight: '600' },
  taskTitleDone: { textDecorationLine: 'line-through', color: C.textMuted },
  taskTime: { color: C.textMuted, fontSize: 12, marginTop: 2 },
  iconBtn: { padding: 6, marginLeft: 4 },
  modalOverlay: { flex: 1, backgroundColor: '#000000AA', justifyContent: 'flex-end' },
  modalCard: { backgroundColor: C.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28 },
  modalTitle: { color: C.text, fontSize: 20, fontWeight: '800', marginBottom: 20 },
  input: { backgroundColor: C.bg, color: C.text, borderRadius: 12, padding: 14, marginBottom: 12, fontSize: 15, borderWidth: 1, borderColor: C.cardBorder },
  emojiLabel: { color: C.textMuted, fontSize: 13, marginBottom: 10 },
  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 },
  emojiOption: { width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg },
  emojiSelected: { backgroundColor: C.accentSoft, borderWidth: 2, borderColor: C.accent },
  emojiText: { fontSize: 22 },
  modalActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, backgroundColor: C.bg, borderRadius: 14, padding: 16, alignItems: 'center' },
  cancelText: { color: C.textMuted, fontWeight: '700' },
  saveBtn: { flex: 1, backgroundColor: C.accent, borderRadius: 14, padding: 16, alignItems: 'center' },
  saveText: { color: '#001B15', fontWeight: '800' },
});
