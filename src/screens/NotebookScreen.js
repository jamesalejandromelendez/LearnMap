import React, { useState } from 'react';
import {
  View, Text, FlatList, TextInput, StyleSheet,
  TouchableOpacity, Modal, Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useAppContext } from '../context/AppContext';

function formatDate() {
  const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const d = new Date();
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export default function NotebookScreen({ navigation }) {
  const { colors, notes, addNote, updateNote, deleteNote } = useAppContext();
  const [search, setSearch] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingNote, setEditingNote] = useState(null);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');

  const filtered = search.trim()
    ? notes.filter((n) =>
        n.title?.toLowerCase().includes(search.toLowerCase()),
      )
    : notes;

  function openNewNote() {
    setEditingNote(null);
    setNoteTitle('');
    setNoteContent('');
    setModalVisible(true);
  }

  function openEditNote(note) {
    setEditingNote(note);
    setNoteTitle(note.title);
    setNoteContent(note.content || '');
    setModalVisible(true);
  }

  async function handleSave() {
    const trimmedTitle = noteTitle.trim();
    const trimmedContent = noteContent.trim();
    if (!trimmedTitle) {
      Alert.alert('Título requerido', 'Escribe un título para la nota.');
      return;
    }
    try {
      if (editingNote) {
        await updateNote(editingNote.id, { title: trimmedTitle, content: trimmedContent });
      } else {
        await addNote({
          id: `note-${Date.now()}`,
          title: trimmedTitle,
          content: trimmedContent,
          date: formatDate(),
        });
      }
      setModalVisible(false);
      setEditingNote(null);
    } catch {
      Alert.alert('Error', 'No se pudo guardar la nota.');
    }
  }

  function handleDelete(noteId) {
    const confirmar = async () => {
      try {
        await deleteNote(noteId);
      } catch {
        Alert.alert('Error', 'No se pudo eliminar la nota.');
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('¿Estás seguro de eliminar esta nota?')) {
        confirmar();
      }
      return;
    }

    Alert.alert('Eliminar nota', '¿Estás seguro de eliminar esta nota?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Eliminar', style: 'destructive', onPress: confirmar },
    ]);
  }

  function renderItem({ item }) {
    return (
      <View style={[styles.entryCard, { backgroundColor: colors.surface }]}>
        <TouchableOpacity onPress={() => openEditNote(item)} activeOpacity={0.7}>
          <View style={styles.entryHeader}>
            <View style={[styles.entryIconWrap, { backgroundColor: colors.primaryLight }]}>
              <MaterialCommunityIcons name="note-text" size={18} color={colors.primary} />
            </View>
            <View style={styles.entryInfo}>
              <Text style={[styles.entryTitle, { color: colors.text }]}>{item.title}</Text>
              <Text style={[styles.entryDate, { color: colors.textTertiary }]}>{item.date}</Text>
            </View>
            <TouchableOpacity onPress={() => handleDelete(item.id)} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <MaterialCommunityIcons name="delete-outline" size={20} color={colors.textTertiary} />
            </TouchableOpacity>
          </View>
          {item.content ? (
            <Text style={[styles.entryNote, { color: colors.textSecondary }]} numberOfLines={3}>
              {item.content}
            </Text>
          ) : null}
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <>
            <TouchableOpacity
              style={[styles.insightsCard, { backgroundColor: colors.surface }]}
              onPress={() => navigation.navigate('ProgressInsights')}
              activeOpacity={0.85}
            >
              <MaterialCommunityIcons name="chart-line" size={24} color={colors.primary} />
              <View style={styles.insightsText}>
                <Text style={[styles.insightsTitle, { color: colors.text }]}>
                  Ver Progreso IA
                </Text>
                <Text style={[styles.insightsSub, { color: colors.textSecondary }]}>
                  Estadísticas, hitos y recomendaciones
                </Text>
              </View>
              <MaterialCommunityIcons name="chevron-right" size={22} color={colors.textTertiary} />
            </TouchableOpacity>

            <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <MaterialCommunityIcons name="magnify" size={20} color={colors.textTertiary} />
              <TextInput
                style={[styles.searchInput, { color: colors.text }]}
                placeholder="Buscar notas..."
                placeholderTextColor={colors.textTertiary}
                value={search}
                onChangeText={setSearch}
              />
              {search ? (
                <TouchableOpacity onPress={() => setSearch('')}>
                  <MaterialCommunityIcons name="close-circle" size={18} color={colors.textTertiary} />
                </TouchableOpacity>
              ) : null}
            </View>
          </>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <MaterialCommunityIcons name="book-open-page-variant-outline" size={48} color={colors.textTertiary} />
            <Text style={[styles.emptyText, { color: colors.textTertiary }]}>
              {search.trim() ? 'Sin resultados' : 'Aún no tienes notas. Crea una nueva.'}
            </Text>
          </View>
        }
        renderItem={renderItem}
      />

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={openNewNote}
        activeOpacity={0.85}
      >
        <MaterialCommunityIcons name="plus" size={28} color="#FFFFFF" />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.surface }]}>
            <View style={styles.modalHeader}>
              <Text style={[styles.modalTitle, { color: colors.text }]}>
                {editingNote ? 'Editar nota' : 'Nueva nota'}
              </Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <MaterialCommunityIcons name="close" size={24} color={colors.textTertiary} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={[styles.modalInput, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder="Título de la nota"
              placeholderTextColor={colors.textTertiary}
              value={noteTitle}
              onChangeText={setNoteTitle}
            />
            <TextInput
              style={[styles.modalTextArea, { backgroundColor: colors.background, color: colors.text, borderColor: colors.border }]}
              placeholder="Escribe tu nota aquí..."
              placeholderTextColor={colors.textTertiary}
              value={noteContent}
              onChangeText={setNoteContent}
              multiline
              textAlignVertical="top"
            />
            <TouchableOpacity
              style={[styles.modalSave, { backgroundColor: colors.primary }]}
              onPress={handleSave}
              activeOpacity={0.85}
            >
              <Text style={styles.modalSaveText}>Guardar</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  list: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  insightsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    padding: 18,
    marginBottom: 16,
    marginTop: 8,
    elevation: 8,
    shadowColor: '#5B57FF',
    shadowOpacity: 0.15,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 8 },
  },
  insightsText: {
    flex: 1,
    marginLeft: 14,
  },
  insightsTitle: {
    fontSize: 16,
    fontWeight: '800',
    marginBottom: 2,
  },
  insightsSub: {
    fontSize: 12,
    fontWeight: '500',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    height: 46,
    marginBottom: 16,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  entryCard: {
    borderRadius: 22,
    padding: 18,
    marginBottom: 14,
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
  },
  entryHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  entryIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#EEF2FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  entryInfo: {
    flex: 1,
  },
  entryTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  entryDate: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  entryScore: {
    fontSize: 14,
    fontWeight: '800',
    marginLeft: 8,
  },
  entryNote: {
    fontSize: 13,
    lineHeight: 19,
    marginTop: 10,
    marginLeft: 48,
  },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyText: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 12,
    shadowColor: '#5B57FF',
    shadowOpacity: 0.4,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
  },
  modalInput: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 14,
  },
  modalTextArea: {
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontWeight: '500',
    minHeight: 140,
    marginBottom: 20,
  },
  modalSave: {
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
  },
  modalSaveText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '800',
  },
});
