import { create } from 'zustand';
import { apiClient } from '../api/client';
import { syncWidgetData } from '../utils/widgetSync';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

const CACHE_KEY = 'cached_todos';

export interface Todo {
  _id: string;
  title: string;
  description?: string;
  status: 'pending' | 'completed';
  deadline?: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
  _isLocal?: boolean;
}

interface TodoState {
  todos: Todo[];
  isLoading: boolean;
  isOffline: boolean;
  fetchTodos: () => Promise<void>;
  addTodo: (todo: Partial<Todo>) => Promise<void>;
  updateTodo: (id: string, updates: Partial<Todo>) => Promise<void>;
  deleteTodo: (id: string) => Promise<void>;
  loadCachedTodos: () => Promise<void>;
}

async function saveTodosToCache(todos: Todo[]) {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(todos));
  } catch (e) {}
}

export const useTodoStore = create<TodoState>((set, get) => ({
  todos: [],
  isLoading: false,
  isOffline: false,

  loadCachedTodos: async () => {
    try {
      const cached = await AsyncStorage.getItem(CACHE_KEY);
      if (cached) {
        set({ todos: JSON.parse(cached) });
      }
    } catch (e) {}
  },

  fetchTodos: async () => {
    try {
      set({ isLoading: true });
      const netState = await NetInfo.fetch();

      if (!netState.isConnected) {
        set({ isOffline: true });
        await get().loadCachedTodos();
        set({ isLoading: false });
        return;
      }

      set({ isOffline: false });
      const res = await apiClient.get('/todos');
      const todos = res.data;
      set({ todos });
      await saveTodosToCache(todos);

      const pendingTask = todos.find((t: Todo) => t.status === 'pending');
      syncWidgetData(pendingTask ? pendingTask.title : 'All caught up!');
    } catch (e: any) {
      console.log('Fetch failed, loading cache');
      set({ isOffline: true });
      await get().loadCachedTodos();
    } finally {
      set({ isLoading: false });
    }
  },

  addTodo: async (todoData) => {
    const netState = await NetInfo.fetch();

    if (!netState.isConnected) {
      const localTodo: Todo = {
        _id: `local_${Date.now()}`,
        title: todoData.title || '',
        description: todoData.description,
        status: (todoData.status as 'pending' | 'completed') || 'pending',
        deadline: todoData.deadline,
        userId: 'local',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _isLocal: true,
      };
      set((state) => {
        const updated = [localTodo, ...state.todos];
        saveTodosToCache(updated);
        return { todos: updated, isOffline: true };
      });
      return;
    }

    try {
      const res = await apiClient.post('/todos', todoData);
      set((state) => {
        const updated = [res.data, ...state.todos];
        saveTodosToCache(updated);
        return { todos: updated };
      });
    } catch (e) {
      console.log('Failed to create todo online, saving locally');
      const localTodo: Todo = {
        _id: `local_${Date.now()}`,
        title: todoData.title || '',
        description: todoData.description,
        status: (todoData.status as 'pending' | 'completed') || 'pending',
        deadline: todoData.deadline,
        userId: 'local',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        _isLocal: true,
      };
      set((state) => {
        const updated = [localTodo, ...state.todos];
        saveTodosToCache(updated);
        return { todos: updated };
      });
    }
  },

  updateTodo: async (id, updates) => {
    // Find the full todo first so we can send the complete object
    const currentTodo = get().todos.find(t => t._id === id);
    if (!currentTodo) return;

    // Optimistic update
    const merged = { ...currentTodo, ...updates };
    set((state) => {
      const updated = state.todos.map(t => t._id === id ? merged : t);
      saveTodosToCache(updated);
      return { todos: updated };
    });

    const netState = await NetInfo.fetch();
    if (!netState.isConnected || id.startsWith('local_')) {
      return;
    }

    try {
      // Send the FULL todo object to the API, not just partial updates
      await apiClient.put(`/todos/${id}`, {
        title: merged.title,
        description: merged.description || '',
        status: merged.status,
        deadline: merged.deadline || null,
      });
    } catch (e: any) {
      console.log('Update failed:', e?.response?.data || e.message);
      // Don't rollback — keep local state
    }
  },

  deleteTodo: async (id) => {
    set((state) => {
      const updated = state.todos.filter(t => t._id !== id);
      saveTodosToCache(updated);
      return { todos: updated };
    });

    const netState = await NetInfo.fetch();
    if (!netState.isConnected || id.startsWith('local_')) {
      return;
    }

    try {
      await apiClient.delete(`/todos/${id}`);
    } catch (e) {
      console.log('Delete failed, keeping local state');
    }
  }
}));
