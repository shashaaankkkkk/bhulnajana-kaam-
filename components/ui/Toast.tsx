import React, { useEffect } from 'react';
import { StyleSheet, Text, View, Dimensions, Platform, TouchableOpacity } from 'react-native';
import Animated, { FadeInUp, FadeOutUp, SlideInUp, SlideOutUp } from 'react-native-reanimated';
import { AlertCircle, CheckCircle2, X } from 'lucide-react-native';
import { Colors } from '../../constants/theme';

const { width } = Dimensions.get('window');

interface ToastProps {
  visible: boolean;
  message: string;
  type?: 'error' | 'success';
  onHide: () => void;
}

export const Toast = ({ visible, message, type = 'error', onHide }: ToastProps) => {
  useEffect(() => {
    if (visible) {
      const timer = setTimeout(() => {
        onHide();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [visible, onHide]);

  if (!visible) return null;

  const isError = type === 'error';
  const bgColor = isError ? '#FEF2F2' : '#F0FDF4';
  const borderColor = isError ? '#FECACA' : '#BBF7D0';
  const iconColor = isError ? Colors.error : Colors.success;

  return (
    <Animated.View
      entering={SlideInUp.duration(400)}
      exiting={SlideOutUp.duration(300)}
      style={[styles.container, { backgroundColor: bgColor, borderColor }]}
    >
      <View style={styles.content}>
        {isError ? (
          <AlertCircle color={iconColor} size={20} />
        ) : (
          <CheckCircle2 color={iconColor} size={20} />
        )}
        <Text style={[styles.message, { color: isError ? '#991B1B' : '#166534' }]}>
          {message}
        </Text>
      </View>
      <TouchableOpacity onPress={onHide} style={styles.closeBtn}>
        <X color={isError ? '#F87171' : '#4ADE80'} size={18} />
      </TouchableOpacity>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: 20,
    right: 20,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 14,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 8,
    zIndex: 9999,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  message: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  closeBtn: {
    padding: 4,
  },
});
