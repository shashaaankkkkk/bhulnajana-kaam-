import { create } from 'zustand';
import { apiClient } from '../api/client';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

const CACHE_KEY = 'cached_notes';

export interface Note {
  _id: string;
  title: string;
  content: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  _isLocal?: boolean;
}

interface NoteState {
  notes: Note[];
  isLoading: boolean;
  isOffline: boolean;
  fetchNotes: () => Promise<void>;
  addNote: (data: Partial<Note>) => Promise<void>;
  updateNote: (id: string, updates: Partial<Note>) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  loadCachedNotes: () => Promise<void>;
}

async function saveNotesToCache(notes: Note[]) {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(notes));
  } catch (e) {
    // silent
  }
}

export const useNoteStore = create<NoteState>((set, get) => ({
  notes: [],
  isLoading: false,
  isOffline: false,

  loadCachedNotes: async () => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        set({ notes: JSON.parse(cached) });
      }
    } catch (e) {
      // silent
    }
  },

  fetchNotes: async () => {
    try {
      set({ isLoading: true });
      const netState = await NetInfo.fetch();

      if (!netState.isConnected) {
        set({ isOffline: true });
        await get().loadCachedNotes();
        set({ isLoading: false });
        return;
      }

      set({ isOffline: false });
      const res = await apiClient.get('/notes');
      const notes = res.data;
      set({ notes });
      await saveNotesToCache(notes);
    } catch (e) {
      console.log('Fetch notes failed, loading cache');
      set({ isOffline: true });
      await get().loadCachedNotes();
    } finally {
      set({ isLoading: false });
    }
  },

  addNote: async (noteData) => {
    const netState = await NetInfo.fetch();

    if (!netState.isConnected) {
      const localNote: Note = {
        _id: `local_${Date.now()}`,
        title: noteData.title || '',
        content: noteData.content || '',
        userId: 'local',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _isLocal: true,
      };
      set((state) => {
        const updated = [localNote, ...state.notes];
        saveNotesToCache(updated);
        return { notes: updated, isOffline: true };
      });
      return;
    }

    try {
      const res = await apiClient.post('/notes', noteData);
      set((state) => {
        const updated = [res.data, ...state.notes];
        saveNotesToCache(updated);
        return { notes: updated };
      });
    } catch (e) {
      console.log('Failed to create note, saving locally');
      const localNote: Note = {
        _id: `local_${Date.now()}`,
        title: noteData.title || '',
        content: noteData.content || '',
        userId: 'local',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _isLocal: true,
      };
      set((state) => {
        const updated = [localNote, ...state.notes];
        saveNotesToCache(updated);
        return { notes: updated };
      });
    }
  },

  updateNote: async (id, updates) => {
    set((state) => {
      const updated = state.notes.map(n => n._id === id ? { ...n, ...updates } : n);
      saveNotesToCache(updated);
      return { notes: updated };
    });

    const netState = await NetInfo.fetch();
    if (!netState.isConnected || id.startsWith('local_')) {
      return;
    }

    try {
      await apiClient.put(`/notes/${id}`, updates);
    } catch (e) {
      console.log('Note update failed, keeping local');
    }
  },

  deleteNote: async (id) => {
    set((state) => {
      const updated = state.notes.filter(n => n._id !== id);
      saveNotesToCache(updated);
      return { notes: updated };
    });

    const netState = await NetInfo.fetch();
    if (!netState.isConnected || id.startsWith('local_')) {
      return;
    }

    try {
      await apiClient.delete(`/notes/${id}`);
    } catch (e) {
      console.log('Note delete failed, keeping local');
    }
  }
}));
