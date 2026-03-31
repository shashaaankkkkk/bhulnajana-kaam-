import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import { Toast } from '../../components/ui/Toast';
import { Input } from '../../components/ui/Input';
import { Colors, Layout } from '../../constants/theme';
import { apiClient } from '../../api/client';
import { useAuthStore } from '../../store/useAuthStore';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { UserPlus, ArrowRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'error' as 'error' | 'success' });
  const { setToken, setUser } = useAuthStore();
  const router = useRouter();

  const handleRegister = async () => {
    if (!name || !email || !password) {
      setToast({ visible: true, message: 'Please fill all fields', type: 'error' });
      return;
    }
    try {
      setLoading(true);
      const res = await apiClient.post('/mobile/register', { name, email, password });
      await setToken(res.data.token);
      setUser(res.data.user);
      router.replace('/(tabs)');
    } catch (error: any) {
      setToast({ visible: true, message: error.response?.data?.message || 'Could not register', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />
      <Toast 
        visible={toast.visible} 
        message={toast.message} 
        type={toast.type} 
        onHide={() => setToast(prev => ({ ...prev, visible: false }))} 
      />
      <View style={styles.orbContainer}>
        <LinearGradient colors={['#0EA5E930', '#6C47FF20', 'transparent']} style={styles.orb} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} />
      </View>

      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brandingContainer}>
            <View style={styles.logoCircle}>
              <UserPlus size={32} color="#fff" />
            </View>
          </View>

          <View style={styles.header}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>Set up your workspace in seconds</Text>
          </View>

          <View style={styles.form}>
            <Input label="FULL NAME" placeholder="Enter your full name" value={name} onChangeText={setName} />
            <Input label="EMAIL" placeholder="Enter your email" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
            <Input label="PASSWORD" placeholder="Create a strong password" secureTextEntry value={password} onChangeText={setPassword} />

            <TouchableOpacity activeOpacity={0.85} onPress={handleRegister} disabled={loading} style={[styles.signUpButton, loading && { opacity: 0.6 }]}>
              <LinearGradient colors={['#0EA5E9', '#6C47FF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.signUpGradient}>
                <Text style={styles.signUpText}>{loading ? 'Creating...' : 'Create Account'}</Text>
                {!loading && <ArrowRight size={20} color="#fff" />}
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Already have an account? </Text>
              <TouchableOpacity onPress={() => router.back()}>
                <Text style={styles.link}>Sign In</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  orbContainer: { position: 'absolute', bottom: -100, left: -100 },
  orb: { width: width * 0.8, height: width * 0.8, borderRadius: width * 0.4, opacity: 0.5 },
  keyboardView: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 28 },
  brandingContainer: { alignItems: 'center', marginBottom: 24 },
  logoCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.secondary, alignItems: 'center', justifyContent: 'center', shadowColor: Colors.secondary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 10 },
  header: { marginBottom: 28 },
  title: { fontSize: 28, fontWeight: 'bold', color: Colors.text, textAlign: 'center', marginBottom: 6 },
  subtitle: { fontSize: 16, color: Colors.textMuted, textAlign: 'center' },
  form: { width: '100%' },
  signUpButton: { marginTop: 8, borderRadius: 14, overflow: 'hidden', shadowColor: Colors.secondary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 8 },
  signUpGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, gap: 8 },
  signUpText: { fontSize: 17, fontWeight: '700', color: '#fff' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { fontSize: 15, color: Colors.textMuted },
  link: { fontSize: 15, color: Colors.primary, fontWeight: 'bold' }
});
