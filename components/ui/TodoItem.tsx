import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition } from 'react-native-reanimated';
import { Check, Trash2, Clock } from 'lucide-react-native';
import { Colors, Layout as ThemeLayout } from '../../constants/theme';
import { Todo } from '../../store/useTodoStore';

interface TodoItemProps {
  todo: Todo;
  onToggle: (id: string, status: 'pending' | 'completed') => void;
  onDelete: (id: string) => void;
}

export const TodoItem = ({ todo, onToggle, onDelete }: TodoItemProps) => {
  const isCompleted = todo.status === 'completed';

  const getDeadlineInfo = () => {
    if (!todo.deadline) return null;
    const deadline = new Date(todo.deadline);
    const now = new Date();
    const diffMs = deadline.getTime() - now.getTime();
    const diffHours = diffMs / (1000 * 60 * 60);

    let urgencyColor = Colors.secondary;
    let label = '';

    if (diffMs < 0) {
      urgencyColor = Colors.error;
      label = 'Overdue';
    } else if (diffHours < 3) {
      urgencyColor = Colors.accent;
      label = 'Due soon';
    } else if (diffHours < 24) {
      urgencyColor = Colors.warning;
      label = 'Today';
    } else {
      label = deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }

    return { urgencyColor, label, time: deadline.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) };
  };

  const deadlineInfo = getDeadlineInfo();

  return (
    <Animated.View
      layout={LinearTransition.springify()}
      entering={FadeIn.duration(300)}
      exiting={FadeOut.duration(200)}
    >
      <TouchableOpacity
        activeOpacity={0.7}
        onPress={() => onToggle(todo._id, isCompleted ? 'pending' : 'completed')}
        style={[styles.container, isCompleted && styles.containerCompleted]}
      >
        {/* Left accent stripe */}
        {!isCompleted && deadlineInfo && (
          <View style={[styles.accentStripe, { backgroundColor: deadlineInfo.urgencyColor }]} />
        )}
        {!isCompleted && !deadlineInfo && (
          <View style={[styles.accentStripe, { backgroundColor: Colors.primary }]} />
        )}
        {isCompleted && (
          <View style={[styles.accentStripe, { backgroundColor: Colors.success }]} />
        )}

        <View style={styles.mainContent}>
          <View style={styles.topRow}>
            <View style={[styles.checkbox, isCompleted && styles.checkboxCompleted]}>
              {isCompleted && <Check size={14} color="#fff" strokeWidth={3} />}
            </View>

            <View style={styles.textContent}>
              <Text style={[styles.title, isCompleted && styles.titleCompleted]} numberOfLines={1}>
                {todo.title}
              </Text>
              {todo.description ? (
                <Text style={[styles.description, isCompleted && styles.descriptionCompleted]} numberOfLines={2}>
                  {todo.description}
                </Text>
              ) : null}
            </View>

            <TouchableOpacity
              onPress={() => onDelete(todo._id)}
              style={styles.deleteButton}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Trash2 size={16} color={isCompleted ? Colors.textMuted : Colors.accent} />
            </TouchableOpacity>
          </View>

          {deadlineInfo && (
            <View style={styles.deadlineRow}>
              <View style={[styles.deadlineBadge, { backgroundColor: isCompleted ? Colors.border : deadlineInfo.urgencyColor + '15' }]}>
                <Clock size={12} color={isCompleted ? Colors.textMuted : deadlineInfo.urgencyColor} />
                <Text style={[styles.deadlineText, { color: isCompleted ? Colors.textMuted : deadlineInfo.urgencyColor }]}>
                   {deadlineInfo.label} · {deadlineInfo.time}
                </Text>
              </View>
            </View>
          )}
        </View>
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  containerCompleted: {
    opacity: 0.55,
  },
  accentStripe: {
    width: 4,
  },
  mainContent: {
    flex: 1,
    padding: 16,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  checkboxCompleted: {
    backgroundColor: Colors.success,
    borderColor: Colors.success,
  },
  textContent: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    lineHeight: 22,
  },
  titleCompleted: {
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  description: {
    fontSize: 13,
    color: Colors.textMuted,
    marginTop: 4,
    lineHeight: 18,
  },
  descriptionCompleted: {
    textDecorationLine: 'line-through',
  },
  deleteButton: {
    padding: 6,
    marginLeft: 8,
  },
  deadlineRow: {
    marginTop: 10,
    marginLeft: 36,
  },
  deadlineBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    gap: 5,
  },
  deadlineText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
