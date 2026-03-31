import React, { useEffect, useState, useMemo } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Platform, Dimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Calendar as RNCalendar } from 'react-native-calendars';
import { useTodoStore, Todo } from '../../store/useTodoStore';
import { Colors, Layout } from '../../constants/theme';
import { Clock, CheckCircle, Circle, ChevronRight } from 'lucide-react-native';
import { TodoItem } from '../../components/ui/TodoItem';
import { OfflineBanner } from '../../components/ui/OfflineBanner';

const { width } = Dimensions.get('window');

export default function CalendarScreen() {
  const { todos, isOffline, fetchTodos, updateTodo, deleteTodo } = useTodoStore();
  const [selectedDate, setSelectedDate] = useState(() => {
    const d = new Date();
    return d.toISOString().split('T')[0]; // YYYY-MM-DD
  });

  useEffect(() => {
    fetchTodos();
  }, []);

  // Build marked dates from todos with deadlines
  const markedDates = useMemo(() => {
    const marks: Record<string, any> = {};

    todos.forEach(todo => {
      if (todo.deadline) {
        const dateKey = new Date(todo.deadline).toISOString().split('T')[0];
        const isPending = todo.status === 'pending';
        if (!marks[dateKey]) {
          marks[dateKey] = {
            marked: true,
            dots: [{ color: isPending ? Colors.primary : Colors.success }],
          };
        } else {
          marks[dateKey].dots.push({ color: isPending ? Colors.primary : Colors.success });
        }
      }
    });

    // Add selected date styling
    if (marks[selectedDate]) {
      marks[selectedDate] = {
        ...marks[selectedDate],
        selected: true,
        selectedColor: Colors.primary,
      };
    } else {
      marks[selectedDate] = {
        selected: true,
        selectedColor: Colors.primary,
      };
    }

    return marks;
  }, [todos, selectedDate]);

  // Filter todos for selected date
  const todosForDate = useMemo(() => {
    return todos.filter(todo => {
      if (!todo.deadline) return false;
      const deadlineDate = new Date(todo.deadline).toISOString().split('T')[0];
      return deadlineDate === selectedDate;
    }).sort((a, b) => {
      if (a.status !== b.status) return a.status === 'pending' ? -1 : 1;
      return new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime();
    });
  }, [todos, selectedDate]);

  // Get all todos without deadlines
  const todosWithoutDeadline = useMemo(() => {
    return todos.filter(todo => !todo.deadline && todo.status === 'pending');
  }, [todos]);

  const formatSelectedDate = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    if (selectedDate === todayStr) return 'Today';
    if (selectedDate === tomorrowStr) return 'Tomorrow';
    return d.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  };

  const renderTodo = ({ item }: { item: Todo }) => {
    return (
      <TodoItem 
        todo={item} 
        onToggle={(id, status) => updateTodo(id, { status })}
        onDelete={deleteTodo}
      />
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <View style={styles.header}>
        <Text style={styles.headerSubtitle}>Deadlines & Events</Text>
        <Text style={styles.headerTitle}>Calendar</Text>
      </View>

      <OfflineBanner visible={isOffline} />

      {/* Calendar Widget */}
      <View style={styles.calendarContainer}>
        <RNCalendar
          markingType="multi-dot"
          markedDates={markedDates}
          onDayPress={(day: any) => setSelectedDate(day.dateString)}
          theme={{
            backgroundColor: 'transparent',
            calendarBackground: 'transparent',
            textSectionTitleColor: Colors.textMuted,
            selectedDayBackgroundColor: Colors.primary,
            selectedDayTextColor: '#ffffff',
            todayTextColor: Colors.primary,
            dayTextColor: Colors.text,
            textDisabledColor: '#D1D5DB',
            dotColor: Colors.primary,
            selectedDotColor: '#ffffff',
            arrowColor: Colors.primary,
            monthTextColor: Colors.text,
            textDayFontWeight: '500',
            textMonthFontWeight: 'bold',
            textDayHeaderFontWeight: '500',
            textDayFontSize: 15,
            textMonthFontSize: 18,
            textDayHeaderFontSize: 12,
          }}
        />
      </View>

      {/* Tasks for selected date */}
      <View style={styles.dateHeader}>
        <Text style={styles.dateTitle}>{formatSelectedDate()}</Text>
        <View style={styles.countChip}>
          <Text style={styles.countChipText}>{todosForDate.length} task{todosForDate.length !== 1 ? 's' : ''}</Text>
        </View>
      </View>

      <FlatList
        data={todosForDate}
        keyExtractor={(item) => item._id}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        renderItem={renderTodo}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No tasks scheduled for this day</Text>
          </View>
        }
        ListFooterComponent={
          todosWithoutDeadline.length > 0 ? (
            <View style={styles.unscheduledSection}>
              <Text style={styles.unscheduledTitle}>
                {todosWithoutDeadline.length} task{todosWithoutDeadline.length !== 1 ? 's' : ''} without deadline
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: Platform.OS === 'ios' ? 64 : 48,
    paddingBottom: 8,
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
  calendarContainer: {
    marginHorizontal: 12,
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 4,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
  },
  dateTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.text,
  },
  countChip: {
    backgroundColor: Colors.primary + '20',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
  },
  countChipText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  todoCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    marginBottom: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  todoCardCompleted: {
    opacity: 0.5,
  },
  todoIndicator: {
    width: 4,
  },
  todoContent: {
    flex: 1,
    padding: 14,
  },
  todoHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  todoTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
    flex: 1,
  },
  todoTitleCompleted: {
    textDecorationLine: 'line-through',
    color: Colors.textMuted,
  },
  todoDesc: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 4,
    marginLeft: 28,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 6,
    marginLeft: 28,
  },
  timeText: {
    fontSize: 12,
    color: Colors.textMuted,
    fontWeight: '500',
  },
  emptyContainer: {
    paddingVertical: 24,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: Colors.textMuted,
  },
  unscheduledSection: {
    backgroundColor: Colors.surfaceLight,
    borderRadius: 12,
    padding: 14,
    marginTop: 10,
    alignItems: 'center',
  },
  unscheduledTitle: {
    fontSize: 13,
    color: Colors.textMuted,
    fontWeight: '500',
  },
});
