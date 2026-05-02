import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Modal, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

import { useAuth } from '@/context/auth-context';
import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import { API_URL } from '@/constants/configs';

const BRAND = {
  primary: '#386641',
  primaryHover: '#294c30',
  bg: '#faf9f6',
  textDark: '#2c352b',
  textMid: '#4a5448',
  textLight: '#768074',
  highlight: '#a8d5a2',
  card: '#f6f5f0',
  inputBorder: '#e0e3dc',
};

const BACKGROUND_IMAGE =
  'https://images.unsplash.com/photo-1472214103451-9374bd1c798e?q=80&w=2000&auto=format&fit=crop';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalTitle, setModalTitle] = useState('');
  const [modalMessage, setModalMessage] = useState('');
  const [modalTone, setModalTone] = useState<'success' | 'error' | 'info'>('info');
  const [afterModal, setAfterModal] = useState<string | null>(null);
  const router = useRouter();
  const { login } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const openStatusModal = (title: string, message: string, tone: 'success' | 'error' | 'info', after?: string) => {
    setModalTitle(title);
    setModalMessage(message);
    setModalTone(tone);
    setAfterModal(after ?? null);
    setModalVisible(true);
  };

  const closeStatusModal = () => {
    setModalVisible(false);
    const nextAction = afterModal;
    setAfterModal(null);
    if (nextAction) {
      router.replace(nextAction as any);
    }
  };

  const handleLogin = async () => {
    // Simple validation
    if (!email || !password) {
      openStatusModal('Missing details', 'Please enter both email and password.', 'error');
      return;
    }

    if (!email.includes('@')) {
      openStatusModal('Invalid email', 'Please enter a valid email address.', 'error');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password: password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      // Successful login
      await login(data);
      setLoading(false);
      
      let targetRoute = '/(tabs)/dashboard';
      if (data.role === 'admin') targetRoute = '/workers';
      if (data.role === 'manager') targetRoute = '/(tabs)/manager';
      
      openStatusModal('Welcome back', `${data.name}, login successful.`, 'success', targetRoute as any);
    } catch (error: any) {
      setLoading(false);
      openStatusModal('Login failed', error.message || 'Something went wrong.', 'error');
    }
  };

  const handleSignUp = () => {
    router.push('/register');
  };

  const textInputBgColor = isDark ? '#1e241f' : '#ffffff';
  const textInputBorderColor = isDark ? '#2f3a33' : BRAND.inputBorder;
  const textColor = isDark ? '#f2f4f0' : BRAND.textDark;
  const mutedText = isDark ? '#cfd6cf' : BRAND.textLight;
  const cardColor = isDark ? '#1a1f1b' : BRAND.card;
  const buttonColor = isDark ? '#4b7d57' : BRAND.primary;
  const buttonText = '#ffffff';
  const modalToneStyles = {
    success: {
      accent: isDark ? '#6ec97b' : '#3a7d44',
      text: isDark ? '#e7f6ea' : '#203524',
      subtext: isDark ? '#c5d9c9' : '#3d5141',
      card: isDark ? '#161c18' : '#ffffff',
    },
    error: {
      accent: isDark ? '#e17c73' : '#b3473d',
      text: isDark ? '#ffeceb' : '#3d1a17',
      subtext: isDark ? '#f6c7c3' : '#5a2a25',
      card: isDark ? '#1d1616' : '#ffffff',
    },
    info: {
      accent: isDark ? '#7da8e8' : '#3b6db5',
      text: isDark ? '#eaf2ff' : '#1a2e49',
      subtext: isDark ? '#cbd9f2' : '#33455f',
      card: isDark ? '#151a1f' : '#ffffff',
    },
  } as const;
  const activeModalTone = modalToneStyles[modalTone];

  return (
    <View style={styles.container}>
      <Image source={{ uri: BACKGROUND_IMAGE }} style={styles.backgroundImage} contentFit="cover" />
      <LinearGradient
        colors={isDark ? ['rgba(10,14,12,0.65)', 'rgba(20,28,22,0.85)'] : ['rgba(86,98,85,0.55)', 'rgba(120,136,118,0.75)']}
        style={styles.backgroundOverlay}
      />
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={[styles.card, { backgroundColor: cardColor }]}>
          <View style={styles.header}>
            <ThemedText type="title" style={[styles.title, { color: textColor }]}>Welcome Back</ThemedText>
            <ThemedText style={[styles.subtitle, { color: mutedText }]}>Sign in to continue nurturing our environment.</ThemedText>
          </View>

          <View style={styles.form}>
            <View style={styles.inputGroup}>
              <ThemedText style={[styles.label, { color: textColor }]}>Email Address</ThemedText>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: textInputBgColor,
                    borderColor: textInputBorderColor,
                    color: textColor,
                  },
                ]}
                placeholder="you@example.com"
                placeholderTextColor={isDark ? '#9aa59a' : '#9aa59a'}
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                editable={!loading}
              />
            </View>

            <View style={styles.inputGroup}>
              <View style={styles.passwordRow}>
                <ThemedText style={[styles.label, { color: textColor }]}>Password</ThemedText>
                <TouchableOpacity onPress={() => openStatusModal('Reset password', 'Password reset link sent to email.', 'info')}>
                  <ThemedText style={[styles.forgotPassword, { color: buttonColor }]}>Forgot password?</ThemedText>
                </TouchableOpacity>
              </View>
              <TextInput
                style={[
                  styles.input,
                  {
                    backgroundColor: textInputBgColor,
                    borderColor: textInputBorderColor,
                    color: textColor,
                  },
                ]}
                placeholder="••••••••"
                placeholderTextColor={isDark ? '#9aa59a' : '#9aa59a'}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={true}
                editable={!loading}
              />
            </View>

            <TouchableOpacity
              style={[styles.loginButton, { backgroundColor: buttonColor }, loading && styles.loginButtonDisabled]}
              onPress={handleLogin}
              disabled={loading}
            >
              <ThemedText style={[styles.loginButtonText, { color: buttonText }]}>
                {loading ? 'Signing in...' : 'Sign In'}
              </ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.footer}>
            <ThemedText style={[styles.signUpText, { color: mutedText }]}>Don't have an account?</ThemedText>
            <TouchableOpacity onPress={handleSignUp}>
              <ThemedText style={[styles.signUpLink, { color: buttonColor }]}>Register here</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      <Modal visible={modalVisible} animationType="fade" transparent onRequestClose={closeStatusModal}>
        <View style={[styles.modalOverlay, { backgroundColor: isDark ? 'rgba(4,6,5,0.78)' : 'rgba(5,8,6,0.5)' }]}>
          <View style={[styles.modalCard, { backgroundColor: activeModalTone.card, borderColor: activeModalTone.accent }]}>
            <View style={[styles.modalAccent, { backgroundColor: activeModalTone.accent }]} />
            <ThemedText style={[styles.modalTitle, { color: activeModalTone.text }]}>{modalTitle}</ThemedText>
            <ThemedText style={[styles.modalMessage, { color: activeModalTone.subtext }]}>{modalMessage}</ThemedText>
            <TouchableOpacity style={[styles.modalButton, { backgroundColor: activeModalTone.accent }]} onPress={closeStatusModal}>
              <ThemedText style={styles.modalButtonText}>OK</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
  },
  backgroundOverlay: {
    ...StyleSheet.absoluteFillObject,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 32,
  },
  card: {
    borderRadius: 28,
    paddingHorizontal: 22,
    paddingTop: 28,
    paddingBottom: 24,
    shadowColor: '#0b120d',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 18,
    elevation: 10,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    marginBottom: 8,
    fontSize: 28,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  form: {
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 6,
  },
  passwordRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  forgotPassword: {
    fontSize: 12,
    fontWeight: '600',
  },
  loginButton: {
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  loginButtonDisabled: {
    opacity: 0.6,
  },
  loginButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  signUpText: {
    fontSize: 13,
  },
  signUpLink: {
    fontSize: 13,
    fontWeight: '700',
  },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 360,
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 16,
    borderWidth: 1,
    shadowColor: '#0b120d',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.22,
    shadowRadius: 18,
    elevation: 12,
  },
  modalAccent: {
    height: 6,
    borderRadius: 99,
    marginBottom: 14,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  modalMessage: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  modalButton: {
    alignSelf: 'flex-end',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  modalButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
    letterSpacing: 0.2,
  },
});
