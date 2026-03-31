import DateTimePicker from '@react-native-community/datetimepicker';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { Calendar, Clock, Plus, X } from 'lucide-react-native';
import React, { useEffect, useMemo, useState } from 'react';
import { Dimensions, FlatList, KeyboardAvoidingView, Modal, Platform, RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Input } from '../../components/ui/Input';
import { OfflineBanner } from '../../components/ui/OfflineBanner';
import { Toast } from '../../components/ui/Toast';
import { TodoItem } from '../../components/ui/TodoItem';
import { Colors } from '../../constants/theme';
import { useTodoStore } from '../../store/useTodoStore';

const { width } = Dimensions.get('window');

export default function TodosScreen() {
  const { todos, isLoading, isOffline, fetchTodos, updateTodo, deleteTodo, addTodo } = useTodoStore();
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [deadline, setDeadline] = useState<Date | null>(null);
  const [pickerMode, setPickerMode] = useState<'date' | 'time' | null>(null);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'error' as 'error' | 'success' });
  const [filter, setFilter] = useState<'all' | 'pending' | 'completed'>('all');
  const [isPrioritySort, setIsPrioritySort] = useState(true);

  useEffect(() => { fetchTodos(); }, []);

  const onRefresh = async () => { setRefreshing(true); await fetchTodos(); setRefreshing(false); };
  const handleToggle = (id: string, status: 'pending' | 'completed') => { updateTodo(id, { status }); };
  const handleDelete = (id: string) => { deleteTodo(id); };

  const handleCreate = async () => {
    if (!newTitle.trim()) {
      setToast({ visible: true, message: 'Please enter a task title', type: 'error' });
      return;
    }
    const payload: any = { title: newTitle.trim(), description: newDesc.trim(), status: 'pending' };
    if (deadline) payload.deadline = deadline.toISOString();
    await addTodo(payload);
    setModalVisible(false);
    setNewTitle(''); setNewDesc(''); setDeadline(null);
  };

  const openModal = () => { setNewTitle(''); setNewDesc(''); setDeadline(null); setPickerMode(null); setModalVisible(true); };

  const stats = useMemo(() => {
    const pending = todos.filter(t => t.status === 'pending').length;
    const completed = todos.filter(t => t.status === 'completed').length;
    return { pending, completed, total: todos.length };
  }, [todos]);

  const sortedTodos = useMemo(() => {
    const filtered = todos.filter(t => filter === 'all' ? true : t.status === filter);

    return filtered.sort((a, b) => {
      if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;

      // If both are pending, sort strictly by deadline priority (closest first)
      if (a.status === 'pending' && isPrioritySort) {
        if (a.deadline && b.deadline) {
          return new Date(a.deadline).getTime() - new Date(b.deadline).getTime();
        }
        // Items WITH deadline come before items WITHOUT deadline
        if (a.deadline && !b.deadline) return -1;
        if (!a.deadline && b.deadline) return 1;
      }

      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [todos, filter, isPrioritySort]);

  const onPickerChange = (_: any, selectedDate?: Date) => {
    if (pickerMode === 'date' && selectedDate) {
      const d = deadline ? new Date(deadline) : new Date();
      d.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
      setDeadline(d);
      setPickerMode(null);
      // Show time picker after a brief delay
      setTimeout(() => setPickerMode('time'), 400);
    } else if (pickerMode === 'time' && selectedDate) {
      const d = deadline ? new Date(deadline) : new Date();
      d.setHours(selectedDate.getHours(), selectedDate.getMinutes());
      setDeadline(d);
      setPickerMode(null);
    } else {
      setPickerMode(null);
    }
  };

  // Quick deadline presets
  const setPreset = (hours: number) => {
    const d = new Date();
    d.setHours(d.getHours() + hours);
    setDeadline(d);
  };

  const greetingHour = new Date().getHours();
  const greeting = greetingHour < 12 ? 'Good Morning' : greetingHour < 17 ? 'Good Afternoon' : 'Good Evening';

  const renderHeader = () => (
    <View style={styles.headerContainer}>
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting}</Text>
          <Text style={styles.title}>My Tasks</Text>
        </View>
      </View>

      {/* Stats as Interactive Filters */}
      <View style={styles.statsRow}>
        <TouchableOpacity
          style={{ flex: 1 }}
          onPress={() => setFilter(filter === 'pending' ? 'all' : 'pending')}
          activeOpacity={0.7}
        >
          <View style={[styles.statCard, { backgroundColor: '#4F46E5' }, filter === 'pending' && styles.statCardActive]}>
            <Text style={[styles.statNumber, { color: '#FFFFFF' }]}>{stats.pending}</Text>
            <Text style={[styles.statLabel, { color: '#FFFFFF' }]}>Pending</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ flex: 1 }}
          onPress={() => setFilter(filter === 'completed' ? 'all' : 'completed')}
          activeOpacity={0.7}
        >
          <View style={[styles.statCard, { backgroundColor: '#10B981' }, filter === 'completed' && styles.statCardActive]}>
            <Text style={[styles.statNumber, { color: '#FFFFFF' }]}>{stats.completed}</Text>
            <Text style={[styles.statLabel, { color: '#FFFFFF' }]}>Done</Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          style={{ flex: 1 }}
          onPress={() => setFilter('all')}
          activeOpacity={0.7}
        >
          <View style={[styles.statCard, { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#E2E8F0' }, filter === 'all' && styles.statCardActive]}>
            <Text style={[styles.statNumber, { color: '#000000' }]}>{stats.total}</Text>
            <Text style={[styles.statLabel, { color: '#000000' }]}>All</Text>
          </View>
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={styles.priorityRow}
        activeOpacity={0.6}
        onPress={() => setIsPrioritySort(!isPrioritySort)}
      >
        <Text style={styles.priorityText}>
          Sort: {isPrioritySort ? 'Priority focus (Tasks due soonest)' : 'Latest Created'}
        </Text>
      </TouchableOpacity>

      <OfflineBanner visible={isOffline} />
    </View>
  );

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Toast
        visible={toast.visible}
        message={toast.message}
        type={toast.type}
        onHide={() => setToast(prev => ({ ...prev, visible: false }))}
      />
      
      <FlatList
        data={sortedTodos}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={renderHeader}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        renderItem={({ item }) => (<TodoItem todo={item} onToggle={handleToggle} onDelete={handleDelete} />)}
        ListEmptyComponent={!isLoading ? (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyEmoji}>🎯</Text>
            <Text style={styles.emptyTitle}>No tasks yet</Text>
            <Text style={styles.emptySubtitle}>Tap + to create your first task</Text>
          </View>
        ) : null}
      />

      {/* FAB */}
      <TouchableOpacity style={styles.fab} onPress={openModal} activeOpacity={0.85}>
        <LinearGradient colors={['#6C47FF', '#8B5CF6']} style={styles.fabGradient}>
          <Plus color="#fff" size={28} strokeWidth={2.5} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Create Task Modal */}
      <Modal animationType="slide" transparent visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={() => setModalVisible(false)} />
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>New Task</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalClose}>
                <X color={Colors.textMuted} size={20} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Input label="TASK TITLE" placeholder="What needs to be done?" value={newTitle} onChangeText={setNewTitle} />
              <Input label="DESCRIPTION" placeholder="Add details..." value={newDesc} onChangeText={setNewDesc} multiline numberOfLines={3} style={{ height: 80, textAlignVertical: 'top' }} />

              {/* Deadline Section */}
              <Text style={styles.fieldLabel}>DEADLINE</Text>

              {/* Quick Presets */}
              <View style={styles.presetRow}>
                {[
                  { label: 'In 1h', hours: 1 },
                  { label: 'In 3h', hours: 3 },
                  { label: 'Tomorrow', hours: 24 },
                  { label: 'In 3 days', hours: 72 },
                ].map((preset) => (
                  <TouchableOpacity
                    key={preset.label}
                    style={[styles.presetChip, deadline && Math.abs(new Date().getTime() + preset.hours * 3600000 - deadline.getTime()) < 60000 && styles.presetChipActive]}
                    onPress={() => setPreset(preset.hours)}
                  >
                    <Text style={[styles.presetText, deadline && Math.abs(new Date().getTime() + preset.hours * 3600000 - deadline.getTime()) < 60000 && styles.presetTextActive]}>
                      {preset.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Custom Date/Time Chooser */}
              <View style={styles.dateTimeRow}>
                <TouchableOpacity style={styles.dateTimeButton} onPress={() => setPickerMode('date')}>
                  <Calendar size={18} color={deadline ? Colors.primary : Colors.textMuted} />
                  <Text style={[styles.dateTimeText, deadline && { color: Colors.text }]}>
                    {deadline ? deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Pick date'}
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.dateTimeButton} onPress={() => setPickerMode('time')}>
                  <Clock size={18} color={deadline ? Colors.primary : Colors.textMuted} />
                  <Text style={[styles.dateTimeText, deadline && { color: Colors.text }]}>
                    {deadline ? deadline.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Pick time'}
                  </Text>
                </TouchableOpacity>
                {deadline && (
                  <TouchableOpacity style={styles.clearBtn} onPress={() => setDeadline(null)}>
                    <X size={14} color={Colors.textMuted} />
                  </TouchableOpacity>
                )}
              </View>

              {pickerMode && (
                <View style={styles.pickerContainer}>
                  <DateTimePicker
                    value={deadline || new Date()}
                    mode={pickerMode}
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onPickerChange}
                    minimumDate={pickerMode === 'date' ? new Date() : undefined}
                    themeVariant="light"
                    textColor={Colors.text}
                  />
                </View>
              )}

              {/* Save */}
              <TouchableOpacity activeOpacity={0.85} onPress={handleCreate} disabled={!newTitle.trim()} style={[styles.saveButton, !newTitle.trim() && { opacity: 0.4 }]}>
                <LinearGradient colors={['#6C47FF', '#8B5CF6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.saveGradient}>
                  <Text style={styles.saveText}>Create Task</Text>
                </LinearGradient>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  headerContainer: { paddingBottom: 2 },
  header: { paddingHorizontal: 20, paddingTop: Platform.OS === 'ios' ? 64 : 48, paddingBottom: 12 },
  greeting: { fontSize: 14, color: Colors.textMuted, letterSpacing: 0.5, marginBottom: 2 },
  title: { fontSize: 30, fontWeight: 'bold', color: Colors.text, letterSpacing: -0.5 },
  statsRow: { flexDirection: 'row', paddingHorizontal: 12, gap: 10, marginTop: 10, marginBottom: 35 },
  statCard: { flex: 1, minHeight: 95, paddingVertical: 18, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  statCardActive: { transform: [{ scale: 1.05 }], shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 10, elevation: 8, borderWidth: 1, borderColor: 'rgba(0,0,0,0.1)' },
  statNumber: { fontSize: 28, fontWeight: '900', color: '#fff', marginBottom: 2 },
  statLabel: { fontSize: 13, fontWeight: '700', color: '#fff' },
  priorityRow: { paddingHorizontal: 20, marginBottom: 20, marginTop: 5 },
  priorityText: { fontSize: 14, color: Colors.primary, fontWeight: '700', letterSpacing: 0.3 },
  listContainer: { padding: 20, paddingTop: 4, paddingBottom: 100 },
  emptyContainer: { alignItems: 'center', marginTop: 60 },
  emptyEmoji: { fontSize: 48, marginBottom: 12 },
  emptyTitle: { fontSize: 18, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  emptySubtitle: { fontSize: 14, color: Colors.textMuted },
  fab: { position: 'absolute', bottom: 24, right: 24, borderRadius: 28, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.3, shadowRadius: 12, elevation: 10 },
  fabGradient: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.25)' },
  modalContent: { backgroundColor: Colors.surface, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, maxHeight: '90%', shadowColor: '#000', shadowOffset: { width: 0, height: -4 }, shadowOpacity: 0.1, shadowRadius: 12, elevation: 20 },
  modalHandle: { width: 40, height: 4, borderRadius: 2, backgroundColor: Colors.border, alignSelf: 'center', marginBottom: 16 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 22, fontWeight: 'bold', color: Colors.text },
  modalClose: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.surfaceLight, alignItems: 'center', justifyContent: 'center' },
  fieldLabel: { fontSize: 12, color: Colors.textMuted, letterSpacing: 1, fontWeight: '600', marginBottom: 8 },

  // Preset chips
  presetRow: { flexDirection: 'row', gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  presetChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: Colors.surfaceLight, borderWidth: 1, borderColor: Colors.border },
  presetChipActive: { backgroundColor: Colors.primary + '15', borderColor: Colors.primary },
  presetText: { fontSize: 13, fontWeight: '600', color: Colors.textMuted },
  presetTextActive: { color: Colors.primary },

  // Date/Time row
  dateTimeRow: { flexDirection: 'row', gap: 10, marginBottom: 20, alignItems: 'center' },
  dateTimeButton: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surfaceLight, paddingHorizontal: 14, paddingVertical: 12, borderRadius: 12, gap: 8, borderWidth: 1, borderColor: Colors.border },
  dateTimeText: { fontSize: 14, color: Colors.textMuted, fontWeight: '500' },
  clearBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: Colors.surfaceLight, alignItems: 'center', justifyContent: 'center' },

  pickerContainer: { backgroundColor: Colors.surfaceLight, borderRadius: 14, marginBottom: 16, overflow: 'hidden' },

  saveButton: { marginTop: 4, borderRadius: 14, overflow: 'hidden', marginBottom: 20 },
  saveGradient: { paddingVertical: 18, alignItems: 'center', justifyContent: 'center' },
  saveText: { fontSize: 17, fontWeight: '700', color: '#fff' },
});
