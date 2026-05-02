import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';
import { API_URL } from '@/constants/configs';

type ResidentStatus = 'Active' | 'Pending' | 'Inactive';

type ResidentItem = {
  _id: string;
  name: string;
  email: string;
  role: string;
  status: ResidentStatus;
};



const NAV_ITEMS = [
  { key: 'dashboard', label: 'User Dashboard', icon: 'bar-chart-2' as const, description: 'Overview of all active users and accounts' },
  { key: 'stats', label: 'System Stats', icon: 'activity' as const, description: 'Resident counts and account health' },
] as const;

const STATUS_COUNTS = [
  { label: 'Total Residents', key: 'total', color: '#60a5fa' },
  { label: 'Active', key: 'active', color: '#34d399' },
  { label: 'Pending', key: 'pending', color: '#fbbf24' },
] as const;

export default function UsersScreen() {
  const [residents, setResidents] = useState<ResidentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'stats'>('dashboard');
  const [registerModalVisible, setRegisterModalVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [residentRole, setResidentRole] = useState('Household Lead');
  const [residentRoleDropdownOpen, setResidentRoleDropdownOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const drawerAnim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const { user } = useAuth();

  const fetchUsers = async () => {
    try {
      const response = await fetch(`${API_URL}/api/users`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      const data = await response.json();
      if (response.ok && Array.isArray(data)) {
        setResidents(data);
      } else {
        setResidents([]);
      }
    } catch (error) {
      console.error('Fetch users failed', error);
      setResidents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRegisterUser = async () => {
    if (!fullName || !email || !password) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }
    setCreating(true);
    try {
      const response = await fetch(`${API_URL}/api/users`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          name: fullName,
          email,
          password,
          phone,
          role: 'user', // Backend forces 'user' but good to be explicit
        }),
      });
      const data = await response.json();
      if (response.ok) {
        Alert.alert('Success', 'Resident account created');
        setRegisterModalVisible(false);
        setFullName('');
        setEmail('');
        setPassword('');
        setPhone('');
        fetchUsers();
      } else {
        Alert.alert('Error', data.message || 'Failed to create resident');
      }
    } catch (error) {
      Alert.alert('Error', 'Network request failed');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteUser = async (id: string, name: string) => {
    Alert.alert('Delete Resident', `Are you sure you want to remove ${name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            const response = await fetch(`${API_URL}/api/users/${id}`, {
              method: 'DELETE',
              headers: {
                Authorization: `Bearer ${user?.token}`,
              },
            });
            if (response.ok) {
              fetchUsers();
            } else {
              const data = await response.json();
              Alert.alert('Error', data.message || 'Failed to delete');
            }
          } catch (error) {
            Alert.alert('Error', 'Network request failed');
          }
        },
      },
    ]);
  };

  const roleOptions = ['Household Lead', 'Tenant', 'Property Owner', 'Account Holder'];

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
      if (finished) {
        setDrawerVisible(false);
      }
    });
  };

  const handleNavPress = (key: 'dashboard' | 'stats') => {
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

  const residentStats = useMemo(() => {
    if (!Array.isArray(residents)) return { total: 0, active: 0, pending: 0 };
    const total = residents.length;
    const active = residents.filter((resident) => resident.status === 'Active').length;
    const pending = residents.filter((resident) => resident.status === 'Pending').length;
    return { total, active, pending };
  }, [residents]);

  const filteredResidents = useMemo(() => {
    if (!Array.isArray(residents)) return [];
    const query = searchQuery.trim().toLowerCase();
    if (!query) {
      return residents;
    }
    return residents.filter((resident) => {
      return (
        resident.name.toLowerCase().includes(query) ||
        resident.email.toLowerCase().includes(query) ||
        resident.role.toLowerCase().includes(query)
      );
    });
  }, [searchQuery, residents]);

  return (
    <View style={styles.screen}>
      <View style={[styles.header, { paddingTop: insets.top + 10, flexDirection: 'row', alignItems: 'center', gap: 10 }]}>
        <TouchableOpacity style={styles.menuButton} onPress={() => {
          if (router.canGoBack()) {
            router.back();
          } else {
            router.replace('/(tabs)');
          }
        }}>
          <Feather name="arrow-left" size={20} color="#1f2937" />
        </TouchableOpacity>
        <TouchableOpacity style={styles.menuButton} onPress={openDrawer}>
          <Feather name="menu" size={20} color="#1f2937" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.contentScroll} contentContainerStyle={styles.content}>
        {activeView === 'dashboard' && (
          <>
            <View style={styles.heroCard}>
              <View style={styles.heroTopRow}>
                <View style={styles.heroIconWrap}>
                  <Text style={styles.heroIcon}>📊</Text>
                </View>
                <View style={styles.heroCopy}>
                  <Text style={styles.heroTitle}>User Dashboard</Text>
                  <Text style={styles.heroSubtitle}>Overview of all active users and accounts</Text>
                </View>
              </View>

              <View style={styles.statsRow}>
                <View style={[styles.statChip, styles.statChipBlue]}>
                  <Text style={styles.statChipText}>Total: {residentStats.total}</Text>
                </View>
                <View style={[styles.statChip, styles.statChipGreen]}>
                  <Text style={styles.statChipText}>Active: {residentStats.active}</Text>
                </View>
                <View style={[styles.statChip, styles.statChipAmber]}>
                  <Text style={styles.statChipText}>Pending: {residentStats.pending}</Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionCard}>
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>Resident Directory</Text>
                <TouchableOpacity style={styles.sectionActionButton} onPress={() => setRegisterModalVisible(true)}>
                  <Feather name="plus" size={14} color="#ffffff" />
                  <Text style={styles.sectionActionButtonText}>Register Resident</Text>
                </TouchableOpacity>
              </View>

              <View style={styles.searchBar}>
                <Feather name="search" size={14} color="#6b7280" />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search resident, ID, address..."
                  placeholderTextColor="#9ca3af"
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
              </View>

              <View style={styles.residentsList}>
                {filteredResidents.map((resident, index) => (
                  <View key={resident._id} style={[styles.residentCard, index !== filteredResidents.length - 1 && styles.residentCardBorder]}>
                    <View style={styles.residentAvatar}>
                      <Text style={styles.residentAvatarText}>{resident.name ? resident.name.charAt(0) : '?'}</Text>
                    </View>
                    <View style={styles.residentInfo}>
                      <Text style={styles.residentName}>{resident.name || 'Unknown'}</Text>
                      <Text style={styles.residentMeta}>{resident.email || 'No Email'} • {resident.role || 'User'}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <View style={[
                        styles.residentStatus,
                        resident.status === 'Active' && styles.residentStatusActive,
                        resident.status === 'Pending' && styles.residentStatusPending,
                      ]}>
                        <Text style={styles.residentStatusText}>{(resident.status || 'Active').toUpperCase()}</Text>
                      </View>
                      <TouchableOpacity onPress={() => handleDeleteUser(resident._id, resident.name)}>
                        <Feather name="trash-2" size={18} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          </>
        )}

        {activeView === 'stats' && (
          <View style={styles.sectionCard}>
            <Text style={styles.sectionTitle}>System Stats</Text>
            <View style={styles.statsGrid}>
              {STATUS_COUNTS.map((item) => (
                <View key={item.key} style={styles.statRow}>
                  <View style={[styles.statDot, { backgroundColor: item.color }]} />
                  <Text style={styles.statLabel}>{item.label}</Text>
                  <Text style={styles.statValue}>
                    {item.key === 'total' ? residentStats.total : item.key === 'active' ? residentStats.active : residentStats.pending}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>

      {drawerVisible && (
        <View style={styles.drawerLayer}>
          <Animated.View style={[styles.overlay, { opacity: overlayOpacity }]}>
            <TouchableOpacity style={styles.overlayTouch} onPress={closeDrawer} />
          </Animated.View>

          <Animated.View style={[styles.drawer, { paddingTop: insets.top + 24, transform: [{ translateX: drawerTranslateX }] }]}>
            <View style={styles.drawerHeader}>
              <View>
                <Text style={styles.drawerTitle}>NAVIGATION</Text>
                <Text style={styles.drawerSubtitle}>Users Section</Text>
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
                  onPress={() => handleNavPress(item.key)}>
                  <View style={styles.drawerItemIconWrap}>
                    <Feather name={item.icon} size={18} color={activeView === item.key ? '#ffffff' : '#86efac'} />
                  </View>
                  <View style={styles.drawerItemCopy}>
                    <Text style={styles.drawerItemTitle}>{item.label}</Text>
                    <Text style={styles.drawerItemDesc}>{item.description}</Text>
                  </View>
                  {activeView === item.key && <View style={styles.drawerActiveDot} />}
                </TouchableOpacity>
              ))}

              <View style={styles.drawerDivider} />

              <Text style={styles.drawerSectionTitle}>SYSTEM STATS</Text>
              <View style={styles.statSummaryRow}>
                <View style={[styles.summaryDot, styles.summaryDotBlue]} />
                <Text style={styles.summaryLabel}>Total Residents</Text>
                <Text style={styles.summaryValue}>{residentStats.total}</Text>
              </View>
              <View style={styles.statSummaryRow}>
                <View style={[styles.summaryDot, styles.summaryDotGreen]} />
                <Text style={styles.summaryLabel}>Active</Text>
                <Text style={styles.summaryValue}>{residentStats.active}</Text>
              </View>
              <View style={styles.statSummaryRow}>
                <View style={[styles.summaryDot, styles.summaryDotAmber]} />
                <Text style={styles.summaryLabel}>Pending</Text>
                <Text style={styles.summaryValue}>{residentStats.pending}</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.drawerActionButton} onPress={() => setRegisterModalVisible(true)}>
              <Feather name="plus" size={16} color="#ffffff" />
              <Text style={styles.drawerActionButtonText}>Register Resident</Text>
            </TouchableOpacity>
          </Animated.View>
        </View>
      )}

      <Modal visible={registerModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleWrap}>
                <View style={styles.modalIconWrap}>
                  <Text style={styles.modalIcon}>👤</Text>
                </View>
                <View>
                  <Text style={styles.modalTitle}>Register Resident</Text>
                  <Text style={styles.modalSubtitle}>Add a new user account to the system</Text>
                </View>
              </View>
              <TouchableOpacity style={styles.modalCloseButton} onPress={() => setRegisterModalVisible(false)}>
                <Feather name="x" size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalBody}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              removeClippedSubviews={false}>
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>FULL NAME</Text>
                <TextInput style={styles.formInput} placeholder="e.g. Ayesha Perera" placeholderTextColor="#d1d5db" value={fullName} onChangeText={setFullName} />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>EMAIL</Text>
                <TextInput style={styles.formInput} placeholder="e.g. ayesha@email.com" placeholderTextColor="#d1d5db" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>PASSWORD</Text>
                <TextInput style={styles.formInput} placeholder="Set a temporary password" placeholderTextColor="#d1d5db" value={password} onChangeText={setPassword} secureTextEntry />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>PHONE</Text>
                <TextInput style={styles.formInput} placeholder="e.g. 0771234567" placeholderTextColor="#d1d5db" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>ROLE</Text>
                <View style={styles.dropdownWrap}>
                  <TouchableOpacity
                    style={styles.dropdownButton}
                    activeOpacity={0.9}
                    onPress={() => setResidentRoleDropdownOpen((value) => !value)}>
                    <Text style={styles.dropdownButtonText}>{residentRole}</Text>
                    <Feather name="chevron-down" size={16} color="#6b7280" />
                  </TouchableOpacity>
                  {residentRoleDropdownOpen && (
                    <View style={styles.dropdownMenu}>
                      {roleOptions.map((option, index) => (
                        <TouchableOpacity
                          key={option}
                          style={[styles.dropdownMenuItem, index === roleOptions.length - 1 && styles.dropdownMenuItemLast]}
                          activeOpacity={0.85}
                          onPress={() => {
                            setResidentRole(option);
                            setResidentRoleDropdownOpen(false);
                          }}>
                          <Text style={[styles.dropdownMenuItemText, residentRole === option && styles.dropdownMenuItemTextActive]}>{option}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            </ScrollView>

            <View style={styles.modalFooter}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setRegisterModalVisible(false);
                  setResidentRoleDropdownOpen(false);
                }}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={handleRegisterUser}
                disabled={creating}>
                {creating ? <ActivityIndicator color="#fff" /> : <Text style={styles.submitButtonText}>Register</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#132218',
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 8,
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  contentScroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: 16,
    paddingBottom: 24,
  },
  heroCard: {
    backgroundColor: '#203724',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  heroTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  heroIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.08)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroIcon: {
    fontSize: 18,
  },
  heroCopy: {
    flex: 1,
  },
  heroTitle: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '800',
  },
  heroSubtitle: {
    color: '#9ca3af',
    fontSize: 13,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
    flexWrap: 'wrap',
  },
  statChip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
  },
  statChipBlue: {
    backgroundColor: 'rgba(96,165,250,0.18)',
  },
  statChipGreen: {
    backgroundColor: 'rgba(52,211,153,0.18)',
  },
  statChipAmber: {
    backgroundColor: 'rgba(251,191,36,0.18)',
  },
  statChipText: {
    color: '#e5e7eb',
    fontSize: 12,
    fontWeight: '700',
  },
  sectionCard: {
    marginTop: 16,
    backgroundColor: '#1b2d1e',
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  sectionTitle: {
    color: '#f8fafc',
    fontSize: 17,
    fontWeight: '800',
  },
  sectionActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#2f7a45',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
  },
  sectionActionButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  searchBar: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  searchInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
  },
  residentsList: {
    marginTop: 14,
    gap: 10,
  },
  residentCardBorder: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  residentCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 18,
    padding: 12,
  },
  residentAvatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: 'rgba(96,165,250,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  residentAvatarText: {
    color: '#eff6ff',
    fontSize: 16,
    fontWeight: '800',
  },
  residentInfo: {
    flex: 1,
  },
  residentName: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  residentMeta: {
    color: '#d1d5db',
    fontSize: 12,
    marginTop: 2,
  },
  residentAddress: {
    color: '#9ca3af',
    fontSize: 12,
    marginTop: 2,
  },
  residentStatus: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  residentStatusActive: {
    backgroundColor: 'rgba(52,211,153,0.18)',
  },
  residentStatusPending: {
    backgroundColor: 'rgba(251,191,36,0.18)',
  },
  residentStatusText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.4,
  },
  statsGrid: {
    marginTop: 14,
    gap: 10,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 14,
  },
  statDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    marginRight: 10,
  },
  statLabel: {
    flex: 1,
    color: '#e5e7eb',
    fontSize: 13,
    fontWeight: '600',
  },
  statValue: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  drawerLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 60,
    elevation: 60,
  },
  overlayTouch: {
    flex: 1,
  },
  drawer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: 280,
    backgroundColor: '#1b2d1e',
    paddingTop: 24,
    paddingHorizontal: 16,
    paddingBottom: 18,
    shadowColor: '#000',
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 14,
    elevation: 12,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  drawerTitle: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  drawerSubtitle: {
    color: '#f8fafc',
    fontSize: 18,
    fontWeight: '800',
    marginTop: 6,
  },
  drawerCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  drawerBody: {
    flex: 1,
  },
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.04)',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  drawerItemActive: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(134,239,172,0.32)',
  },
  drawerItemIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(134,239,172,0.12)',
    marginRight: 10,
  },
  drawerItemCopy: {
    flex: 1,
  },
  drawerItemTitle: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '800',
  },
  drawerItemDesc: {
    color: '#9ca3af',
    fontSize: 11,
    marginTop: 2,
  },
  drawerActiveDot: {
    width: 8,
    height: 8,
    borderRadius: 999,
    backgroundColor: '#86efac',
  },
  drawerDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: 14,
  },
  drawerSectionTitle: {
    color: '#6b7280',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.1,
    marginBottom: 12,
  },
  statSummaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  summaryDot: {
    width: 10,
    height: 10,
    borderRadius: 999,
    marginRight: 10,
  },
  summaryDotBlue: {
    backgroundColor: '#60a5fa',
  },
  summaryDotGreen: {
    backgroundColor: '#34d399',
  },
  summaryDotAmber: {
    backgroundColor: '#fbbf24',
  },
  summaryLabel: {
    flex: 1,
    color: '#d1d5db',
    fontSize: 13,
    fontWeight: '600',
  },
  summaryValue: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '800',
  },
  drawerActionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: 'rgba(56,102,65,0.9)',
    borderRadius: 16,
    paddingVertical: 12,
    marginTop: 18,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  drawerActionButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modalContent: {
    width: '100%',
    maxWidth: 500,
    backgroundColor: '#ffffff',
    borderRadius: 18,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  modalTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  modalIconWrap: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  modalIcon: {
    fontSize: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: '#1f2937',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    overflow: 'visible',
  },
  formGroup: {
    marginBottom: 16,
    position: 'relative',
    overflow: 'visible',
    zIndex: 10,
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '800',
    color: '#6b7280',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  formInput: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    fontSize: 14,
    color: '#1f2937',
    backgroundColor: '#f9fafb',
  },
  dropdownWrap: {
    position: 'relative',
    overflow: 'visible',
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    backgroundColor: '#f9fafb',
  },
  dropdownButtonText: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '500',
  },
  dropdownMenu: {
    position: 'absolute',
    top: 50,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    zIndex: 999,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.18,
    shadowRadius: 6,
  },
  dropdownMenuItem: {
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
    backgroundColor: '#ffffff',
  },
  dropdownMenuItemLast: {
    borderBottomWidth: 0,
  },
  dropdownMenuItemText: {
    fontSize: 13,
    color: '#1f2937',
    fontWeight: '500',
  },
  dropdownMenuItemTextActive: {
    fontWeight: '800',
    color: '#ffffff',
    backgroundColor: '#2563eb',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    backgroundColor: '#ffffff',
  },
  cancelButtonText: {
    color: '#6b7280',
    fontSize: 15,
    fontWeight: '700',
  },
  submitButton: {
    flex: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    backgroundColor: '#2f7a45',
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '800',
  },
});
