import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';
import { API_URL } from '@/constants/configs';

type ManagerItem = {
  _id: string;
  name: string;
  email: string;
  role: string;
  address?: string;
};

const NAV_ITEMS = [
  { key: 'dashboard', label: 'Manager Dashboard', icon: 'bar-chart-2' as const, description: 'Overview of all administrative accounts' },
  { key: 'list', label: 'Account List', icon: 'users' as const, description: 'View and manage manager credentials' },
] as const;

export default function ManagersScreen() {
  const [managers, setManagers] = useState<ManagerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'list'>('dashboard');
  const [registerModalVisible, setRegisterModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [address, setAddress] = useState('');
  const [creating, setCreating] = useState(false);

  const drawerAnim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();

  const fetchManagers = async () => {
    try {
      const response = await fetch(`${API_URL}/api/managers`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setManagers(data);
      }
    } catch (error) {
      console.error('Fetch managers failed', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManagers();
  }, []);

  const handleCreateManager = async () => {
    if (!fullName || !email || !password) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    setCreating(true);
    try {
      const response = await fetch(`${API_URL}/api/managers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({ name: fullName, email, password, address }),
      });
      const data = await response.json();
      if (response.ok) {
        Alert.alert('Success', 'Manager account created');
        setRegisterModalVisible(false);
        setFullName('');
        setEmail('');
        setPassword('');
        setAddress('');
        fetchManagers();
      } else {
        Alert.alert('Error', data.message || 'Failed to create account');
      }
    } catch (error) {
      Alert.alert('Error', 'Network request failed');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteManager = async (id: string, name: string) => {
    Alert.alert('Delete Manager', `Are you sure you want to remove ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      { 
        text: 'Delete', 
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_URL}/api/managers/${id}`, {
              method: 'DELETE',
              headers: { Authorization: `Bearer ${user?.token}` },
            });
            if (response.ok) {
              fetchManagers();
            } else {
              const data = await response.json();
              Alert.alert('Error', data.message || 'Failed to delete');
            }
          } catch (error) {
            Alert.alert('Error', 'Network request failed');
          }
        }
      }
    ]);
  };

  const openDrawer = () => {
    setDrawerVisible(true);
    Animated.timing(drawerAnim, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
  };

  const closeDrawer = () => {
    Animated.timing(drawerAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) setDrawerVisible(false);
    });
  };

  const handleNavPress = (key: 'dashboard' | 'list') => {
    setActiveView(key);
    closeDrawer();
  };

  const drawerTranslateX = drawerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-290, 0],
  });

  const overlayOpacity = drawerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.35],
  });

  const filteredManagers = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return managers;
    return managers.filter(m => m.name.toLowerCase().includes(query) || m.email.toLowerCase().includes(query));
  }, [searchQuery, managers]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 10, flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
        <TouchableOpacity style={styles.menuButton} onPress={() => {
          if (router.canGoBack()) router.back();
          else router.replace('/(tabs)');
        }}>
          <Feather name="arrow-left" size={20} color="#fff" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuButton} onPress={openDrawer}>
          <Feather name="menu" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.contentScroll} contentContainerStyle={styles.content}>
        <View style={styles.heroCard}>
          <View style={styles.heroTopRow}>
            <View style={styles.heroIconWrap}>
              <Text style={styles.heroIcon}>🛡️</Text>
            </View>
            <View style={styles.heroCopy}>
              <Text style={styles.heroTitle}>Manager Accounts</Text>
              <Text style={styles.heroSubtitle}>High-level administrative access control</Text>
            </View>
          </View>
          <View style={styles.statsRow}>
            <View style={[styles.statChip, { backgroundColor: 'rgba(56, 189, 248, 0.2)' }]}>
              <Text style={styles.statChipText}>Total Managers: {managers.length}</Text>
            </View>
          </View>
        </View>

        <View style={styles.sectionCard}>
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.sectionTitle}>Administrator List</Text>
            <TouchableOpacity style={styles.sectionActionButton} onPress={() => setRegisterModalVisible(true)}>
              <Feather name="user-plus" size={14} color="#ffffff" />
              <Text style={styles.sectionActionButtonText}>Create Manager</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.searchBar}>
            <Feather name="search" size={14} color="#6b7280" />
            <TextInput
              style={styles.searchInput}
              placeholder="Search by name or email..."
              placeholderTextColor="#9ca3af"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>

          <View style={styles.list}>
            {loading ? (
              <ActivityIndicator color="#2f7a45" style={{ marginTop: 20 }} />
            ) : filteredManagers.map((m, index) => (
              <View key={m._id} style={[styles.card, index !== filteredManagers.length - 1 && styles.cardBorder]}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{m.name.charAt(0)}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.name}>{m.name}</Text>
                  <Text style={styles.meta}>{m.email}</Text>
                </View>
                <TouchableOpacity onPress={() => handleDeleteManager(m._id, m.name)}>
                  <Feather name="trash-2" size={18} color="#ef4444" />
                </TouchableOpacity>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>

      {drawerVisible && (
        <View style={styles.drawerLayer}>
          <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
            <TouchableOpacity style={styles.overlayTouch} onPress={closeDrawer} />
          </Animated.View>
          <Animated.View style={[styles.drawer, { paddingTop: insets.top + 24, transform: [{ translateX: drawerTranslateX }] }]}>
            <View style={styles.drawerHeader}>
              <View>
                <Text style={styles.drawerTitle}>ADMIN PANEL</Text>
                <Text style={styles.drawerSubtitle}>Managers</Text>
              </View>
              <TouchableOpacity style={styles.drawerCloseButton} onPress={closeDrawer}>
                <Feather name="x" size={18} color="#ffffff" />
              </TouchableOpacity>
            </View>
            <View style={styles.drawerBody}>
              {NAV_ITEMS.map((item) => (
                <TouchableOpacity
                  key={item.key}
                  style={[styles.drawerItem, activeView === item.key && styles.drawerItemActive]}
                  onPress={() => handleNavPress(item.key as any)}>
                  <View style={styles.drawerItemIconWrap}>
                    <Feather name={item.icon} size={18} color={activeView === item.key ? '#ffffff' : '#86efac'} />
                  </View>
                  <View style={styles.drawerItemCopy}>
                    <Text style={styles.drawerItemTitle}>{item.label}</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </Animated.View>
        </View>
      )}

      <Modal visible={registerModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Create Manager Account</Text>
              <TouchableOpacity onPress={() => setRegisterModalVisible(false)}>
                <Feather name="x" size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.modalBody}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>FULL NAME</Text>
                <TextInput style={styles.formInput} value={fullName} onChangeText={setFullName} placeholder="e.g. Manager Name" />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>EMAIL</Text>
                <TextInput style={styles.formInput} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="manager@ecomanage.lk" />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>PASSWORD</Text>
                <TextInput style={styles.formInput} value={password} onChangeText={setPassword} secureTextEntry placeholder="Minimum 6 characters" />
              </View>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>ADDRESS (OPTIONAL)</Text>
                <TextInput style={styles.formInput} value={address} onChangeText={setAddress} placeholder="Work location or office" />
              </View>
            </ScrollView>
            <View style={styles.modalFooter}>
              <TouchableOpacity style={styles.cancelButton} onPress={() => setRegisterModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.submitButton} onPress={handleCreateManager} disabled={creating}>
                {creating ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Create Account</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#0f172a' },
  header: { paddingHorizontal: 16, paddingBottom: 8 },
  menuButton: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' },
  contentScroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingBottom: 24 },
  heroCard: { backgroundColor: '#1e293b', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  heroTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroIconWrap: { width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  heroIcon: { fontSize: 18 },
  heroCopy: { flex: 1 },
  heroTitle: { color: '#f8fafc', fontSize: 18, fontWeight: '800' },
  heroSubtitle: { color: '#9ca3af', fontSize: 13, marginTop: 2 },
  statsRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  statChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  statChipText: { color: '#e5e7eb', fontSize: 12, fontWeight: '700' },
  sectionCard: { marginTop: 16, backgroundColor: '#1e293b', borderRadius: 20, padding: 16, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  sectionTitle: { color: '#f8fafc', fontSize: 17, fontWeight: '800' },
  sectionActionButton: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#386641', paddingHorizontal: 12, paddingVertical: 10, borderRadius: 14 },
  sectionActionButtonText: { color: '#ffffff', fontWeight: '700', fontSize: 13 },
  searchBar: { marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 14, paddingHorizontal: 12, paddingVertical: 12 },
  searchInput: { flex: 1, color: '#ffffff', fontSize: 14 },
  list: { marginTop: 14, gap: 10 },
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: 'rgba(255,255,255,0.03)', borderRadius: 18, padding: 12 },
  cardBorder: { borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.05)' },
  avatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(56, 189, 248, 0.2)', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: '#eff6ff', fontSize: 16, fontWeight: '800' },
  info: { flex: 1 },
  name: { color: '#ffffff', fontSize: 15, fontWeight: '800' },
  meta: { color: '#d1d5db', fontSize: 12, marginTop: 2 },
  overlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.5)' },
  drawerLayer: { ...StyleSheet.absoluteFillObject, zIndex: 60 },
  overlayTouch: { flex: 1 },
  drawer: { position: 'absolute', top: 0, bottom: 0, left: 0, width: 280, backgroundColor: '#0f172a', paddingTop: 24, paddingHorizontal: 16, shadowColor: '#000', shadowOffset: { width: 2, height: 0 }, shadowOpacity: 0.25, shadowRadius: 14 },
  drawerHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 },
  drawerTitle: { color: '#64748b', fontSize: 12, fontWeight: '800', letterSpacing: 1.2 },
  drawerSubtitle: { color: '#f8fafc', fontSize: 18, fontWeight: '800', marginTop: 6 },
  drawerCloseButton: { width: 32, height: 32, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.08)' },
  drawerBody: { flex: 1 },
  drawerItem: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: 12, marginBottom: 12 },
  drawerItemActive: { backgroundColor: 'rgba(255,255,255,0.08)', borderColor: 'rgba(134,239,172,0.32)' },
  drawerItemIconWrap: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(134,239,172,0.12)', marginRight: 10 },
  drawerItemCopy: { flex: 1 },
  drawerItemTitle: { color: '#ffffff', fontSize: 14, fontWeight: '800' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', paddingHorizontal: 16 },
  modalContent: { width: '100%', maxWidth: 500, backgroundColor: '#1e293b', borderRadius: 18, maxHeight: '90%' },
  modalHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16, borderBottomWidth: 1, borderBottomColor: 'rgba(255,255,255,0.1)' },
  modalTitle: { color: '#fff', fontSize: 18, fontWeight: '800' },
  modalBody: { padding: 16 },
  formGroup: { marginBottom: 16 },
  formLabel: { color: '#94a3b8', fontSize: 11, fontWeight: '800', marginBottom: 8 },
  formInput: { backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: 12, color: '#fff', fontSize: 14, borderWidth: 1, borderColor: 'rgba(255,255,255,0.1)' },
  modalFooter: { flexDirection: 'row', gap: 12, padding: 16, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.1)' },
  cancelButton: { flex: 1, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.05)' },
  cancelButtonText: { color: '#94a3b8', fontWeight: '700' },
  submitButton: { flex: 2, height: 48, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#386641' },
  submitButtonText: { color: '#fff', fontWeight: '700' },
});
