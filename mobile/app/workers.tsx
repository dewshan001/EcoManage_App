import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '@/context/auth-context';
import { API_URL } from '@/constants/configs';

type WorkerStatus = 'Available' | 'On Duty' | 'On Leave';

type WorkerItem = {
  _id: string;
  workerId: string;
  name: string;
  email: string;
  role: string;
  contact: string;
  status: WorkerStatus;
};



export default function WorkersScreen() {
  const [workers, setWorkers] = useState<WorkerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [drawerVisible, setDrawerVisible] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'roster' | 'mapping'>('dashboard');
  const [registerModalVisible, setRegisterModalVisible] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [contact, setContact] = useState('');
  const [role, setRole] = useState('Collector');
  const [specialty, setSpecialty] = useState('General Waste');
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);
  const [specialtyDropdownOpen, setSpecialtyDropdownOpen] = useState(false);
  const drawerAnim = useRef(new Animated.Value(0)).current;
  const insets = useSafeAreaInsets();

  const router = useRouter();
  const { user, logout } = useAuth();

  const fetchWorkers = async () => {
    try {
      const response = await fetch(`${API_URL}/api/workers`, {
        headers: {
          Authorization: `Bearer ${user?.token}`,
        },
      });
      const data = await response.json();
      if (response.ok) {
        setWorkers(data);
      } else {
        Alert.alert('Error', data.message || 'Failed to fetch workers');
      }
    } catch (error) {
      Alert.alert('Network Error', 'Could not connect to the server');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  const handleRegisterWorker = async () => {
    if (!fullName || !email || !password || !role) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    try {
      console.log('Registering worker:', { email, hasPassword: !!password });
      const response = await fetch(`${API_URL}/api/workers`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          name: fullName,
          email,
          password,
          role,
          specialty,
          contact,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert('Success', 'Worker registered successfully');
        setRegisterModalVisible(false);
        setFullName('');
        setEmail('');
        setPassword('');
        setContact('');
        setRole('Collector');
        setSpecialty('General Waste');
        fetchWorkers();
      } else {
        Alert.alert('Registration Failed', data.message || 'Something went wrong');
      }
    } catch (error) {
      Alert.alert('Network Error', 'Could not connect to the server');
    }
  };

  const roleOptions = ['Collector', 'Driver', 'Supervisor', 'Maintenance'];
  const specialtyOptions = ['General Waste', 'Recycling', 'Hazardous', 'Heavy Vehicle', 'Light Vehicle', 'Field Ops'];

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

  const handleNavPress = (key: 'dashboard' | 'roster' | 'mapping') => {
    setActiveView(key);
    closeDrawer();
  };

  const drawerTranslateX = drawerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-260, 0],
  });

  const overlayOpacity = drawerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.35],
  });

  const staffStats = useMemo(() => {
    const total = workers.length;
    const available = workers.filter((w) => w.status === 'Available').length;
    const onDuty = workers.filter((w) => w.status === 'On Duty').length;
    const onLeave = workers.filter((w) => w.status === 'On Leave').length;
    return { total, available, onDuty, onLeave };
  }, [workers]);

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
            <View style={styles.dashboardHeader}>
              <View style={styles.dashboardTitleWrap}>
                <View style={styles.dashboardIconWrap}>
                  <Text style={styles.dashboardIcon}>📊</Text>
                </View>
                <View>
                  <Text style={styles.dashboardTitle}>Operations Dashboard</Text>
                  <Text style={styles.dashboardSubtitle}>Overview of all active operations and staff rosters</Text>
                </View>
              </View>
              <View style={styles.statusBadgesRow}>
                <View style={[styles.statusBadge, styles.statusBadgeGreen]}>
                  <Text style={styles.statusBadgeText}>✅ {staffStats.available} Ready</Text>
                </View>
                <View style={[styles.statusBadge, styles.statusBadgeBlue]}>
                  <Text style={styles.statusBadgeText}>📍 {staffStats.onDuty} Field</Text>
                </View>
                <View style={[styles.statusBadge, styles.statusBadgeAmber]}>
                  <Text style={styles.statusBadgeText}>🏖️ {staffStats.onLeave} Leave</Text>
                </View>
              </View>
            </View>

            <View style={styles.dashboardGrid}>
              {/* Worker Roster Section */}
              <View style={styles.panelCard}>
                <Text style={styles.panelTitle}>Worker Roster</Text>
                
                <View style={styles.searchField}>
                  <Feather name="search" size={14} color="#6b7280" />
                  <Text style={styles.searchInputPlaceholder}>Search name or ID...</Text>
                </View>

                <TouchableOpacity style={styles.filterButton}>
                  <Feather name="filter" size={14} color="#6b7280" />
                  <Text style={styles.filterButtonText}>All Status</Text>
                  <Feather name="chevron-down" size={14} color="#6b7280" />
                </TouchableOpacity>

                <View style={styles.workersList}>
                  {workers.slice(0, 3).map((worker) => (
                    <View key={worker._id} style={styles.workerCard}>
                      <View style={styles.workerInitials}>
                        <Text style={styles.workerInitialsText}>{worker.name.charAt(0)}</Text>
                      </View>
                      <View style={styles.workerInfo}>
                        <Text style={styles.workerName}>{worker.name}</Text>
                        <Text style={styles.workerDetails}>{worker.workerId} • {worker.role} • {worker.specialty}</Text>
                      </View>
                      <View style={[
                        styles.workerStatus, 
                        worker.status === 'Available' ? styles.workerStatusAvailable : styles.workerStatusDuty
                      ]}>
                        <Text style={styles.workerStatusText}>{worker.status.toUpperCase()}</Text>
                      </View>
                    </View>
                  ))}
                  {workers.length === 0 && (
                    <Text style={{ textAlign: 'center', color: '#6b7280', marginTop: 10 }}>No workers found</Text>
                  )}
                </View>
              </View>

              {/* Pending Assignments Section */}
              <View style={styles.panelCard}>
                <Text style={styles.panelTitle}>Pending Assignments</Text>
                <View style={styles.issueCount}>
                  <Text style={styles.issueCountText}>0 Issues</Text>
                </View>
                <View style={styles.emptyState}>
                  <Text style={styles.emptyStateIcon}>✓</Text>
                  <Text style={styles.emptyStateText}>All pending tasks have been assigned!</Text>
                </View>
              </View>

              {/* Active Operations Section */}
              <View style={styles.panelCard}>
                <Text style={styles.panelTitle}>Active Operations</Text>
                <View style={styles.operationsCount}>
                  <Text style={styles.operationsCountText}>0 Live</Text>
                </View>
                <View style={styles.mapPlaceholder}>
                  <Text style={styles.mapPlaceholderText}>Live City Grid Tracking</Text>
                </View>
                <View style={styles.operationsEmpty}>
                  <Text style={styles.operationsEmptyIcon}>🚚</Text>
                  <Text style={styles.operationsEmptyText}>No active field operations right now.</Text>
                </View>
              </View>
            </View>
          </>
        )}

        {activeView === 'roster' && (
          <>
            <View style={styles.rosterHeader}>
              <View style={styles.rosterTitleWrap}>
                <View style={styles.rosterIconWrap}>
                  <Text style={styles.rosterIcon}>📝</Text>
                </View>
                <View>
                  <Text style={styles.rosterTitle}>Staff Roster</Text>
                  <Text style={styles.rosterSubtitle}>Detailed view of all registered workers</Text>
                </View>
              </View>
              <View style={styles.statusBadgesRow}>
                <View style={[styles.statusBadge, styles.statusBadgeGreen]}>
                  <Text style={styles.statusBadgeText}>✅ {staffStats.available} Ready</Text>
                </View>
                <View style={[styles.statusBadge, styles.statusBadgeBlue]}>
                  <Text style={styles.statusBadgeText}>📍 {staffStats.onDuty} Field</Text>
                </View>
                <View style={[styles.statusBadge, styles.statusBadgeAmber]}>
                  <Text style={styles.statusBadgeText}>🏖️ {staffStats.onLeave} Leave</Text>
                </View>
              </View>
            </View>

            <View style={styles.rosterCard}>
              <View style={styles.rosterCardHeader}>
                <Text style={styles.rosterCardTitle}>Complete Staff Roster</Text>
                <View style={styles.rosterControls}>
                  <View style={styles.searchFieldRoster}>
                    <Feather name="search" size={14} color="#6b7280" />
                    <Text style={styles.searchInputPlaceholder}>Search roster...</Text>
                  </View>
                  <TouchableOpacity style={styles.filterButtonRoster}>
                    <Feather name="filter" size={14} color="#6b7280" />
                    <Text style={styles.filterButtonTextRoster}>All Status</Text>
                    <Feather name="chevron-down" size={14} color="#6b7280" />
                  </TouchableOpacity>
                </View>
              </View>

              <ScrollView horizontal={true} showsHorizontalScrollIndicator={true} style={styles.rosterTableScroll} contentContainerStyle={styles.rosterTableContent}>
                <View>
                  {/* Table Header */}
                  <View style={styles.rosterTableHeader}>
                    <Text style={styles.rosterTableHeaderCell}>STAFF MEMBER</Text>
                    <Text style={styles.rosterTableHeaderCell}>ID & ROLE</Text>
                    <Text style={styles.rosterTableHeaderCell}>SKILL / SPECIALTY</Text>
                    <Text style={styles.rosterTableHeaderCell}>TASK STATUS</Text>
                    <Text style={styles.rosterTableHeaderCell}>TASK DETAILS</Text>
                    <Text style={styles.rosterTableHeaderCell}>STATUS</Text>
                  </View>

                  {/* Table Rows */}
                  <View style={styles.rosterTableBody}>
                    {workers.map((worker, index) => (
                      <View key={worker._id} style={[styles.rosterTableRow, index !== workers.length - 1 && styles.rosterTableRowBorder]}>
                        <View style={[styles.rosterTableDataCell, styles.rosterTableDataCellStaffMember]}>
                          <View style={styles.rosterWorkerInitials}>
                            <Text style={styles.rosterWorkerInitialsText}>
                              {worker.name.split(' ').map(n => n[0]).join('')}
                            </Text>
                          </View>
                          <Text style={styles.rosterWorkerName}>{worker.name}</Text>
                        </View>
                        <View style={styles.rosterTableDataCell}>
                          <Text style={styles.rosterTableDataLabel}>{worker.workerId}</Text>
                          <Text style={styles.rosterTableDataValue}>{worker.role}</Text>
                        </View>
                        <View style={styles.rosterTableDataCell}>
                          <Text style={styles.rosterTableDataValue}>
                            {worker.specialty}
                          </Text>
                        </View>
                        <View style={styles.rosterTableDataCell}>
                          <Text style={styles.rosterTableDataUnassigned}>Unassigned</Text>
                        </View>
                        <View style={styles.rosterTableDataCell}>
                          <Text style={styles.rosterTableDataValue}>-</Text>
                        </View>
                        <View style={[styles.rosterTableDataCell, styles.rosterTableDataCellEnd]}>
                          <View style={[
                            styles.rosterStatusBadge, 
                            worker.status === 'Available' ? styles.rosterStatusAvailable : styles.rosterStatusDuty
                          ]}>
                            <Text style={styles.rosterStatusBadgeText}>{worker.status.toUpperCase()}</Text>
                          </View>
                          <TouchableOpacity style={styles.rosterActionButton}>
                            <Feather name="edit-2" size={12} color="#3b82f6" />
                          </TouchableOpacity>
                          <TouchableOpacity 
                            style={styles.rosterActionButton}
                            onPress={async () => {
                              Alert.alert('Delete Worker', `Are you sure you want to remove ${worker.name}?`, [
                                { text: 'Cancel', style: 'cancel' },
                                { 
                                  text: 'Delete', 
                                  style: 'destructive',
                                  onPress: async () => {
                                    try {
                                      const res = await fetch(`${API_URL}/api/workers/${worker._id}`, {
                                        method: 'DELETE',
                                        headers: { Authorization: `Bearer ${user?.token}` }
                                      });
                                      if (res.ok) {
                                        fetchWorkers();
                                      }
                                    } catch (err) {}
                                  }
                                }
                              ]);
                            }}
                          >
                            <Feather name="trash-2" size={12} color="#ef4444" />
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))}
                  </View>
                </View>
              </ScrollView>
            </View>
          </>
        )}

        {activeView === 'mapping' && (
          <>
            <View style={styles.mappingHeader}>
              <View style={styles.mappingTitleWrap}>
                <View style={styles.mappingIconWrap}>
                  <Text style={styles.mappingIcon}>🗺️</Text>
                </View>
                <View>
                  <Text style={styles.mappingTitle}>Duty Mapping</Text>
                  <Text style={styles.mappingSubtitle}>Visual overview of assignments</Text>
                </View>
              </View>
              <View style={styles.statusBadgesRow}>
                <View style={[styles.statusBadge, styles.statusBadgeGreen]}>
                  <Text style={styles.statusBadgeText}>✅ {staffStats.available} Ready</Text>
                </View>
                <View style={[styles.statusBadge, styles.statusBadgeBlue]}>
                  <Text style={styles.statusBadgeText}>📍 {staffStats.onDuty} Field</Text>
                </View>
                <View style={[styles.statusBadge, styles.statusBadgeAmber]}>
                  <Text style={styles.statusBadgeText}>🏖️ {staffStats.onLeave} Leave</Text>
                </View>
              </View>
            </View>

            <View style={styles.mappingContainer}>
              {/* Top: Interactive Duty Map */}
              <View style={styles.mapPanel}>
                <Text style={styles.mapPanelTitle}>Interactive Duty Map</Text>
                <View style={styles.mapArea}>
                  <View style={styles.mapLocationPin1}>
                    <Text style={styles.mapPinIcon}>📍</Text>
                  </View>
                  <View style={styles.mapLocationPin2}>
                    <Text style={styles.mapPinIcon}>📍</Text>
                  </View>
                </View>
              </View>

              {/* Bottom: Mission Control */}
              <View style={styles.missionPanel}>
                <View style={styles.missionHeader}>
                  <Text style={styles.missionTitle}>Mission Control</Text>
                  <View style={styles.missionCount}>
                    <Text style={styles.missionCountText}>2 Total</Text>
                  </View>
                </View>

                <ScrollView style={styles.missionList} showsVerticalScrollIndicator={false}>
                  {/* Mission Card 1 */}
                  <View style={styles.missionCard}>
                    <View style={styles.missionCardBorder} />
                    <View style={styles.missionCardContent}>
                      <View style={styles.missionCardTop}>
                        <Text style={styles.missionTaskId}>🟠 TASK-4547</Text>
                        <Text style={styles.missionDescription}>dasdkasdaskdmka</Text>
                      </View>
                      <View style={styles.missionCardDetails}>
                        <View style={styles.missionDetailRow}>
                          <Text style={styles.missionDetailIcon}>📍</Text>
                          <Text style={styles.missionDetailText}>No 20, Kurunagala</Text>
                        </View>
                        <View style={styles.missionDetailRow}>
                          <Text style={styles.missionDetailIcon}>🕐</Text>
                          <Text style={styles.missionDetailText}>2026-03-16 at</Text>
                        </View>
                      </View>
                      <TouchableOpacity style={styles.assignWorkerButton}>
                        <Text style={styles.assignWorkerIcon}>👤</Text>
                        <Text style={styles.assignWorkerText}>Assign Worker</Text>
                      </TouchableOpacity>
                    </View>
                  </View>

                  {/* Mission Card 2 */}
                  <View style={styles.missionCard}>
                    <View style={styles.missionCardBorder} />
                    <View style={styles.missionCardContent}>
                      <View style={styles.missionCardTop}>
                        <Text style={styles.missionTaskId}>🟠 TASK-8623</Text>
                        <Text style={styles.missionDescription}>sdasda</Text>
                      </View>
                      <View style={styles.missionCardDetails}>
                        <View style={styles.missionDetailRow}>
                          <Text style={styles.missionDetailIcon}>📍</Text>
                          <Text style={styles.missionDetailText}>sliit, malabe</Text>
                        </View>
                        <View style={styles.missionDetailRow}>
                          <Text style={styles.missionDetailIcon}>🕐</Text>
                          <Text style={styles.missionDetailText}>2026-03-03 at</Text>
                        </View>
                      </View>
                      <TouchableOpacity style={styles.assignWorkerButton}>
                        <Text style={styles.assignWorkerIcon}>👤</Text>
                        <Text style={styles.assignWorkerText}>Assign Worker</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </ScrollView>
              </View>
            </View>
          </>
        )}
      </ScrollView>

      {drawerVisible && (
        <View style={styles.drawerLayer}>
          <Animated.View style={[styles.drawerOverlay, { opacity: overlayOpacity }]}>
            <TouchableOpacity style={styles.drawerOverlayTouch} onPress={closeDrawer} />
          </Animated.View>
          <Animated.View
            style={[
              styles.drawer,
              {
                paddingTop: insets.top + 24,
                transform: [{ translateX: drawerTranslateX }],
              },
            ]}>
            <View style={styles.drawerHeader}>
              <Text style={styles.drawerSectionTitle}>NAVIGATION</Text>
              <TouchableOpacity style={styles.closeButton} onPress={closeDrawer}>
                <Feather name="x" size={16} color="#e5e7eb" />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[styles.navItem, activeView === 'dashboard' && styles.navItemActive]}
              onPress={() => handleNavPress('dashboard')}>
              <View style={styles.navItemIconWrap}>
                <Text style={styles.navEmoji}>📊</Text>
              </View>
              <View style={styles.navItemText}>
                <Text style={styles.navItemLabel}>Operations Dashboard</Text>
                <Text style={styles.navItemDesc}>Overview of all active operations and st...</Text>
              </View>
              {activeView === 'dashboard' && <View style={styles.navActiveDot} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.navItem, activeView === 'roster' && styles.navItemActive]}
              onPress={() => handleNavPress('roster')}>
              <View style={styles.navItemIconWrap}>
                <Text style={styles.navEmoji}>📝</Text>
              </View>
              <View style={styles.navItemText}>
                <Text style={styles.navItemLabel}>Staff Roster</Text>
                <Text style={styles.navItemDesc}>Detailed view of all registered workers</Text>
              </View>
              {activeView === 'roster' && <View style={styles.navActiveDot} />}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.navItem, activeView === 'mapping' && styles.navItemActive]}
              onPress={() => handleNavPress('mapping')}>
              <View style={styles.navItemIconWrap}>
                <Text style={styles.navEmoji}>🗺️</Text>
              </View>
              <View style={styles.navItemText}>
                <Text style={styles.navItemLabel}>Duty Mapping</Text>
                <Text style={styles.navItemDesc}>Visual overview of assignments</Text>
              </View>
              {activeView === 'mapping' && <View style={styles.navActiveDot} />}
            </TouchableOpacity>

            <View style={styles.drawerDivider} />

            <Text style={styles.drawerSectionTitle}>STAFF STATUS</Text>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, styles.statusDotTotal]} />
              <Text style={styles.statusLabel}>Total Staff</Text>
              <Text style={styles.statusValue}>{staffStats.total}</Text>
            </View>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, styles.statusDotAvailable]} />
              <Text style={styles.statusLabel}>Available</Text>
              <Text style={styles.statusValue}>{staffStats.available}</Text>
            </View>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, styles.statusDotOnDuty]} />
              <Text style={styles.statusLabel}>On Duty</Text>
              <Text style={styles.statusValue}>{staffStats.onDuty}</Text>
            </View>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, styles.statusDotOnLeave]} />
              <Text style={styles.statusLabel}>On Leave</Text>
              <Text style={styles.statusValue}>{staffStats.onLeave}</Text>
            </View>

            <View style={styles.drawerFooter}>
              <TouchableOpacity style={styles.registerButton} onPress={() => setRegisterModalVisible(true)}>
                <Text style={styles.registerButtonText}>+ Register Worker</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.registerButton, { marginTop: 12, backgroundColor: 'rgba(239, 68, 68, 0.8)' }]} 
                onPress={async () => {
                  await logout();
                  router.replace('/login');
                }}>
                <Text style={styles.registerButtonText}>Logout</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      )}

      <Modal visible={registerModalVisible} transparent={true} animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleWrap}>
                <View style={styles.modalIconWrap}>
                  <Text style={styles.modalIcon}>👤</Text>
                </View>
                <View>
                  <Text style={styles.modalTitle}>Register Worker</Text>
                  <Text style={styles.modalSubtitle}>Add a new staff member to the roster</Text>
                </View>
              </View>
              <TouchableOpacity 
                style={styles.modalCloseButton}
                onPress={() => setRegisterModalVisible(false)}>
                <Feather name="x" size={20} color="#6b7280" />
              </TouchableOpacity>
            </View>

            <ScrollView
              style={styles.modalBody}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              removeClippedSubviews={false}>
              {/* Full Name */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>FULL NAME</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. Saman Kumara"
                  placeholderTextColor="#d1d5db"
                  value={fullName}
                  onChangeText={setFullName}
                />
              </View>

              {/* Email Address */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>EMAIL ADDRESS</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="worker@ecomanage.com"
                  placeholderTextColor="#d1d5db"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                />
              </View>

              {/* Contact Number */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>CONTACT NUMBER</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="e.g. 077 123 4567"
                  placeholderTextColor="#d1d5db"
                  value={contact}
                  onChangeText={setContact}
                  keyboardType="phone-pad"
                />
              </View>

              {/* Password */}
              <View style={styles.formGroup}>
                <Text style={styles.formLabel}>PASSWORD</Text>
                <TextInput
                  style={styles.formInput}
                  placeholder="Create a strong password"
                  placeholderTextColor="#d1d5db"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={true}
                />
              </View>

              {/* Role and Specialty */}
              <View style={styles.formRow}>
                <View style={[styles.formGroup, styles.formGroupHalf]}>
                  <Text style={styles.formLabel}>ROLE</Text>
                  <TouchableOpacity 
                    style={styles.dropdownButton}
                    onPress={() => setRoleDropdownOpen(!roleDropdownOpen)}>
                    <Text style={styles.dropdownButtonText}>{role}</Text>
                    <Feather name="chevron-down" size={16} color="#6b7280" />
                  </TouchableOpacity>
                  {roleDropdownOpen && (
                    <View style={styles.dropdownMenu}>
                      {roleOptions.map((option, index) => (
                        <TouchableOpacity
                          key={option}
                          style={[
                            styles.dropdownMenuItem,
                            index === roleOptions.length - 1 && styles.dropdownMenuItemLast
                          ]}
                          onPress={() => {
                            setRole(option);
                            setRoleDropdownOpen(false);
                          }}>
                          <Text style={[styles.dropdownMenuItemText, role === option && styles.dropdownMenuItemTextActive]}>
                            {option}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>

                <View style={[styles.formGroup, styles.formGroupHalf]}>
                  <Text style={styles.formLabel}>SPECIALTY / SKILL</Text>
                  <TouchableOpacity 
                    style={styles.dropdownButton}
                    onPress={() => setSpecialtyDropdownOpen(!specialtyDropdownOpen)}>
                    <Text style={styles.dropdownButtonText}>{specialty}</Text>
                    <Feather name="chevron-down" size={16} color="#6b7280" />
                  </TouchableOpacity>
                  {specialtyDropdownOpen && (
                    <View style={styles.dropdownMenu}>
                      {specialtyOptions.map((option, index) => (
                        <TouchableOpacity
                          key={option}
                          style={[
                            styles.dropdownMenuItem,
                            index === specialtyOptions.length - 1 && styles.dropdownMenuItemLast
                          ]}
                          onPress={() => {
                            setSpecialty(option);
                            setSpecialtyDropdownOpen(false);
                          }}>
                          <Text style={[styles.dropdownMenuItemText, specialty === option && styles.dropdownMenuItemTextActive]}>
                            {option}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              </View>
            </ScrollView>

            {/* Buttons */}
            <View style={styles.modalFooter}>
              <TouchableOpacity 
                style={styles.cancelButton}
                onPress={() => setRegisterModalVisible(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={styles.registerSubmitButton}
                onPress={handleRegisterWorker}>
                <Text style={styles.registerSubmitButtonText}>Register</Text>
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
    backgroundColor: '#dbe8db',
  },
  header: {
    paddingHorizontal: 16,
  },
  menuButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.08)',
  },
  contentScroll: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  pageHeader: {
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  drawerLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 20,
  },
  drawerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
  },
  drawerOverlayTouch: {
    flex: 1,
  },
  drawer: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 280,
    backgroundColor: '#1b2d1e',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 20,
  },
  drawerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  drawerSectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 1,
    marginBottom: 12,
  },
  closeButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.12)',
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 14,
    marginBottom: 4,
  },
  navItemActive: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  navItemIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  navEmoji: {
    fontSize: 16,
  },
  navItemText: {
    flex: 1,
    marginLeft: 10,
  },
  navItemLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
  },
  navItemDesc: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.55)',
    marginTop: 2,
  },
  navActiveDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4ade80',
    marginLeft: 4,
  },
  drawerDivider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.08)',
    marginVertical: 16,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: 10,
  },
  statusDotTotal: {
    backgroundColor: '#a3d2ab',
  },
  statusDotAvailable: {
    backgroundColor: '#34d399',
  },
  statusDotOnDuty: {
    backgroundColor: '#60a5fa',
  },
  statusDotOnLeave: {
    backgroundColor: '#fbbf24',
  },
  statusLabel: {
    fontSize: 13,
    color: 'rgba(255,255,255,0.7)',
  },
  statusValue: {
    marginLeft: 'auto',
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  drawerFooter: {
    marginTop: 'auto',
  },
  registerButton: {
    backgroundColor: 'rgba(56,102,65,0.9)',
    borderRadius: 16,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  registerButtonText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  dashboardHeader: {
    marginBottom: 24,
  },
  dashboardTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  dashboardIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  dashboardIcon: {
    fontSize: 24,
  },
  dashboardTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  dashboardSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  statusBadgesRow: {
    flexDirection: 'row',
    gap: 12,
  },
  statusBadge: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    flex: 1,
  },
  statusBadgeGreen: {
    backgroundColor: '#dcfce7',
  },
  statusBadgeBlue: {
    backgroundColor: '#dbeafe',
  },
  statusBadgeAmber: {
    backgroundColor: '#fef3c7',
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1f2937',
  },
  dashboardGrid: {
    flexDirection: 'row',
    gap: 16,
    flexWrap: 'wrap',
  },
  panelCard: {
    flex: 1,
    minWidth: 280,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 14,
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  searchInputPlaceholder: {
    marginLeft: 8,
    fontSize: 13,
    color: '#9ca3af',
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 8,
  },
  filterButtonText: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '500',
    flex: 1,
  },
  workersList: {
    gap: 10,
  },
  workerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  workerInitials: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  workerInitialsText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#6b7280',
  },
  workerInfo: {
    flex: 1,
  },
  workerName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  workerDetails: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 2,
  },
  workerStatus: {
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  workerStatusAvailable: {
    backgroundColor: '#dcfce7',
  },
  workerStatusText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#15803d',
  },
  issueCount: {
    backgroundColor: '#f3f4f6',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  issueCountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  emptyStateIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    fontWeight: '500',
  },
  operationsCount: {
    backgroundColor: '#dcfce7',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    marginBottom: 12,
  },
  operationsCountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
  },
  mapPlaceholder: {
    height: 120,
    backgroundColor: '#e8f3f0',
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  mapPlaceholderText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#4b7c7c',
  },
  operationsEmpty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
  },
  operationsEmptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  operationsEmptyText: {
    fontSize: 13,
    color: '#6b7280',
    textAlign: 'center',
    fontWeight: '500',
  },
  rosterHeader: {
    marginBottom: 24,
  },
  rosterTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  rosterIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  rosterIcon: {
    fontSize: 24,
  },
  rosterTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  rosterSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  rosterCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
  },
  rosterCardHeader: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  rosterCardTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 14,
  },
  rosterControls: {
    flexDirection: 'row',
    gap: 12,
  },
  searchFieldRoster: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  filterButtonRoster: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f9fafb',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    gap: 8,
  },
  filterButtonTextRoster: {
    fontSize: 13,
    color: '#6b7280',
    fontWeight: '500',
  },
  rosterTableScroll: {
    flexGrow: 0,
    minHeight: 200,
  },
  rosterTableContent: {
    flexGrow: 1,
  },
  rosterTableHeader: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#f9fafb',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  rosterTableHeaderCell: {
    width: 115,
    fontSize: 11,
    fontWeight: '700',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  rosterTableBody: {
    flexDirection: 'column',
    paddingHorizontal: 12,
  },
  rosterTableRow: {
    flexDirection: 'row',
    paddingVertical: 12,
    alignItems: 'flex-start',
    minHeight: 60,
  },
  rosterTableRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  rosterTableDataCell: {
    width: 115,
    paddingHorizontal: 4,
    justifyContent: 'flex-start',
    flexDirection: 'column',
  },
  rosterTableDataCellStaffMember: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  rosterTableDataCellEnd: {
    flexDirection: 'row',
    justifyContent: 'flex-start',
    alignItems: 'center',
    gap: 4,
  },
  rosterWorkerInitials: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
    marginBottom: 2,
  },
  rosterWorkerInitialsText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6b7280',
  },
  rosterWorkerName: {
    fontSize: 12,
    fontWeight: '600',
    color: '#1f2937',
  },
  rosterTableDataLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6b7280',
  },
  rosterTableDataValue: {
    fontSize: 12,
    color: '#1f2937',
    marginTop: 2,
    fontWeight: '500',
  },
  rosterTableDataUnassigned: {
    fontSize: 12,
    color: '#d1d5db',
    fontWeight: '400',
  },
  rosterStatusBadge: {
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 4,
  },
  rosterStatusAvailable: {
    backgroundColor: '#dcfce7',
  },
  rosterStatusBadgeText: {
    fontSize: 9,
    fontWeight: '700',
    color: '#15803d',
  },
  rosterActionButton: {
    width: 18,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  mappingHeader: {
    marginBottom: 24,
  },
  mappingTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  mappingIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  mappingIcon: {
    fontSize: 24,
  },
  mappingTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1f2937',
  },
  mappingSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  mappingContainer: {
    flexDirection: 'column',
    gap: 16,
    marginBottom: 16,
  },
  mapPanel: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  mapPanelTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 12,
  },
  mapArea: {
    width: '100%',
    height: 250,
    backgroundColor: '#d1e3dd',
    borderRadius: 8,
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  mapLocationPin1: {
    position: 'absolute',
    left: '20%',
    top: '30%',
  },
  mapLocationPin2: {
    position: 'absolute',
    left: '60%',
    top: '65%',
  },
  mapPinIcon: {
    fontSize: 32,
  },
  missionPanel: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    maxHeight: 400,
    minHeight: 300,
  },
  missionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  missionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
  },
  missionCount: {
    backgroundColor: '#f3f4f6',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  missionCountText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1f2937',
  },
  missionList: {
    flex: 1,
  },
  missionCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 10,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
    flexDirection: 'row',
  },
  missionCardBorder: {
    width: 4,
    backgroundColor: '#f59e0b',
  },
  missionCardContent: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  missionCardTop: {
    marginBottom: 10,
  },
  missionTaskId: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1f2937',
  },
  missionDescription: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
    fontWeight: '500',
  },
  missionCardDetails: {
    marginBottom: 10,
  },
  missionDetailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  missionDetailIcon: {
    fontSize: 12,
    marginRight: 6,
    width: 16,
    textAlign: 'center',
  },
  missionDetailText: {
    fontSize: 12,
    color: '#6b7280',
  },
  assignWorkerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  assignWorkerIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  assignWorkerText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modalContent: {
    width: '100%',
    maxWidth: 500,
    backgroundColor: '#ffffff',
    borderRadius: 16,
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
    borderRadius: 10,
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
    fontWeight: '700',
    color: '#1f2937',
  },
  modalSubtitle: {
    fontSize: 12,
    color: '#6b7280',
    marginTop: 2,
  },
  modalCloseButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalBody: {
    paddingHorizontal: 16,
    paddingVertical: 16,
    zIndex: 1,
    overflow: 'visible',
  },
  formGroup: {
    marginBottom: 16,
    position: 'relative',
    zIndex: 10,
    overflow: 'visible',
  },
  formRow: {
    flexDirection: 'row',
    gap: 16,
    zIndex: 10,
    overflow: 'visible',
  },
  formGroupHalf: {
    flex: 1,
    marginBottom: 0,
    position: 'relative',
    zIndex: 10,
    overflow: 'visible',
  },
  formLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#6b7280',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  formInput: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    fontSize: 14,
    color: '#1f2937',
    backgroundColor: '#f9fafb',
  },
  dropdownButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    backgroundColor: '#f9fafb',
  },
  dropdownButtonText: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '500',
  },
  dropdownMenu: {
    position: 'absolute',
    top: 56,
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    borderRadius: 8,
    zIndex: 999,
    elevation: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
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
    fontWeight: '700',
    color: '#ffffff',
    backgroundColor: '#2563eb',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#f9fafb',
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6b7280',
  },
  registerSubmitButton: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    backgroundColor: '#22863a',
  },
  registerSubmitButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
});
