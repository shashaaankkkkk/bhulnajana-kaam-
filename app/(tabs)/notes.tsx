import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Modal, KeyboardAvoidingView, Platform, Alert, ScrollView, Dimensions, TextInput } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useNoteStore, Note } from '../../store/useNoteStore';
import { Colors, Layout, Typography } from '../../constants/theme';
import { Plus, X, Trash2, Edit3, FileText } from 'lucide-react-native';
import { Input } from '../../components/ui/Input';
import { LinearGradient } from 'expo-linear-gradient';
import { OfflineBanner } from '../../components/ui/OfflineBanner';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 52) / 2;

const CARD_COLORS = [
  ['#EDE9FE', '#DDD6FE'],  // Purple
  ['#E0F2FE', '#BAE6FD'],  // Blue
  ['#FEE2E2', '#FECACA'],  // Red
  ['#D1FAE5', '#A7F3D0'],  // Green
  ['#FEF3C7', '#FDE68A'],  // Amber
];

export default function NotesScreen() {
  const { notes, isLoading, isOffline, fetchNotes, addNote, updateNote, deleteNote } = useNoteStore();
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    fetchNotes();
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchNotes();
    setRefreshing(false);
  };

  const openModal = (note?: Note) => {
    if (note) {
      setEditingNote(note);
      setTitle(note.title);
      setContent(note.content);
    } else {
      setEditingNote(null);
      setTitle('');
      setContent('');
    }
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Title is required');
      return;
    }
    if (editingNote) {
      await updateNote(editingNote._id, { title, content });
    } else {
      await addNote({ title, content: content || ' ' });
    }
    setModalVisible(false);
  };

  const handleDelete = (id: string) => {
    Alert.alert('Delete Note', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', onPress: () => deleteNote(id), style: 'destructive' }
    ]);
  };

  const renderNote = ({ item, index }: { item: Note; index: number }) => {
    const colorPair = CARD_COLORS[index % CARD_COLORS.length];
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.noteCard, { backgroundColor: colorPair[0] }]}
        onPress={() => openModal(item)}
      >
        <View style={styles.cardTop}>
          <FileText size={16} color={Colors.textMuted} />
          <TouchableOpacity onPress={() => handleDelete(item._id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
            <Trash2 size={14} color={Colors.textMuted} />
          </TouchableOpacity>
        </View>
        <Text style={styles.cardTitle} numberOfLines={2}>{item.title}</Text>
        <Text style={styles.cardPreview} numberOfLines={4}>
          {item.content.replace(/[#*_`[\]()]/g, '')}
        </Text>
        <Text style={styles.cardDate}>
          {new Date(item.updatedAt || item.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSubtitle}>Your workspace</Text>
          <Text style={styles.headerTitle}>Notes</Text>
        </View>
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{notes.length}</Text>
        </View>
      </View>

      <OfflineBanner visible={isOffline} />

      <FlatList
        data={notes}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        numColumns={2}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
        renderItem={renderNote}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyEmoji}>📝</Text>
              <Text style={styles.emptyTitle}>No notes yet</Text>
              <Text style={styles.emptySubtitle}>Create your first note with markdown</Text>
            </View>
          ) : null
        }
      />

      <TouchableOpacity style={styles.fab} onPress={() => openModal()} activeOpacity={0.85}>
        <LinearGradient colors={['#6C47FF', '#8B5CF6']} style={styles.fabGradient}>
          <Plus color="#fff" size={28} strokeWidth={2.5} />
        </LinearGradient>
      </TouchableOpacity>

      {/* Note Editor Modal */}
      <Modal animationType="slide" transparent visible={modalVisible} onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView style={styles.modalOverlay} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <TouchableOpacity style={{ flex: 0.1 }} activeOpacity={1} onPress={() => setModalVisible(false)} />
          <View style={styles.modalContent}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editingNote ? 'Edit Note' : 'New Note'}</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)} style={styles.modalClose}>
                <X color={Colors.textMuted} size={20} />
              </TouchableOpacity>
            </View>
            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              <Input
                label="TITLE"
                placeholder="Note title..."
                value={title}
                onChangeText={setTitle}
              />
              <Text style={styles.fieldLabel}>CONTENT (MARKDOWN)</Text>
              <View style={styles.editorContainer}>
                <TextInput
                  placeholder="Write your note here... supports **markdown**"
                  placeholderTextColor={Colors.textMuted}
                  value={content}
                  onChangeText={setContent}
                  multiline
                  style={styles.editor}
                />
              </View>

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={handleSave}
                disabled={!title.trim()}
                style={[styles.saveButton, !title.trim() && { opacity: 0.4 }]}
              >
                <LinearGradient
                  colors={['#00F0FF', '#6C47FF']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.saveGradient}
                >
                  <Text style={styles.saveText}>{editingNote ? 'Update Note' : 'Save Note'}</Text>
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
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 64 : 48,
    paddingBottom: 16,
  },
  headerSubtitle: {
    fontSize: 14,
    color: Colors.textMuted,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: 'bold',
    color: Colors.text,
    letterSpacing: -0.5,
  },
  countBadge: {
    backgroundColor: Colors.primary + '25',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 4,
  },
  countText: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  listContainer: {
    padding: 16,
    paddingBottom: 100,
  },
  row: {
    justifyContent: 'space-between',
    gap: 12,
  },
  noteCard: {
    width: CARD_WIDTH,
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  cardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: 6,
    lineHeight: 22,
  },
  cardPreview: {
    fontSize: 13,
    color: Colors.textMuted,
    lineHeight: 18,
    marginBottom: 10,
  },
  cardDate: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  emptyContainer: {
    alignItems: 'center',
    marginTop: 80,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    borderRadius: 28,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.5,
    shadowRadius: 12,
    elevation: 10,
  },
  fabGradient: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: 24,
    flex: 1,
    maxHeight: '90%',
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.textMuted,
    alignSelf: 'center',
    marginBottom: 16,
    opacity: 0.4,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: Colors.text,
  },
  modalClose: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surfaceLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    letterSpacing: 1,
    fontWeight: '600',
    marginBottom: 8,
  },
  editorContainer: {
    marginBottom: 16,
  },
  editor: {
    height: 200,
    textAlignVertical: 'top',
    color: Colors.text,
    fontSize: 15,
    lineHeight: 22,
    backgroundColor: Colors.surfaceLight,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  saveButton: {
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 24,
  },
  saveGradient: {
    paddingVertical: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveText: {
    fontSize: 17,
    fontWeight: '700',
    color: '#fff',
  },
});
