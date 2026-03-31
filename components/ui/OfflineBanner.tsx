import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { WifiOff } from 'lucide-react-native';

export const OfflineBanner = ({ visible }: { visible: boolean }) => {
  if (!visible) return null;

  return (
    <View style={styles.container}>
      <WifiOff size={14} color="#92400E" />
      <Text style={styles.text}>Offline · Changes saved locally</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF3C7',
    paddingVertical: 8,
    paddingHorizontal: 16,
    marginHorizontal: 20,
    marginBottom: 8,
    borderRadius: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
  },
  text: {
    fontSize: 13,
    color: '#92400E',
    fontWeight: '600',
  },
});
