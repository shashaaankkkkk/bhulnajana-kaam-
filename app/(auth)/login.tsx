import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, TouchableOpacity, Dimensions, ScrollView } from 'react-native';
import { Toast } from '../../components/ui/Toast';
import { Input } from '../../components/ui/Input';
import { Colors, Layout } from '../../constants/theme';
import { apiClient } from '../../api/client';
import { useAuthStore } from '../../store/useAuthStore';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight } from 'lucide-react-native';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ visible: false, message: '', type: 'error' as 'error' | 'success' });
  const { setToken, setUser } = useAuthStore();
  const router = useRouter();

  const handleLogin = async () => {
    if (!email || !password) {
      setToast({ visible: true, message: 'Please enter email and password', type: 'error' });
      return;
    }
    try {
      setLoading(true);
      const res = await apiClient.post('/mobile/login', { email, password });
      await setToken(res.data.token);
      setUser(res.data.user);
      router.replace('/(tabs)');
    } catch (error: any) {
      setToast({ visible: true, message: error.response?.data?.message || 'Invalid credentials', type: 'error' });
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
        <LinearGradient
          colors={['#6C47FF30', '#0EA5E920', 'transparent']}
          style={styles.orb}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        />
      </View>

      <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.brandingContainer}>
            <View style={styles.logoCircle}>
              <Text style={styles.logoText}>✦</Text>
            </View>
            <Text style={styles.appName}>Kaam</Text>
          </View>

          <View style={styles.header}>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to your workspace</Text>
          </View>

          <View style={styles.form}>
            <Input label="EMAIL" placeholder="Enter your email" keyboardType="email-address" autoCapitalize="none" value={email} onChangeText={setEmail} />
            <Input label="PASSWORD" placeholder="Enter your password" secureTextEntry value={password} onChangeText={setPassword} />

            <TouchableOpacity activeOpacity={0.85} onPress={handleLogin} disabled={loading} style={[styles.signInButton, loading && { opacity: 0.6 }]}>
              <LinearGradient colors={['#6C47FF', '#8B5CF6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.signInGradient}>
                <Text style={styles.signInText}>{loading ? 'Signing In...' : 'Sign In'}</Text>
                {!loading && <ArrowRight size={20} color="#fff" />}
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={styles.footerText}>Don't have an account? </Text>
              <TouchableOpacity onPress={() => router.push('/(auth)/register')}>
                <Text style={styles.link}>Sign Up</Text>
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
  orbContainer: { position: 'absolute', top: -80, right: -80 },
  orb: { width: width * 0.8, height: width * 0.8, borderRadius: width * 0.4, opacity: 0.6 },
  keyboardView: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 28 },
  brandingContainer: { alignItems: 'center', marginBottom: 32 },
  logoCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 12, shadowColor: Colors.primary, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.3, shadowRadius: 16, elevation: 10 },
  logoText: { fontSize: 30, color: '#fff' },
  appName: { fontSize: 22, fontWeight: 'bold', color: Colors.text, letterSpacing: 2, textTransform: 'uppercase' },
  header: { marginBottom: 32 },
  title: { fontSize: 28, fontWeight: 'bold', color: Colors.text, marginBottom: 6, textAlign: 'center' },
  subtitle: { fontSize: 16, color: Colors.textMuted, textAlign: 'center' },
  form: { width: '100%' },
  signInButton: { marginTop: 8, borderRadius: 14, overflow: 'hidden', shadowColor: Colors.primary, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.25, shadowRadius: 12, elevation: 8 },
  signInGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 18, gap: 8 },
  signInText: { fontSize: 17, fontWeight: '700', color: '#FFFFFF' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { fontSize: 15, color: Colors.textMuted },
  link: { fontSize: 15, color: Colors.primary, fontWeight: 'bold' }
});
